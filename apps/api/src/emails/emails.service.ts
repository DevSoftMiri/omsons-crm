import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AccessUser, visibleOwnerIds } from "../common/access-scope";
import { CompanyActivityService } from "../company-activity/company-activity.service";
import { buildFollowUpTask, FollowUpInput } from "../common/follow-up";

const include = { contact: { select: { id: true, firstName: true, lastName: true, email: true } }, actor: { select: { id: true, name: true, email: true } }, company: { select: { id: true, name: true } }, attachments: true };
const statuses = ["Sent", "Received", "Replied", "Bounced", "Scheduled", "No response"];

@Injectable()
export class EmailsService {
  constructor(private readonly prisma: PrismaService, private readonly activity: CompanyActivityService) {}

  async list(companyId: string, user: AccessUser) {
    const owners = visibleOwnerIds(user);
    return this.prisma.email.findMany({ where: { companyId, company: { OR: [{ ownerId: { in: owners } }, { createdById: { in: owners } }] } }, orderBy: [{ activityAt: "desc" }, { id: "desc" }], include });
  }

  async create(body: Record<string, unknown>, user: AccessUser) {
    const companyId = String(body.companyId || "");
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const direction = String(body.direction || "");
    const status = String(body.status || "");
    const activityAt = new Date(String(body.activityAt || ""));
    if (!companyId) throw new BadRequestException("Company is required");
    if (!subject) throw new BadRequestException("An email subject is required");
    if (!["INBOUND", "OUTBOUND"].includes(direction)) throw new BadRequestException("Invalid email direction");
    if (!statuses.includes(status)) throw new BadRequestException("Invalid email status");
    if (Number.isNaN(activityAt.getTime())) throw new BadRequestException("A valid activity date is required");
    const company = await this.prisma.company.findFirst({ where: { id: companyId, OR: [{ ownerId: { in: visibleOwnerIds(user) } }, { createdById: { in: visibleOwnerIds(user) } }] }, select: { id: true, name: true } });
    if (!company) throw new NotFoundException("Company not found");
    const contactId = body.contactId ? String(body.contactId) : null;
    if (contactId && !(await this.prisma.contact.findFirst({ where: { id: contactId, companyId }, select: { id: true } }))) throw new BadRequestException("Contact is not associated with this company");
    const toAddress = typeof body.toAddress === "string" && body.toAddress.trim() ? body.toAddress.trim() : null;
    const threadId = typeof body.threadId === "string" && body.threadId.trim() ? body.threadId.trim() : null;
    const emailBody = typeof body.body === "string" ? body.body.trim() : null;
    const email = await this.prisma.$transaction(async (tx) => {
      const created = await tx.email.create({ data: { companyId, contactId, actorId: user.sub, subject, direction, status, activityAt, toAddress, body: emailBody, threadId }, include });
      const followUpData = buildFollowUpTask(body.followUp as FollowUpInput | undefined, {
        companyId, contactId, userId: user.sub, defaultType: "EMAIL",
        defaultTitle: `Follow up on email: ${subject}`, notes: `Follow-up for email: ${created.id}`
      });
      if (followUpData) await tx.task.create({ data: followUpData as any });
      return created;
    });
    await this.activity.record(this.prisma, { companyId, actorId: user.sub, actorLabel: user.email ?? user.sub, eventType: "EMAIL", action: "created", sourceType: "EMAIL", sourceId: email.id, sourceLabel: subject, afterValues: { contactId, subject, direction, status, activityAt, toAddress }, dedupeKey: `email:${email.id}:created` });
    return email;
  }
}
