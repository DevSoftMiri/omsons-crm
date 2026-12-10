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
  constructor(private readonly prisma: PrismaService) {}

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
    return meeting;
  }

  async update(id: string, body: Record<string, unknown>, user: AccessUser) {
    const existing = await this.prisma.meeting.findUnique({
      where: { id },
      select: { ownerId: true },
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
    return meeting;
  }

  async remove(id: string, user: AccessUser) {
    const existing = await this.prisma.meeting.findUnique({
      where: { id },
      select: { ownerId: true },
    });
    if (!existing || !canAccessOwner(user, existing.ownerId))
      throw new NotFoundException("Meeting not found");
    return this.prisma.meeting.delete({ where: { id }, select: { id: true } });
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
