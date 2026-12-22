import {
  Injectable,
  Logger,
  NotFoundException,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../../prisma/prisma.service";
import { MailAccountsService } from "../mail-accounts.service";
import { MailOAuthService } from "../oauth.service";
import { MailMatchService } from "./match.service";
import { CompanyActivityService } from "../../company-activity/company-activity.service";

const BACKFILL_DAYS = 90;
const SYNC_INTERVAL_MS = 2 * 60 * 1000;
const MESSAGES_PER_RUN = 60;

@Injectable()
export class MailSyncService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(MailSyncService.name);
  private timer: NodeJS.Timeout | null = null;
  // One run at a time per account: a slow provider call must not let the next
  // tick start a second pass and insert the same message twice.
  private readonly running = new Set<string>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly accounts: MailAccountsService,
    private readonly oauth: MailOAuthService,
    private readonly matcher: MailMatchService,
    private readonly activity: CompanyActivityService,
    private readonly config: ConfigService,
  ) {}

  onModuleInit() {
    if (this.config.get("MAIL_SYNC_ENABLED") === "false") return;
    // In-process scheduling. Running more than one API instance means this
    // should move onto the existing BullMQ queue (see queues/) so only one
    // worker polls each mailbox.
    this.timer = setInterval(() => {
      void this.syncAll();
    }, SYNC_INTERVAL_MS);
    this.timer.unref?.();
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  async syncAll() {
    const accounts = await this.prisma.mailAccount.findMany({
      where: { status: "CONNECTED" },
      select: { id: true },
    });
    for (const account of accounts) {
      await this.syncAccount(account.id).catch((error) =>
        this.logger.warn(`Sync failed for ${account.id}: ${error.message}`),
      );
    }
  }

  async syncAccountForUser(id: string, userId: string) {
    const account = await this.prisma.mailAccount.findFirst({
      where: { id, userId },
      select: { id: true },
    });
    if (!account) throw new NotFoundException("Mailbox not found");
    return this.syncAccount(id);
  }

  /** Kick off the first import without making the OAuth redirect wait. */
  queueInitialSync(id: string) {
    setTimeout(() => {
      void this.syncAccount(id).catch((error) =>
        this.logger.warn(`Initial sync failed for ${id}: ${error.message}`),
      );
    }, 100);
  }

  async syncAccount(id: string) {
    if (this.running.has(id)) return { skipped: true, imported: 0 };
    this.running.add(id);
    try {
      const account = await this.prisma.mailAccount.findUnique({
        where: { id },
      });
      if (!account || account.status !== "CONNECTED")
        return { skipped: true, imported: 0 };

      const provider = this.accounts.provider(account.provider);
      const accessToken = await this.oauth.getAccessToken(account);
      const since = new Date(
        Date.now() - BACKFILL_DAYS * 24 * 60 * 60 * 1000,
      );

      let page = await provider.listChanges(
        accessToken,
        account.syncCursor,
        since,
      );
      if (page.cursorExpired) {
        this.logger.log(
          `Sync cursor for ${account.address} expired; re-scanning the last ${BACKFILL_DAYS} days`,
        );
        page = await provider.listChanges(accessToken, null, since);
      }

      let imported = 0;
      for (const messageId of page.messageIds.slice(0, MESSAGES_PER_RUN)) {
        const existing = await this.prisma.email.findFirst({
          where: { mailAccountId: account.id, providerMessageId: messageId },
          select: { id: true },
        });
        if (existing) continue;

        const message = await provider
          .getMessage(accessToken, messageId)
          .catch(() => null);
        if (!message) continue;

        const outbound =
          message.outbound ||
          message.from?.toLowerCase() === account.address.toLowerCase();
        const participants = [
          message.from ?? "",
          ...message.to,
          ...message.cc,
        ];
        const match = await this.matcher.match(participants, account.address);
        // Unmatched mail is personal or from an unknown party: skip it rather
        // than guess an account.
        if (!match) continue;

        const created = await this.prisma.email.create({
          data: {
            companyId: match.companyId,
            contactId: match.contactId,
            actorId: account.userId,
            mailAccountId: account.id,
            providerMessageId: message.providerMessageId,
            providerThreadId: message.providerThreadId,
            threadId: message.providerThreadId,
            subject: message.subject,
            direction: outbound ? "OUTBOUND" : "INBOUND",
            status: outbound ? "Sent" : "Received",
            syncState: "SYNCED",
            activityAt: message.sentAt,
            sentAt: message.sentAt,
            fromAddress: message.from,
            toAddress: message.to[0] ?? null,
            ccAddresses: message.cc,
            bccAddresses: message.bcc,
            bodyHtml: message.bodyHtml,
            bodyText: message.bodyText,
            body: message.bodyHtml ?? message.bodyText,
            attachments: {
              create: message.attachments.map((file) => ({
                filename: file.filename,
                mimeType: file.mimeType,
                size: file.size,
                providerAttachmentId: file.providerAttachmentId,
                inline: file.inline,
                contentId: file.contentId,
              })),
            },
          },
        });
        imported += 1;
        await this.activity
          .record(this.prisma, {
            companyId: match.companyId,
            actorId: account.userId,
            actorLabel: account.address,
            eventType: "EMAIL",
            action: outbound ? "sent" : "received",
            sourceType: "EMAIL",
            sourceId: created.id,
            sourceLabel: message.subject,
            dedupeKey: `email:${created.id}:synced`,
          })
          .catch(() => undefined);
      }

      await this.prisma.mailAccount.update({
        where: { id: account.id },
        data: {
          syncCursor: page.nextCursor,
          lastSyncedAt: new Date(),
          lastSyncError: null,
          ...(account.initialSyncDoneAt
            ? {}
            : { initialSyncDoneAt: new Date() }),
        },
      });
      return { skipped: false, imported };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Sync failed";
      await this.prisma.mailAccount
        .update({ where: { id }, data: { lastSyncError: message.slice(0, 500) } })
        .catch(() => undefined);
      throw error;
    } finally {
      this.running.delete(id);
    }
  }
}
