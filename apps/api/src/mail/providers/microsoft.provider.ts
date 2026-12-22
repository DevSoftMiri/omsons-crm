import { BadGatewayException, Injectable } from "@nestjs/common";
import type {
  ChangePage,
  FetchedMessage,
  MailProvider,
  OutgoingMessage,
  SentMessage,
} from "../mail.types";

const API = "https://graph.microsoft.com/v1.0";
// Graph rejects a sendMail body over 4 MB; keep headroom for base64 inflation.
const INLINE_ATTACHMENT_LIMIT = 3 * 1024 * 1024;

type GraphMessage = {
  id: string;
  conversationId?: string;
  subject?: string;
  sentDateTime?: string;
  receivedDateTime?: string;
  from?: { emailAddress?: { address?: string } };
  sender?: { emailAddress?: { address?: string } };
  toRecipients?: Array<{ emailAddress?: { address?: string } }>;
  ccRecipients?: Array<{ emailAddress?: { address?: string } }>;
  bccRecipients?: Array<{ emailAddress?: { address?: string } }>;
  body?: { contentType?: string; content?: string };
  bodyPreview?: string;
  hasAttachments?: boolean;
  parentFolderId?: string;
};

const recipients = (list?: Array<{ emailAddress?: { address?: string } }>) =>
  (list ?? [])
    .map((item) => item.emailAddress?.address?.toLowerCase())
    .filter((item): item is string => Boolean(item));

@Injectable()
export class MicrosoftProvider implements MailProvider {
  readonly id = "MICROSOFT" as const;

  private async call<T>(
    accessToken: string,
    path: string,
    init: RequestInit = {},
  ): Promise<T> {
    const response = await fetch(path.startsWith("http") ? path : `${API}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        ...(init.headers ?? {}),
      },
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new BadGatewayException(
        `Microsoft Graph ${response.status}: ${detail.slice(0, 300)}`,
      );
    }
    if (response.status === 202 || response.status === 204)
      return {} as T;
    return (await response.json()) as T;
  }

  async getProfileAddress(accessToken: string) {
    const me = await this.call<{ mail?: string; userPrincipalName?: string }>(
      accessToken,
      "/me?$select=mail,userPrincipalName",
    );
    const address = me.mail || me.userPrincipalName;
    if (!address)
      throw new BadGatewayException("Microsoft did not return a mailbox address");
    return address.toLowerCase();
  }

  async sendMessage(
    accessToken: string,
    message: OutgoingMessage,
  ): Promise<SentMessage> {
    const oversized = (message.attachments ?? []).find(
      (file) => file.content.length > INLINE_ATTACHMENT_LIMIT,
    );
    if (oversized)
      throw new BadGatewayException(
        `"${oversized.filename}" is larger than the 3 MB Outlook inline limit`,
      );

    const draft = await this.call<GraphMessage>(accessToken, "/me/messages", {
      method: "POST",
      body: JSON.stringify({
        subject: message.subject,
        body: {
          contentType: message.html ? "HTML" : "Text",
          content: message.html || message.text || "",
        },
        toRecipients: message.to.map((address) => ({
          emailAddress: { address },
        })),
        ccRecipients: (message.cc ?? []).map((address) => ({
          emailAddress: { address },
        })),
        bccRecipients: (message.bcc ?? []).map((address) => ({
          emailAddress: { address },
        })),
      }),
    });

    for (const file of message.attachments ?? []) {
      await this.call(accessToken, `/me/messages/${draft.id}/attachments`, {
        method: "POST",
        body: JSON.stringify({
          "@odata.type": "#microsoft.graph.fileAttachment",
          name: file.filename,
          contentType: file.mimeType,
          isInline: Boolean(file.inline),
          ...(file.contentId ? { contentId: file.contentId } : {}),
          contentBytes: file.content.toString("base64"),
        }),
      });
    }

    await this.call(accessToken, `/me/messages/${draft.id}/send`, {
      method: "POST",
    });
    // Sending moves the draft; re-read it to capture the conversation it
    // landed in, which is what later replies are threaded against.
    const sent = await this.call<GraphMessage>(
      accessToken,
      `/me/messages/${draft.id}?$select=id,conversationId`,
    ).catch(() => draft);
    return {
      providerMessageId: sent.id ?? draft.id,
      providerThreadId: sent.conversationId ?? draft.conversationId ?? null,
    };
  }

  async listChanges(
    accessToken: string,
    cursor: string | null,
    since: Date,
  ): Promise<ChangePage> {
    const url = cursor
      ? cursor
      : `${API}/me/messages/delta?$select=id&$filter=receivedDateTime ge ${since.toISOString()}`;
    try {
      const page = await this.call<{
        value?: Array<{ id: string }>;
        "@odata.nextLink"?: string;
        "@odata.deltaLink"?: string;
      }>(accessToken, url);
      return {
        messageIds: (page.value ?? []).map((item) => item.id),
        nextCursor:
          page["@odata.deltaLink"] ?? page["@odata.nextLink"] ?? cursor,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      // Graph answers 410 Gone when a delta token is no longer usable.
      if (!message.includes("410")) throw error;
      return { messageIds: [], nextCursor: null, cursorExpired: true };
    }
  }

  async getMessage(
    accessToken: string,
    id: string,
  ): Promise<FetchedMessage | null> {
    const message = await this.call<GraphMessage>(
      accessToken,
      `/me/messages/${id}?$select=id,conversationId,subject,sentDateTime,receivedDateTime,from,sender,toRecipients,ccRecipients,bccRecipients,body,hasAttachments`,
    );
    const attachments = message.hasAttachments
      ? await this.call<{
          value?: Array<{
            id: string;
            name?: string;
            contentType?: string;
            size?: number;
            isInline?: boolean;
            contentId?: string;
          }>;
        }>(
          accessToken,
          `/me/messages/${id}/attachments?$select=id,name,contentType,size,isInline,contentId`,
        )
      : { value: [] };

    const from =
      message.from?.emailAddress?.address?.toLowerCase() ??
      message.sender?.emailAddress?.address?.toLowerCase() ??
      null;
    const html = message.body?.contentType?.toUpperCase() === "HTML";
    return {
      providerMessageId: message.id,
      providerThreadId: message.conversationId ?? null,
      subject: message.subject || "(no subject)",
      from,
      to: recipients(message.toRecipients),
      cc: recipients(message.ccRecipients),
      bcc: recipients(message.bccRecipients),
      sentAt: new Date(
        message.sentDateTime || message.receivedDateTime || Date.now(),
      ),
      bodyHtml: html ? (message.body?.content ?? null) : null,
      bodyText: html ? null : (message.body?.content ?? null),
      outbound: false,
      attachments: (attachments.value ?? []).map((item) => ({
        providerAttachmentId: item.id,
        filename: item.name || "attachment",
        mimeType: item.contentType || "application/octet-stream",
        size: item.size ?? 0,
        inline: Boolean(item.isInline),
        contentId: item.contentId ?? null,
      })),
    };
  }

  async getAttachment(
    accessToken: string,
    messageId: string,
    attachmentId: string,
  ) {
    const attachment = await this.call<{ contentBytes?: string }>(
      accessToken,
      `/me/messages/${messageId}/attachments/${attachmentId}`,
    );
    if (!attachment.contentBytes)
      throw new BadGatewayException("Attachment has no downloadable content");
    return Buffer.from(attachment.contentBytes, "base64");
  }
}
