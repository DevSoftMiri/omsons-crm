import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import {
  AccessUser,
  canAccessOwner,
  isAdmin,
  visibleOwnerIds,
} from "../common/access-scope";
import { CompanyActivityService } from "../company-activity/company-activity.service";

const select = {
  id: true,
  name: true,
  activityAt: true,
  ownerId: true,
  type: true,
  outcome: true,
  location: true,
  contactId: true,
  dealId: true,
  companyId: true,
  createdAt: true,
  updatedAt: true,
  owner: { select: { id: true, name: true } },
  contact: { select: { id: true, firstName: true, lastName: true } },
  deal: { select: { id: true, name: true } },
  company: { select: { id: true, name: true, parentCompanyId: true } },
};

const parseActivityDate = (value: unknown) => {
  const raw = String(value);
  return new Date(/(?:Z|[+-]\d{2}:?\d{2})$/.test(raw) ? raw : `${raw}+05:30`);
};

@Injectable()
export class MeetingsService {
  constructor(private readonly prisma: PrismaService, private readonly companyActivity: CompanyActivityService) {}

  private readonly reminderOffsets = [
    { minutes: 10080, label: "1 week before" },
    { minutes: 1440, label: "1 day before" },
    { minutes: 60, label: "1 hour before" },
    { minutes: 30, label: "30 minutes before" },
    { minutes: 0, label: "At meeting time" },
  ] as const;

  private async syncReminders(meetingId: string, activityAt: Date) {
    const now = Date.now();
    await this.prisma.meetingReminder.deleteMany({ where: { meetingId } });
    const reminders = this.reminderOffsets
      .map((item) => ({
        meetingId,
        offsetMin: item.minutes,
        remindAt: new Date(activityAt.getTime() - item.minutes * 60_000),
      }))
      .filter((item) => item.remindAt.getTime() > now);
    if (reminders.length)
      await this.prisma.meetingReminder.createMany({ data: reminders });
  }

  async list(query: Record<string, string>, user: AccessUser) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 25));
    const search = query.search?.trim();
    const allowedSorts = [
      "name",
      "activityAt",
      "type",
      "outcome",
      "location",
      "createdAt",
    ];
    const sortBy = allowedSorts.includes(query.sortBy)
      ? query.sortBy
      : "activityAt";
    const sortOrder = query.sortOrder === "asc" ? "asc" : "desc";
    const where: any = {
      ...(visibleOwnerIds(user, query.ownerId)
        ? { ownerId: { in: visibleOwnerIds(user, query.ownerId) } }
        : {}),
      companyId: query.companyId || undefined,
      type: query.type || undefined,
      outcome: query.outcome || undefined,
      activityAt:
        query.from || query.to
          ? {
              gte: query.from ? new Date(query.from) : undefined,
              lte: query.to ? new Date(query.to) : undefined,
            }
          : undefined,
      OR: search
        ? [
            { name: { contains: search, mode: "insensitive" } },
            { location: { contains: search, mode: "insensitive" } },
            {
              contact: {
                OR: [
                  { firstName: { contains: search, mode: "insensitive" } },
                  { lastName: { contains: search, mode: "insensitive" } },
                ],
              },
            },
            { deal: { name: { contains: search, mode: "insensitive" } } },
            { company: { name: { contains: search, mode: "insensitive" } } },
          ]
        : undefined,
    };
    const [data, total] = await Promise.all([
      this.prisma.meeting.findMany({
        where,
        orderBy: [{ [sortBy]: sortOrder }, { id: "asc" }],
        skip: (page - 1) * limit,
        take: limit,
        select,
      }),
      this.prisma.meeting.count({ where }),
    ]);
    return { data, page, limit, total };
  }

  async create(body: Record<string, unknown>, user: AccessUser) {
    const meeting = await this.prisma.meeting.create({
      data: (await this.data(body, user)) as any,
      select,
    });
    await this.syncReminders(meeting.id, meeting.activityAt);
    if (meeting.contactId)
      await this.prisma.activity.create({
        data: {
          type: "MEETING",
          subject: `Meeting created: ${meeting.name}`,
          body: meeting.location || null,
          contactId: meeting.contactId,
          userId: meeting.ownerId || null,
        },
      });
    if (meeting.companyId)
      await this.companyActivity.record(this.prisma, {
        companyId: meeting.companyId, actorId: user.sub, actorLabel: user.email ?? user.sub,
        eventType: "MEETING", action: "created", sourceType: "MEETING", sourceId: meeting.id, sourceLabel: meeting.name,
        afterValues: { name: meeting.name, activityAt: meeting.activityAt, type: meeting.type, outcome: meeting.outcome, location: meeting.location },
        dedupeKey: `meeting:${meeting.id}:created`,
      });
    return meeting;
  }

  async update(id: string, body: Record<string, unknown>, user: AccessUser) {
    const existing = await this.prisma.meeting.findUnique({
      where: { id },
      select: { ownerId: true, companyId: true, name: true, activityAt: true, type: true, outcome: true, location: true },
    });
    if (!existing || !canAccessOwner(user, existing.ownerId))
      throw new NotFoundException("Meeting not found");
    const meeting = await this.prisma.meeting.update({
      where: { id },
      data: (await this.data(
        { ...body, ownerId: body.ownerId ?? existing.ownerId },
        user,
        true,
      )) as any,
      select,
    });
    if (body.activityAt !== undefined)
      await this.syncReminders(meeting.id, meeting.activityAt);
    if (meeting.contactId)
      await this.prisma.activity.create({
        data: {
          type: "MEETING",
          subject: `Meeting updated: ${meeting.name}`,
          body: meeting.location || null,
          contactId: meeting.contactId,
          userId: meeting.ownerId || null,
        },
      });
    if (meeting.companyId) {
      const fields = ["name", "activityAt", "type", "outcome", "location"] as const;
      const changedFields = fields.filter((field) => String((existing as Record<string, unknown>)[field] ?? "") !== String((meeting as Record<string, unknown>)[field] ?? "")).map((field) => ({ field, label: field, previous: (existing as Record<string, unknown>)[field], next: (meeting as Record<string, unknown>)[field] }));
      if (changedFields.length) await this.companyActivity.record(this.prisma, {
        companyId: meeting.companyId, actorId: user.sub, actorLabel: user.email ?? user.sub,
        eventType: "MEETING", action: "updated", sourceType: "MEETING", sourceId: meeting.id, sourceLabel: meeting.name,
        beforeValues: Object.fromEntries(changedFields.map((item) => [item.field, item.previous])),
        afterValues: Object.fromEntries(changedFields.map((item) => [item.field, item.next])),
        changedFields, dedupeKey: `meeting:${meeting.id}:updated:${meeting.updatedAt.toISOString()}`,
      });
    }
    return meeting;
  }

  async remove(id: string, user: AccessUser) {
    const existing = await this.prisma.meeting.findUnique({
      where: { id },
      select: { ownerId: true, companyId: true, name: true },
    });
    if (!existing || !canAccessOwner(user, existing.ownerId))
      throw new NotFoundException("Meeting not found");
    const result = await this.prisma.meeting.delete({ where: { id }, select: { id: true } });
    if (existing.companyId) await this.companyActivity.record(this.prisma, {
      companyId: existing.companyId, actorId: user.sub, actorLabel: user.email ?? user.sub,
      eventType: "MEETING", action: "deleted", sourceType: "MEETING", sourceId: id, sourceLabel: existing.name,
      beforeValues: { name: existing.name }, dedupeKey: `meeting:${id}:deleted:${Date.now()}`,
    });
    return result;
  }

  async reminders(user: AccessUser) {
    const reminders = await this.prisma.meetingReminder.findMany({
      where: {
        dismissed: false,
        remindAt: { lte: new Date() },
        meeting: { ownerId: { in: visibleOwnerIds(user) } },
      },
      select: {
        id: true,
        remindAt: true,
        offsetMin: true,
        meeting: {
          select: {
            id: true,
            name: true,
            activityAt: true,
            location: true,
            owner: { select: { id: true, name: true } },
            contact: { select: { firstName: true, lastName: true } },
            company: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { remindAt: "desc" },
      take: 25,
    });
    return reminders.map((reminder) => ({
      id: `meeting-${reminder.id}`,
      kind: "meeting" as const,
      title: reminder.meeting.name,
      remindAt: reminder.remindAt,
      dueAt: reminder.meeting.activityAt,
      offsetMin: reminder.offsetMin,
      meetingId: reminder.meeting.id,
      location: reminder.meeting.location,
      owner: reminder.meeting.owner,
      contact: reminder.meeting.contact,
      company: reminder.meeting.company,
    }));
  }

  async dismissReminders(id: string, user: AccessUser) {
    const meeting = await this.prisma.meeting.findUnique({
      where: { id },
      select: { ownerId: true },
    });
    if (!meeting || !canAccessOwner(user, meeting.ownerId))
      throw new NotFoundException("Meeting not found");
    return this.prisma.meetingReminder.updateMany({
      where: { meetingId: id, dismissed: false },
      data: { dismissed: true },
    });
  }

  async importRecords(
    records: Array<Record<string, unknown>>,
    user: AccessUser,
  ) {
    const created: unknown[] = [];
    const errors: Array<{ index: number; error: string }> = [];
    for (const [index, record] of records.entries()) {
      try {
        created.push(await this.create(record, user));
      } catch (error) {
        errors.push({
          index,
          error: error instanceof Error ? error.message : "Invalid meeting",
        });
      }
    }
    return {
      imported: created.length,
      failed: errors.length,
      errors,
      data: created,
    };
  }

  private async data(
    body: Record<string, unknown>,
    user: AccessUser,
    partial = false,
  ) {
    if (!partial && (typeof body.name !== "string" || !body.name.trim()))
      throw new BadRequestException("Meeting name is required");
    if (!partial && !body.activityAt)
      throw new BadRequestException("Activity date is required");
    const data: Record<string, unknown> = {};
    if (body.name !== undefined) {
      if (typeof body.name !== "string" || !body.name.trim())
        throw new BadRequestException("Meeting name is required");
      data.name = body.name.trim();
    }
    if (body.activityAt !== undefined) {
      const date = parseActivityDate(body.activityAt);
      if (Number.isNaN(date.getTime()))
        throw new BadRequestException("Activity date is invalid");
      if (date.getTime() < Date.now())
        throw new BadRequestException("Activity date must be in the future");
      data.activityAt = date;
    }
    for (const key of ["type", "outcome", "location"])
      if (body[key] !== undefined)
        data[key] = body[key] === "" ? null : body[key];
    const ownerId =
      body.ownerId === undefined || body.ownerId === ""
        ? user.sub
        : String(body.ownerId);
    if (!canAccessOwner(user, ownerId))
      throw new BadRequestException(
        "You can only assign meetings to yourself or permitted team members",
      );
    if (
      !(await this.prisma.user.findUnique({
        where: { id: ownerId },
        select: { id: true },
      }))
    )
      throw new BadRequestException("Invalid ownerId");
    data.ownerId = ownerId;
    for (const [key, model] of [
      ["contactId", "contact"],
      ["dealId", "deal"],
      ["companyId", "company"],
    ] as const) {
      if (body[key] !== undefined) {
        const value = body[key] === "" ? null : String(body[key]);
        if (
          value &&
          !(await (this.prisma as any)[model].findUnique({
            where: { id: value },
            select: { id: true },
          }))
        )
          throw new BadRequestException(`Invalid ${key}`);
        data[key] = value;
      }
    }
    return data;
  }
}
