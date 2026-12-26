import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AccessUser, visibleOwnerIds } from "../common/access-scope";
import { CompanyActivityService } from "../company-activity/company-activity.service";
import { buildFollowUpTask, FollowUpInput } from "../common/follow-up";

const include = { contact: { select: { id: true, firstName: true, lastName: true, email: true } }, actor: { select: { id: true, name: true } }, company: { select: { id: true, name: true } } };
const outcomes = ["Connected", "Left live message", "Left voicemail", "Meeting booked", "No answer", "Wrong number"];

@Injectable()
export class CallsService {
  constructor(private readonly prisma: PrismaService, private readonly activity: CompanyActivityService) {}

  async list(companyId: string, user: AccessUser) {
    const owners = visibleOwnerIds(user);
    return this.prisma.call.findMany({ where: { companyId, company: { OR: [{ ownerId: { in: owners } }, { createdById: { in: owners } }] } }, orderBy: [{ activityAt: "desc" }, { id: "desc" }], include });
  }

  async create(body: Record<string, unknown>, user: AccessUser) {
    const companyId = String(body.companyId || "");
    const outcome = String(body.outcome || "");
    const direction = String(body.direction || "");
    const activityAt = new Date(String(body.activityAt || ""));
    if (!companyId) throw new BadRequestException("Company is required");
    if (!outcomes.includes(outcome)) throw new BadRequestException("Invalid call outcome");
    if (!["INBOUND", "OUTBOUND"].includes(direction)) throw new BadRequestException("Invalid call direction");
    if (Number.isNaN(activityAt.getTime())) throw new BadRequestException("A valid activity date is required");
    const company = await this.prisma.company.findFirst({ where: { id: companyId, OR: [{ ownerId: { in: visibleOwnerIds(user) } }, { createdById: { in: visibleOwnerIds(user) } }] }, select: { id: true, name: true } });
    if (!company) throw new NotFoundException("Company not found");
    const contactId = body.contactId ? String(body.contactId) : null;
    if (contactId && !(await this.prisma.contact.findFirst({ where: { id: contactId, companyId }, select: { id: true } }))) throw new BadRequestException("Contact is not associated with this company");
    const notes = typeof body.notes === "string" ? body.notes.trim() : null;
    const call = await this.prisma.$transaction(async (tx) => {
      const created = await tx.call.create({ data: { companyId, contactId, actorId: user.sub, outcome, direction, activityAt, notes }, include });
      const followUpData = buildFollowUpTask(body.followUp as FollowUpInput | undefined, {
        companyId, contactId, userId: user.sub, defaultType: "CALL",
        defaultTitle: "Follow up call", notes: `Follow-up for call: ${created.id}`
      });
      if (followUpData) await tx.task.create({ data: followUpData as any });
      return created;
    });
    await this.activity.record(this.prisma, { companyId, actorId: user.sub, actorLabel: user.email ?? user.sub, eventType: "CALL", action: "created", sourceType: "CALL", sourceId: call.id, sourceLabel: contactId ? `${call.contact?.firstName} ${call.contact?.lastName ?? ""}` : "Company call", afterValues: { contactId, outcome, direction, activityAt, notes }, dedupeKey: `call:${call.id}:created` });
    return call;
  }
}
