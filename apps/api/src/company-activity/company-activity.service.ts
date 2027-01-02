import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma, PrismaClient } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { AccessUser, visibleOwnerIds } from "../common/access-scope";

type Db = PrismaService | Prisma.TransactionClient;
type EventInput = {
  companyId: string;
  actorId?: string | null;
  actorType?: string;
  actorLabel?: string;
  eventType: string;
  action: string;
  sourceType: string;
  sourceId?: string | null;
  sourceLabel: string;
  beforeValues?: Record<string, unknown> | null;
  afterValues?: Record<string, unknown> | null;
  changedFields?: Array<{ field: string; label: string; previous: unknown; next: unknown }>;
  source?: string;
  dedupeKey: string;
  correlationId?: string;
  occurredAt?: Date;
};

const SECRET_FIELDS = /password|token|secret|credential|authorization|refresh/i;

function safeValues(value: Record<string, unknown> | null | undefined) {
  if (!value) return value ?? null;
  return Object.fromEntries(Object.entries(value).filter(([key]) => !SECRET_FIELDS.test(key)));
}

@Injectable()
export class CompanyActivityService {
  constructor(private readonly prisma: PrismaService) {}

  async record(db: Db, input: EventInput) {
    const company = await db.company.findUnique({ where: { id: input.companyId }, select: { id: true, name: true } });
    if (!company) return null;
    try {
      return await db.companyActivityEvent.create({
        data: {
          companyId: company.id,
          actorId: input.actorId ?? null,
          actorType: input.actorType ?? "USER",
          actorLabelSnapshot: input.actorLabel ?? "System",
          eventType: input.eventType,
          action: input.action,
          sourceType: input.sourceType,
          sourceId: input.sourceId ?? null,
          sourceLabelSnapshot: input.sourceLabel,
          beforeValues: (safeValues(input.beforeValues) ?? undefined) as Prisma.InputJsonValue | undefined,
          afterValues: (safeValues(input.afterValues) ?? undefined) as Prisma.InputJsonValue | undefined,
          changedFields: safeValues({ fields: input.changedFields ?? [] })?.fields ?? [],
          source: input.source ?? "USER_ACTION",
          dedupeKey: input.dedupeKey,
          correlationId: input.correlationId,
          occurredAt: input.occurredAt ?? new Date()
        }
      });
    } catch (error) {
      if ((error as { code?: string }).code === "P2002") return db.companyActivityEvent.findUnique({ where: { companyId_dedupeKey: { companyId: company.id, dedupeKey: input.dedupeKey } } });
      throw error;
    }
  }

  async list(companyId: string, query: Record<string, string | undefined>, user: AccessUser) {
    const company = await this.prisma.company.findFirst({ where: { id: companyId, isArchived: false } as Prisma.CompanyWhereInput, select: { id: true, ownerId: true } });
    if (!company) throw new NotFoundException("Company not found");
    const ownerIds = visibleOwnerIds(user);
    // No admin bypass: an admin's scope already covers every non-admin, and
    // another admin's account is meant to stay out of reach.
    if (company.ownerId && !ownerIds.includes(company.ownerId)) throw new NotFoundException("Company not found");
    const limit = Math.min(Math.max(Number(query.limit ?? 25) || 25, 1), 100);
    const cursor = query.cursor ? JSON.parse(Buffer.from(query.cursor, "base64url").toString("utf8")) as { occurredAt: string; id: string } : null;
    const filters: Prisma.CompanyActivityEventWhereInput[] = [];
    if (query.type && query.type !== "all") filters.push({ eventType: query.type });
    if (query.source && query.source !== "all") filters.push({ source: query.source });
    if (query.actorId) filters.push({ actorId: query.actorId });
    if (query.search?.trim()) filters.push({ OR: [{ action: { contains: query.search.trim(), mode: "insensitive" } }, { sourceLabelSnapshot: { contains: query.search.trim(), mode: "insensitive" } }, { actorLabelSnapshot: { contains: query.search.trim(), mode: "insensitive" } }] });
    if (query.from || query.to) filters.push({ occurredAt: { gte: query.from ? new Date(query.from) : undefined, lte: query.to ? new Date(query.to) : undefined } });
    if (cursor) filters.push({ OR: [{ occurredAt: { lt: new Date(cursor.occurredAt) } }, { occurredAt: new Date(cursor.occurredAt), id: { lt: cursor.id } }] });
    const rows = await this.prisma.companyActivityEvent.findMany({ where: { companyId, ...(filters.length ? { AND: filters } : {}) }, orderBy: [{ occurredAt: "desc" }, { id: "desc" }], take: limit + 1, include: { actor: { select: { id: true, name: true } } } });
    const hasMore = rows.length > limit;
    const items = rows.slice(0, limit).map((row) => ({ ...row, beforeValues: row.beforeValues, afterValues: row.afterValues, actor: row.actor ? { id: row.actor.id, name: row.actor.name } : { id: null, name: row.actorLabelSnapshot } }));
    const last = items.at(-1);
    return { items, hasMore, nextCursor: hasMore && last ? Buffer.from(JSON.stringify({ occurredAt: last.occurredAt.toISOString(), id: last.id })).toString("base64url") : null };
  }
}
