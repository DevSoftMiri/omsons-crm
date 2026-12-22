export type MailProviderId = "GMAIL" | "MICROSOFT";

export type OutgoingAttachment = {
  filename: string;
  mimeType: string;
  content: Buffer;
  inline?: boolean;
  contentId?: string;
};

export type OutgoingMessage = {
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  html?: string;
  text?: string;
  attachments?: OutgoingAttachment[];
  /** Provider thread to reply within, when continuing a conversation. */
  threadId?: string | null;
  inReplyTo?: string | null;
};

export type SentMessage = {
  providerMessageId: string;
  providerThreadId: string | null;
};

export type FetchedAttachment = {
  providerAttachmentId: string | null;
  filename: string;
  mimeType: string;
  size: number;
  inline: boolean;
  contentId: string | null;
};

export type FetchedMessage = {
  providerMessageId: string;
  providerThreadId: string | null;
  subject: string;
  from: string | null;
  to: string[];
  cc: string[];
  bcc: string[];
  sentAt: Date;
  bodyHtml: string | null;
  bodyText: string | null;
  /** True when the connected mailbox sent it, rather than received it. */
  outbound: boolean;
  attachments: FetchedAttachment[];
};

export type ChangePage = {
  messageIds: string[];
  nextCursor: string | null;
  /** Set when the stored cursor was too old and a full re-scan is required. */
  cursorExpired?: boolean;
};

export interface MailProvider {
  readonly id: MailProviderId;
  /** The address of the mailbox the token belongs to. */
  getProfileAddress(accessToken: string): Promise<string>;
  sendMessage(accessToken: string, message: OutgoingMessage): Promise<SentMessage>;
  /** Message ids changed since `cursor`; with no cursor, a recent backfill. */
  listChanges(
    accessToken: string,
    cursor: string | null,
    since: Date,
  ): Promise<ChangePage>;
  getMessage(accessToken: string, id: string): Promise<FetchedMessage | null>;
  getAttachment(
    accessToken: string,
    messageId: string,
    attachmentId: string,
  ): Promise<Buffer>;
}
