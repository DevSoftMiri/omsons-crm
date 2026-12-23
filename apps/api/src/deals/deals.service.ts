import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/** The currencies a lead amount may be agreed in. Amounts are never converted. */
const MAJOR_CURRENCIES = [
  'INR', 'USD', 'EUR', 'GBP', 'AED', 'SAR', 'AUD', 'CAD', 'SGD', 'CHF', 'JPY', 'CNY',
] as const as readonly string[];
import { CompanyActivityService } from '../company-activity/company-activity.service';
import {
  AccessUser,
  canAccessOwner,
  isAdmin,
  isMasterAdmin,
  visibleOwnerIds,
} from '../common/access-scope';

@Injectable()
export class DealsService {
  private readonly cache = new Map<
    string,
    { expiresAt: number; value: unknown }
  >();
  private readonly inFlight = new Map<string, Promise<unknown>>();
  private readonly cacheTtlMs = 10_000;
  private cacheRevision = 0;

  constructor(private readonly prisma: PrismaService, private readonly companyActivity: CompanyActivityService) {}

  list(query: Record<string, string>, user: AccessUser) {
    if (query.scope !== undefined && query.scope !== 'all' && query.scope !== 'mine') throw new BadRequestException('Invalid deal scope');
    const revision = this.cacheRevision;
    const cacheKey = JSON.stringify({
      userId: user.sub,
      roles: [...(user.roles ?? [])].sort(),
      permissionScope: [...visibleOwnerIds(user)].sort(),
      scope: query.scope ?? 'all',
      revision,
      pipeline: query.pipeline ?? '',
      companyId: query.companyId ?? '',
      stage: query.stage ?? '',
      ownerId: visibleOwnerIds(user, query.ownerId)?.join(',') ?? '',
      search: query.search?.trim() ?? '',
      sortBy: query.sortBy ?? 'createdAt',
      sortOrder: query.sortOrder ?? 'desc',
    });
    const cached = this.cache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now())
      return Promise.resolve(cached.value);
    const existing = this.inFlight.get(cacheKey);
    if (existing) return existing;
    const request = this.queryDeals(query, user)
      .then((value) => {
        if (this.cacheRevision === revision) this.cache.set(cacheKey, {
          expiresAt: Date.now() + this.cacheTtlMs,
          value,
        });
        return value;
      })
      .finally(() => { if (this.inFlight.get(cacheKey) === request) this.inFlight.delete(cacheKey); });
    this.inFlight.set(cacheKey, request);
    return request;
  }

  private async queryDeals(query: Record<string, string>, user: AccessUser) {
    const ownerIds = isMasterAdmin(user)
      ? await this.prisma.user
          .findMany({ select: { id: true } })
          .then((users) => users.map(({ id }) => id))
      : isAdmin(user)
        ? await this.prisma.user
            .findMany({
              select: {
                id: true,
                designation: true,
                roles: { select: { role: { select: { name: true } } } },
              },
            })
            .then((users) =>
              users
                .filter(
                  (candidate) =>
                    candidate.id === user.sub ||
                    (!candidate.roles.some(
                      ({ role }) => role.name.trim().toLowerCase() === 'admin',
                    ) &&
                      candidate.designation?.trim().toLowerCase() !== 'admin'),
                )
                .map(({ id }) => id),
            )
        : visibleOwnerIds(user);
    const visibleIds = query.ownerId
      ? ownerIds.includes(query.ownerId)
        ? [query.ownerId]
        : []
      : ownerIds;
    const search = query.search?.trim();
    const allowedSorts = [
      'name',
      'amount',
      'stage',
      'pipeline',
      'closeDate',
      'createdAt',
      'updatedAt',
      'priority',
      'probability',
      'expectedCloseDate',
      'productCategory',
      'lastActivityAt',
    ];
    const sortBy = allowedSorts.includes(query.sortBy)
      ? query.sortBy
      : 'createdAt';
    const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';
    const where: any = {
      pipeline: query.pipeline || undefined,
      companyId: query.companyId || undefined,
      stage: query.stage || undefined,
      AND: [
        query.scope === 'mine'
          ? { ownerId: query.ownerId && query.ownerId !== user.sub ? { in: [] } : user.sub }
          : query.ownerId
          ? { ownerId: { in: visibleIds } }
          : {
              OR: [
                { ownerId: { in: visibleIds } },
                { company: { ownerId: { in: visibleIds } } },
              ],
            },
        ...(search
          ? [
              {
                OR: [
                  { name: { contains: search, mode: 'insensitive' } },
                  {
                    company: {
                      name: { contains: search, mode: 'insensitive' },
                    },
                  },
                ],
              },
            ]
          : []),
      ],
    };
    const deals = await this.prisma.deal.findMany({
      where,
      select: {
        id: true,
        name: true,
        pipeline: true,
        stage: true,
        amount: true,
        currency: true,
        closeDate: true,
        dealType: true,
        priority: true,
        probability: true,
        expectedCloseDate: true,
        productCategory: true,
        stageChangedAt: true,
        lastActivityAt: true,
        contactId: true,
        companyId: true,
        createdAt: true,
        updatedAt: true,
        owner: { select: { id: true, name: true } },
        contact: { select: { id: true, firstName: true, lastName: true } },
        company: {
          select: {
            id: true,
            name: true,
            owner: { select: { id: true, name: true } },
          },
        },
        meetings: {
          orderBy: { activityAt: 'desc' },
          take: 8,
          select: {
            id: true,
            name: true,
            activityAt: true,
            type: true,
            outcome: true,
            owner: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: [{ [sortBy]: sortOrder }, { id: 'asc' }],
    });

    if (!deals.length) return deals;

    const companyIds = [
      ...new Set(deals.flatMap((deal) => deal.companyId ?? [])),
    ];
    const contactIds = [
      ...new Set(deals.flatMap((deal) => deal.contactId ?? [])),
    ];
    const taskRelations = [
      ...(companyIds.length
        ? [{ companyId: { in: companyIds }, contactId: null }]
        : []),
      ...(contactIds.length ? [{ contactId: { in: contactIds } }] : []),
    ];
    const tasks = taskRelations.length
      ? await this.prisma.task.findMany({
          where: {
            OR: taskRelations,
            assigneeId: { in: visibleIds },
          },
          select: {
            id: true,
            title: true,
            dueAt: true,
            status: true,
            doneAt: true,
            notes: true,
            taskType: true,
            priority: true,
            companyId: true,
            contactId: true,
            assignee: { select: { id: true, name: true } },
          },
          orderBy: [{ dueAt: 'asc' }, { createdAt: 'desc' }],
        })
      : [];

    return deals.map((deal) => ({
      ...deal,
      owner: deal.owner ?? deal.company?.owner,
      tasks: tasks.filter(
        (task) =>
          (deal.contactId && task.contactId === deal.contactId) ||
          (!task.contactId &&
            deal.companyId &&
            task.companyId === deal.companyId),
      ),
    }));
  }

  private invalidateCache() {
    this.cacheRevision += 1;
    this.cache.clear();
    this.inFlight.clear();
  }

  async create(body: Record<string, unknown>, user: AccessUser) {
    if (typeof body.name !== 'string' || !body.name.trim())
      throw new BadRequestException('Deal name is required');
    if (typeof body.companyId !== 'string' || !body.companyId.trim())
      throw new BadRequestException('Company is required');
    const company = await this.validateCompany(body.companyId);
    const result = await this.prisma.deal.create({
      data: (await this.data({
        ...body,
        ownerId: company.ownerId ?? user.sub,
      })) as any,
      include: { owner: true, contact: true, company: true },
    });
    if (result.companyId) await this.companyActivity.record(this.prisma, {
      companyId: result.companyId, actorId: user.sub, actorLabel: user.email ?? user.sub,
      eventType: 'DEAL', action: 'created', sourceType: 'DEAL', sourceId: result.id,
      sourceLabel: result.name, afterValues: { name: result.name, pipeline: result.pipeline, stage: result.stage, amount: result.amount, closeDate: result.closeDate, ownerId: result.ownerId },
      dedupeKey: `deal:${result.id}:created`
    });
    this.invalidateCache();
    return result;
  }

  async update(id: string, body: Record<string, unknown>, user: AccessUser) {
    const existing = await this.prisma.deal.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        pipeline: true,
        stage: true,
        amount: true,
        currency: true,
        closeDate: true,
        expectedCloseDate: true,
        ownerId: true,
        companyId: true,
        priority: true,
        company: { select: { ownerId: true } },
      },
    });
    if (!existing || !canAccessOwner(user, existing.ownerId))
      throw new NotFoundException('Deal not found');
    let companyOwnerId = existing.company?.ownerId;
    if (body.companyId !== undefined) {
      if (typeof body.companyId !== 'string' || !body.companyId.trim())
        throw new BadRequestException('Company is required');
      companyOwnerId = (await this.validateCompany(body.companyId)).ownerId;
    }
    body = {
      ...body,
      ownerId: companyOwnerId ?? existing.ownerId ?? user.sub,
    };
    const result = await this.prisma.deal.update({
      where: { id },
      data: (await this.data(body, true)) as any,
      include: { owner: true, contact: true, company: true },
    });
    if (result.companyId) {
      const fields = ['name', 'pipeline', 'stage', 'amount', 'currency', 'closeDate', 'expectedCloseDate', 'ownerId', 'priority', 'companyId'] as const;
      const changedFields = fields.filter((field) => String(existing[field] ?? '') !== String(result[field] ?? '')).map((field) => ({ field, label: field, previous: existing[field], next: result[field] }));
      if (changedFields.length) await this.companyActivity.record(this.prisma, { companyId: result.companyId, actorId: user.sub, actorLabel: user.email ?? user.sub, eventType: 'DEAL', action: 'updated', sourceType: 'DEAL', sourceId: result.id, sourceLabel: result.name, beforeValues: Object.fromEntries(changedFields.map((item) => [item.field, item.previous])), afterValues: Object.fromEntries(changedFields.map((item) => [item.field, item.next])), changedFields, dedupeKey: `deal:${result.id}:updated:${result.updatedAt.toISOString()}` });
    }
    this.invalidateCache();
    return result;
  }

  async remove(id: string, user: AccessUser) {
    const existing = await this.prisma.deal.findUnique({
      where: { id },
      select: { ownerId: true, companyId: true, name: true },
    });
    if (!existing || !canAccessOwner(user, existing.ownerId))
      throw new NotFoundException('Deal not found');
    const result = await this.prisma.deal.delete({ where: { id } });
    if (existing.companyId) await this.companyActivity.record(this.prisma, { companyId: existing.companyId, actorId: user.sub, actorLabel: user.email ?? user.sub, eventType: 'DEAL', action: 'deleted', sourceType: 'DEAL', sourceId: id, sourceLabel: existing.name, beforeValues: { name: existing.name }, dedupeKey: `deal:${id}:deleted:${Date.now()}` });
    this.invalidateCache();
    return result;
  }

  private async validateCompany(companyId: string) {
    const company = await this.prisma.company.findFirst({
      where: { id: companyId.trim(), isArchived: false },
      select: { id: true, ownerId: true },
    });
    if (!company)
      throw new BadRequestException(
        'Selected company was not found or is archived',
      );
    return company;
  }

  private async data(body: Record<string, unknown>, partial = false) {
    const data: Record<string, unknown> = {};
    for (const key of [
      'name',
      'pipeline',
      'stage',
      'dealType',
      'priority',
      'ownerId',
      'contactId',
      'companyId',
      'productCategory',
    ])
      if (body[key] !== undefined) data[key] = body[key];
    if (body.currency !== undefined) {
      const code = String(body.currency ?? '').trim().toUpperCase();
      if (code && !MAJOR_CURRENCIES.includes(code))
        throw new BadRequestException(
          `Currency must be one of: ${MAJOR_CURRENCIES.join(', ')}`,
        );
      data.currency = code || 'INR';
    }
    if (body.probability !== undefined)
      data.probability =
        body.probability === null || body.probability === ''
          ? null
          : Number(body.probability);
    if (body.expectedCloseDate !== undefined)
      data.expectedCloseDate = body.expectedCloseDate
        ? new Date(String(body.expectedCloseDate))
        : null;
    if (body.lastActivityAt !== undefined)
      data.lastActivityAt = body.lastActivityAt
        ? new Date(String(body.lastActivityAt))
        : null;
    if (body.stage !== undefined && partial) data.stageChangedAt = new Date();
    if (body.amount !== undefined)
      data.amount =
        body.amount === '' || body.amount === null ? null : Number(body.amount);
    if (body.closeDate !== undefined) {
      if (body.closeDate) {
        const value = String(body.closeDate).slice(0, 10);
        const today = new Intl.DateTimeFormat('en-CA', {
          timeZone: 'Asia/Kolkata',
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        }).format(new Date());
        if (value < today)
          throw new BadRequestException(
            'Close date cannot be earlier than today',
          );
        data.closeDate = new Date(String(body.closeDate));
      } else {
        data.closeDate = null;
      }
    }
    if (body.lineItems !== undefined) data.lineItems = body.lineItems;
    if (!partial && !data.pipeline) data.pipeline = 'Sales Pipeline';
    const pipelineName =
      typeof data.pipeline === 'string' ? data.pipeline : undefined;
    const pipelineId =
      typeof body.pipelineId === 'string' && body.pipelineId
        ? body.pipelineId
        : undefined;
    const stageId =
      typeof body.stageId === 'string' && body.stageId
        ? body.stageId
        : undefined;
    const pipeline = pipelineId
      ? await this.prisma.pipeline.findUnique({
          where: { id: pipelineId },
          include: { stages: { orderBy: { order: 'asc' } } },
        })
      : pipelineName
        ? await this.prisma.pipeline.findUnique({
            where: { name: pipelineName },
            include: { stages: { orderBy: { order: 'asc' } } },
          })
        : null;
    if (pipeline) {
      data.pipelineId = pipeline.id;
      data.pipeline = pipeline.name;
      const selectedStage = stageId
        ? pipeline.stages.find((item) => item.id === stageId)
        : pipeline.stages.find((item) => item.name === data.stage) ||
          pipeline.stages[0];
      if (!selectedStage)
        throw new BadRequestException('Pipeline must have at least one stage');
      data.stageId = selectedStage.id;
      data.stage = selectedStage.name;
    }
    return data;
  }
}
