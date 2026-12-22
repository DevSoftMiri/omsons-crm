import { BadGatewayException, Injectable } from "@nestjs/common";
import type {
  ChangePage,
  FetchedAttachment,
  FetchedMessage,
  MailProvider,
  OutgoingMessage,
  SentMessage,
} from "../mail.types";
import { buildMimeMessage, toBase64Url } from "./mime-builder";

const API = "https://gmail.googleapis.com/gmail/v1/users/me";

type GmailPart = {
  partId?: string;
  mimeType?: string;
  filename?: string;
  headers?: Array<{ name: string; value: string }>;
  body?: { attachmentId?: string; size?: number; data?: string };
  parts?: GmailPart[];
};

const decode = (data?: string) =>
  data ? Buffer.from(data.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8") : null;

const headerOf = (part: GmailPart | undefined, name: string) =>
  part?.headers?.find((item) => item.name.toLowerCase() === name.toLowerCase())
    ?.value ?? null;

const addresses = (value: string | null) =>
  (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

/** Pull the bare address out of `Display Name <a@b.com>`. */
export const bareAddress = (value: string | null) => {
  if (!value) return null;
  const match = value.match(/<([^>]+)>/);
  return (match ? match[1] : value).trim().toLowerCase();
};

@Injectable()
export class GmailProvider implements MailProvider {
  readonly id = "GMAIL" as const;

  private async call<T>(
    accessToken: string,
    path: string,
    init: RequestInit = {},
  ): Promise<T> {
    const response = await fetch(`${API}${path}`, {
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
        `Gmail API ${response.status}: ${detail.slice(0, 300)}`,
      );
    }
    return (await response.json()) as T;
  }

  async getProfileAddress(accessToken: string) {
    const profile = await this.call<{ emailAddress: string }>(
      accessToken,
      "/profile",
    );
    return profile.emailAddress.toLowerCase();
  }

  async sendMessage(
    accessToken: string,
    message: OutgoingMessage,
  ): Promise<SentMessage> {
    const from = await this.getProfileAddress(accessToken);
    const raw = toBase64Url(buildMimeMessage(from, message));
    const sent = await this.call<{ id: string; threadId?: string }>(
      accessToken,
      "/messages/send",
      {
        method: "POST",
        body: JSON.stringify({
          raw,
          ...(message.threadId ? { threadId: message.threadId } : {}),
        }),
      },
    );
    return {
      providerMessageId: sent.id,
      providerThreadId: sent.threadId ?? null,
    };
  }

  async listChanges(
    accessToken: string,
    cursor: string | null,
    since: Date,
  ): Promise<ChangePage> {
    if (cursor) {
      try {
        const page = await this.call<{
          history?: Array<{
            messagesAdded?: Array<{ message: { id: string } }>;
            messages?: Array<{ id: string }>;
          }>;
          historyId?: string;
          nextPageToken?: string;
        }>(accessToken, `/history?startHistoryId=${cursor}&maxResults=200`);
        const ids = new Set<string>();
        for (const entry of page.history ?? []) {
          for (const added of entry.messagesAdded ?? [])
            ids.add(added.message.id);
          for (const item of entry.messages ?? []) ids.add(item.id);
        }
        return {
          messageIds: [...ids],
          nextCursor: page.historyId ?? cursor,
        };
      } catch (error) {
        // 404 means the stored historyId has aged out of Gmail's window; the
        // caller falls back to a date-bounded re-scan rather than losing mail.
        const message = error instanceof Error ? error.message : "";
        if (!message.includes("404")) throw error;
        return { messageIds: [], nextCursor: null, cursorExpired: true };
      }
    }
    const query = `after:${Math.floor(since.getTime() / 1000)}`;
    const page = await this.call<{
      messages?: Array<{ id: string }>;
    }>(accessToken, `/messages?maxResults=200&q=${encodeURIComponent(query)}`);
    const profile = await this.call<{ historyId: string }>(
      accessToken,
      "/profile",
    );
    return {
      messageIds: (page.messages ?? []).map((item) => item.id),
      nextCursor: profile.historyId,
    };
  }

  async getMessage(
    accessToken: string,
    id: string,
  ): Promise<FetchedMessage | null> {
    const message = await this.call<{
      id: string;
      threadId: string;
      internalDate?: string;
      labelIds?: string[];
      payload?: GmailPart;
    }>(accessToken, `/messages/${id}?format=full`);
    const payload = message.payload;
    if (!payload) return null;

    let bodyHtml: string | null = null;
    let bodyText: string | null = null;
    const attachments: FetchedAttachment[] = [];
    const walk = (part: GmailPart) => {
      const mime = part.mimeType ?? "";
      if (part.filename) {
        const disposition = headerOf(part, "content-disposition") ?? "";
        attachments.push({
          providerAttachmentId: part.body?.attachmentId ?? null,
          filename: part.filename,
          mimeType: mime || "application/octet-stream",
          size: part.body?.size ?? 0,
          inline: disposition.toLowerCase().includes("inline"),
          contentId: (headerOf(part, "content-id") ?? "").replace(/[<>]/g, "") || null,
        });
      } else if (mime === "text/html" && !bodyHtml) {
        bodyHtml = decode(part.body?.data);
      } else if (mime === "text/plain" && !bodyText) {
        bodyText = decode(part.body?.data);
      }
      for (const child of part.parts ?? []) walk(child);
    };
    walk(payload);

    const from = bareAddress(headerOf(payload, "from"));
    return {
      providerMessageId: message.id,
      providerThreadId: message.threadId ?? null,
      subject: headerOf(payload, "subject") ?? "(no subject)",
      from,
      to: addresses(headerOf(payload, "to")).map((item) => bareAddress(item)!),
      cc: addresses(headerOf(payload, "cc")).map((item) => bareAddress(item)!),
      bcc: [],
      sentAt: message.internalDate
        ? new Date(Number(message.internalDate))
        : new Date(),
      bodyHtml,
      bodyText,
      outbound: (message.labelIds ?? []).includes("SENT"),
      attachments,
    };
  }

  async getAttachment(
    accessToken: string,
    messageId: string,
    attachmentId: string,
  ) {
    const part = await this.call<{ data: string }>(
      accessToken,
      `/messages/${messageId}/attachments/${attachmentId}`,
    );
    return Buffer.from(
      part.data.replace(/-/g, "+").replace(/_/g, "/"),
      "base64",
    );
  }
}
