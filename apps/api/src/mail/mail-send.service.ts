import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { MailAccountsService } from "./mail-accounts.service";
import { MailOAuthService } from "./oauth.service";
import { CompanyActivityService } from "../company-activity/company-activity.service";
import { visibleOwnerIds, type AccessUser } from "../common/access-scope";
import type { OutgoingAttachment } from "./mail.types";

export type SendRequest = {
  companyId: string;
  contactId?: string | null;
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  html?: string;
  text?: string;
  threadId?: string | null;
  attachments?: OutgoingAttachment[];
};

const include = {
  contact: { select: { id: true, firstName: true, lastName: true, email: true } },
  actor: { select: { id: true, name: true, email: true } },
  company: { select: { id: true, name: true } },
  attachments: true,
};

@Injectable()
export class MailSendService {
  private readonly logger = new Logger(MailSendService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly accounts: MailAccountsService,
    private readonly oauth: MailOAuthService,
    private readonly activity: CompanyActivityService,
  ) {}

  async send(request: SendRequest, user: AccessUser) {
    const subject = request.subject?.trim();
    if (!subject) throw new BadRequestException("An email subject is required");
    const to = (request.to ?? []).map((item) => item.trim()).filter(Boolean);
    if (!to.length) throw new BadRequestException("At least one recipient is required");

    const owners = visibleOwnerIds(user);
    const company = await this.prisma.company.findFirst({
      where: {
        id: request.companyId,
        OR: [{ ownerId: { in: owners } }, { createdById: { in: owners } }],
      },
      select: { id: true, name: true },
    });
    if (!company) throw new NotFoundException("Company not found");

    const account = await this.accounts.activeAccount(user.sub);
    if (!account)
      throw new BadRequestException(
        "Connect your mailbox in Settings before sending from the CRM.",
      );

    const contactId = request.contactId ? String(request.contactId) : null;
    if (
      contactId &&
      !(await this.prisma.contact.findFirst({
        where: { id: contactId, companyId: company.id },
        select: { id: true },
      }))
    )
      throw new BadRequestException("Contact is not associated with this company");

    // The row is written before the provider call so a failed send still
    // leaves a visible record instead of vanishing.
    const email = await this.prisma.email.create({
      data: {
        companyId: company.id,
        contactId,
        actorId: user.sub,
        mailAccountId: account.id,
        subject,
        direction: "OUTBOUND",
        status: "Scheduled",
        syncState: "QUEUED",
        activityAt: new Date(),
        fromAddress: account.address,
        toAddress: to[0],
        ccAddresses: request.cc ?? [],
        bccAddresses: request.bcc ?? [],
        bodyHtml: request.html ?? null,
        bodyText: request.text ?? null,
        body: request.html ?? request.text ?? null,
        threadId: request.threadId ?? null,
        providerThreadId: request.threadId ?? null,
        attachments: {
          create: (request.attachments ?? []).map((file) => ({
            filename: file.filename,
            mimeType: file.mimeType,
            size: file.content.length,
            inline: Boolean(file.inline),
            contentId: file.contentId ?? null,
          })),
        },
      },
      include,
    });

    try {
      const accessToken = await this.oauth.getAccessToken(account);
      const sent = await this.accounts
        .provider(account.provider)
        .sendMessage(accessToken, {
          to,
          cc: request.cc,
          bcc: request.bcc,
          subject,
          html: request.html,
          text: request.text,
          attachments: request.attachments,
          threadId: request.threadId ?? null,
        });
      const updated = await this.prisma.email.update({
        where: { id: email.id },
        data: {
          status: "Sent",
          syncState: "SENT",
          sentAt: new Date(),
          providerMessageId: sent.providerMessageId,
          providerThreadId: sent.providerThreadId ?? request.threadId ?? null,
          threadId: sent.providerThreadId ?? request.threadId ?? null,
          errorMessage: null,
        },
        include,
      });
      await this.activity
        .record(this.prisma, {
          companyId: company.id,
          actorId: user.sub,
          actorLabel: account.address,
          eventType: "EMAIL",
          action: "sent",
          sourceType: "EMAIL",
          sourceId: updated.id,
          sourceLabel: subject,
          afterValues: { to, subject, from: account.address },
          dedupeKey: `email:${updated.id}:sent`,
        })
        .catch(() => undefined);
      return updated;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "The provider rejected this email";
      this.logger.warn(`Send failed for ${account.address}: ${message}`);
      await this.prisma.email.update({
        where: { id: email.id },
        data: {
          status: "Bounced",
          syncState: "FAILED",
          errorMessage: message.slice(0, 500),
        },
      });
      throw new BadRequestException(message);
    }
  }

  async attachment(emailId: string, attachmentId: string, user: AccessUser) {
    const owners = visibleOwnerIds(user);
    const attachment = await this.prisma.emailAttachment.findFirst({
      where: {
        id: attachmentId,
        emailId,
        email: {
          company: {
            OR: [{ ownerId: { in: owners } }, { createdById: { in: owners } }],
          },
        },
      },
      include: { email: { include: { mailAccount: true } } },
    });
    if (!attachment) throw new NotFoundException("Attachment not found");
    const account = attachment.email.mailAccount;
    if (!account || !attachment.providerAttachmentId || !attachment.email.providerMessageId)
      throw new NotFoundException(
        "This attachment is not stored with a connected mailbox",
      );
    const accessToken = await this.oauth.getAccessToken(account);
    const content = await this.accounts
      .provider(account.provider)
      .getAttachment(
        accessToken,
        attachment.email.providerMessageId,
        attachment.providerAttachmentId,
      );
    return { attachment, content };
  }
}
