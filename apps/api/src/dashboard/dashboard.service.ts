import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AccessUser, visibleOwnerIds } from "../common/access-scope";

@Injectable()
export class DashboardService {
  private readonly cache = new Map<string, { expiresAt: number; staleUntil: number; value: unknown }>();
  private readonly inFlight = new Map<string, Promise<unknown>>();
  private readonly cacheTtlMs = 15_000;
  private readonly staleTtlMs = 60_000;

  constructor(private readonly prisma: PrismaService) {}

  async summary(query: { period?: string; ownerId?: string; region?: string; pipeline?: string }, user: AccessUser) {
    const scopedQuery = { ...query, ownerIds: visibleOwnerIds(user, query.ownerId) };
    const cacheKey = JSON.stringify({ ...scopedQuery, roles: user.roles ?? [] });
    const cached = this.cache.get(cacheKey);
    const nowMs = Date.now();
    if (cached && cached.expiresAt > nowMs) return cached.value;
    if (cached && cached.staleUntil > nowMs) {
      void this.refresh(cacheKey, scopedQuery);
      return cached.value;
    }
    return this.refresh(cacheKey, scopedQuery);
  }

  private refresh(queryKey: string, query: { period?: string; ownerId?: string; ownerIds?: string[]; region?: string; pipeline?: string }) {
    const existing = this.inFlight.get(queryKey);
    if (existing) return existing;
    // The cache key is passed through so the loader stores its result under the
    // same key the reader looks up. They used to be built separately, which
    // meant every request missed the cache and re-ran every query.
    const request = this.loadSummary(queryKey, query).finally(() => this.inFlight.delete(queryKey));
    this.inFlight.set(queryKey, request);
    return request;
  }

  private async loadSummary(cacheKey: string, query: { period?: string; ownerId?: string; ownerIds?: string[]; region?: string; pipeline?: string }) {
    const db = this.prisma as any;
    const now = new Date();
    const start = this.periodStart(query.period ?? "current-quarter", now);
    const end = new Date(now); end.setDate(end.getDate() + 1); end.setHours(0, 0, 0, 0);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const ownerFilter = query.ownerIds ? { in: query.ownerIds } : undefined;
    const baseDeal = { pipeline: query.pipeline || undefined, ownerId: ownerFilter, company: query.region ? { regions: { has: query.region } } : undefined };
    const openDealWhere = { ...baseDeal, stage: { notIn: ["Closed Won", "Closed Lost"] } };
    const today = new Date(now); today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    const weekEnd = new Date(today); weekEnd.setDate(weekEnd.getDate() + 7);
    const companyWhere = { isArchived: false, ownerId: ownerFilter, regions: query.region ? { has: query.region } : undefined };
    // Every source below is a table this CRM actually writes to. The dashboard
    // previously read Lead, FollowUp and Visit, which nothing in the app ever
    // creates, so four of its eight metrics could only ever show zero.
    const dashboardQueries = await Promise.allSettled([
      db.deal.findMany({ where: openDealWhere, orderBy: { updatedAt: "desc" }, take: 500, select: { id: true, stage: true, amount: true, probability: true, productCategory: true, company: { select: { regions: true, customerType: true } } } }),
      db.deal.count({ where: { ...baseDeal, createdAt: { gte: start, lt: end } } }),
      db.company.count({ where: { ...companyWhere, createdAt: { gte: start, lt: end } } }),
      db.contact.count({ where: { ownerId: ownerFilter, createdAt: { gte: start, lt: end } } }),
      db.task.findMany({ where: { doneAt: null, assigneeId: ownerFilter, dueAt: { not: null } }, orderBy: { dueAt: "asc" }, take: 40, select: { id: true, title: true, dueAt: true, priority: true, status: true, company: { select: { id: true, name: true } } } }),
      db.meeting.findMany({ where: { ownerId: ownerFilter, activityAt: { gte: now } }, orderBy: { activityAt: "asc" }, take: 20, select: { id: true, name: true, activityAt: true, type: true, location: true, company: { select: { id: true, name: true } }, contact: { select: { id: true, firstName: true, lastName: true } } } }),
      db.deal.findMany({ where: { ...openDealWhere, OR: [{ closeDate: { gte: now, lt: monthEnd } }, { expectedCloseDate: { gte: now, lt: monthEnd } }] }, orderBy: { closeDate: "asc" }, take: 10, select: { id: true, name: true, amount: true, stage: true, closeDate: true, expectedCloseDate: true, company: { select: { id: true, name: true } } } }),
      db.company.findMany({ where: companyWhere, orderBy: { updatedAt: "desc" }, take: 6, select: { id: true, name: true, regions: true, customerType: true, updatedAt: true, owner: { select: { id: true, name: true } }, deals: { where: { stage: { notIn: ["Closed Won", "Closed Lost"] } }, select: { amount: true } } } }),
      db.companyActivityEvent.findMany({ where: { actorId: ownerFilter }, orderBy: { occurredAt: "desc" }, take: 14, select: { id: true, eventType: true, action: true, sourceLabelSnapshot: true, actorLabelSnapshot: true, occurredAt: true, company: { select: { id: true, name: true } }, actor: { select: { id: true, name: true } } } }),
    ]);
    const failedQueries = dashboardQueries.filter((item) => item.status === "rejected");
    if (failedQueries.length) {
      console.error("Dashboard query failures", failedQueries.map((item: any) => item.reason));
    }
    const fallbackValues = [[], 0, 0, 0, [], [], [], [], []];
    const [openDeals, newDeals, newCompanies, newContacts, tasks, upcomingMeetings, closingDeals, recentCompanies, activityEvents] = dashboardQueries.map((item, index) => (
      item.status === "fulfilled" ? item.value : fallbackValues[index]
    )) as [any[], number, number, number, any[], any[], any[], any[], any[]];
    const overdueTasks = tasks.filter((task: any) => task.dueAt && new Date(task.dueAt) < today);
    const todayTasks = tasks.filter((task: any) => task.dueAt && new Date(task.dueAt) >= today && new Date(task.dueAt) < tomorrow);
    const meetingsThisWeek = upcomingMeetings.filter((item: any) => new Date(item.activityAt) < weekEnd);
    const pipeline = this.groupDeals(openDeals);
    const result = {
      period: query.period ?? "current-quarter",
      range: { start, end },
      metrics: {
        openPipelineValue: this.amount(openDeals),
        weightedPipelineValue: openDeals.reduce((sum: number, deal: any) => sum + Number(deal.amount ?? 0) * (Number(deal.probability ?? 0) / 100), 0),
        openDealCount: openDeals.length,
        dealsClosingThisMonth: closingDeals.length,
        closingThisMonthValue: this.amount(closingDeals),
        overdueTasks: overdueTasks.length,
        tasksDueToday: todayTasks.length,
        meetingsThisWeek: meetingsThisWeek.length,
        newDeals,
        newCompanies,
        newContacts,
      },
      pipeline,
      recentCompanies: recentCompanies.map((company: any) => ({ ...company, openDealValue: this.amount(company.deals), openDealCount: company.deals.length })),
      pendingWork: { overdueTasks, todayTasks, upcomingMeetings: upcomingMeetings.slice(0, 10), closingDeals },
      recentActivity: activityEvents.map((event: any) => ({
        id: event.id,
        type: event.eventType,
        action: event.action,
        subject: event.sourceLabelSnapshot,
        occurredAt: event.occurredAt,
        companyId: event.company?.id ?? null,
        companyName: event.company?.name ?? null,
        user: { name: event.actor?.name ?? event.actorLabelSnapshot ?? "System" },
      })),
      insights: {
        byRegion: this.groupDeals(openDeals, (deal: any) => deal.company?.regions?.[0] || "Unassigned"),
        byCustomerType: this.groupDeals(openDeals, (deal: any) => deal.company?.customerType || "Unassigned"),
        byProductCategory: this.groupDeals(openDeals, (deal: any) => deal.productCategory || "Unassigned"),
      },
    };
    this.cache.set(cacheKey, { expiresAt: Date.now() + this.cacheTtlMs, staleUntil: Date.now() + this.staleTtlMs, value: result });
    return result;
  }

  private amount(items: any[]) { return items.reduce((sum, item) => sum + Number(item.amount ?? 0), 0); }
  private groupDeals(deals: any[], key: (deal: any) => string = (deal) => deal.stage || "Unassigned") { const groups = new Map<string, any>(); for (const deal of deals) { const name = key(deal); const group = groups.get(name) ?? { name, count: 0, amount: 0, weightedAmount: 0 }; group.count += 1; group.amount += Number(deal.amount ?? 0); group.weightedAmount += Number(deal.amount ?? 0) * (Number(deal.probability ?? 0) / 100); groups.set(name, group); } return [...groups.values()].sort((a, b) => b.count - a.count || b.amount - a.amount); }
  private periodStart(period: string, now: Date) { const start = new Date(now); start.setHours(0, 0, 0, 0); if (period === "current-month") return new Date(start.getFullYear(), start.getMonth(), 1); if (period === "current-year") return new Date(start.getFullYear(), 0, 1); const quarterMonth = Math.floor(start.getMonth() / 3) * 3; return new Date(start.getFullYear(), quarterMonth, 1); }
}
