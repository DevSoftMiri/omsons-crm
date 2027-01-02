import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CompanyDto } from "./companies.dto";
import { AccessUser, canAccessOwner, canViewCompany, isAdmin, visibleOwnerIds } from "../common/access-scope";
import { CompanyActivityService } from "../company-activity/company-activity.service";

export const COMPANY_LIFECYCLE_STAGES = ["Subscriber", "Lead", "Marketing Qualified Lead", "Sales Qualified Lead", "Opportunity", "Customer", "Evangelist", "Other"] as const;

// Matches the stage names the deal pipeline writes for closed business.
const CLOSED_DEAL_STAGES: string[] = ["Closed Won", "Closed Lost"];

const COMPANY_TRACKED_FIELDS = [
  "name", "industry", "domainName", "website", "phone", "email", "city", "state", "postalCode", "country",
  "numberOfEmployees", "timeZone", "description", "linkedinCompanyPage", "accountSource", "gstNumber",
  "billingStreet", "billingCity", "billingState", "billingPostalCode", "billingCountry",
  "shippingStreet", "shippingCity", "shippingState", "shippingPostalCode", "shippingCountry", "shippingSameAsBilling",
  "parentCompanyId", "ownerId", "ownerName", "lifecycleStage", "regions", "customerType", "marketType", "companySize",
  "annualRevenue", "customerSince", "targetAccount", "idealCustomerProfileTier",
  "numberOfBlockers", "numberOfBuyingRoleContacts", "numberOfDecisionMakers", "customFields"
] as const;

// One address, no spaces, a dot-separated domain with a 2+ letter TLD: the
// strictest shape that still accepts every address people actually type.
const EMAIL_PATTERN = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;
// Trims and lower-cases the address; "" clears it. Throws on anything that is
// not a single valid address so bad data never reaches the database.
const normalizeEmail = (value: string | undefined, label: string) => {
  const email = String(value ?? "").trim().toLowerCase();
  if (!email) return null;
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) throw new BadRequestException(`${label} must be a valid email address`);
  return email;
};

const actorLabel = (user?: AccessUser) => user?.email ?? user?.sub ?? "System";

// Arrays/objects (regions, customFields) need structural comparison; everything else compares as a string.
const diffValue = (value: unknown) => (value && typeof value === "object") ? JSON.stringify(value) : String(value ?? "");

@Injectable()
export class CompaniesService {
  // Keep the dependency typed for NestJS metadata; the cast isolates generated-client typing differences.
  constructor(private readonly prisma: PrismaService, private readonly companyActivity: CompanyActivityService) {}
  private get db(): any { return this.prisma; }

  private readonly filterAssociations = new Set(["Company", "Contact", "Deal", "Lead", "Activity", "Note", "Task", "User", "Call", "Email", "Meeting"]);
  private readonly filterFields: Record<string, Set<string>> = {
    Company: new Set(["name", "industry", "city", "state", "country", "annualRevenue", "numberOfEmployees", "customerType", "companySize", "targetAccount", "createdAt", "updatedAt"]),
    Contact: new Set(["firstName", "lastName", "email", "phone", "lifecycleStage", "leadStatus", "lastContactedAt", "nextFollowUpAt", "createdAt"]),
    Deal: new Set(["name", "stage", "amount", "closeDate", "ownerId", "createdAt", "updatedAt"]),
    Lead: new Set(["title", "status", "priority", "value", "source", "expectedCloseAt", "createdAt"]),
    Activity: new Set(["type", "subject", "createdAt", "updatedAt"]),
    Note: new Set(["body", "createdAt", "updatedAt"]),
    Task: new Set(["title", "priority", "dueAt", "doneAt", "createdAt"]),
    User: new Set(["name", "email", "isActive"]),
    Call: new Set(["subject", "createdAt"]), Email: new Set(["subject", "createdAt"]), Meeting: new Set(["subject", "createdAt"])
  };

  private filterWhere(node: any): any {
    if (!node || typeof node !== "object") return {};
    if (node.type === "group") {
      const children = Array.isArray(node.children) ? node.children.map((child: any) => this.filterWhere(child)).filter((child: any) => Object.keys(child).length) : [];
      return children.length ? { [node.logic === "OR" ? "OR" : "AND"]: children } : {};
    }
    const association = node.association === "Account" ? "Company" : String(node.association ?? ""); const field = String(node.field ?? ""); const operator = String(node.operator ?? "is");
    if (!this.filterAssociations.has(association) || !this.filterFields[association]?.has(field)) throw new BadRequestException(`Unsupported filter: ${association}.${field}`);
    const rawValue = node.value;
    const dateFields = new Set(["createdAt", "updatedAt", "lastContactedAt", "nextFollowUpAt", "closeDate", "expectedCloseAt", "dueAt", "doneAt"]);
    const numberFields = new Set(["annualRevenue", "numberOfEmployees", "amount", "value"]);
    const value = dateFields.has(field) ? (Array.isArray(rawValue) ? rawValue.map((item) => new Date(String(item))) : rawValue ? new Date(String(rawValue)) : rawValue) : numberFields.has(field) ? (Array.isArray(rawValue) ? rawValue.map(Number) : rawValue === "" ? rawValue : Number(rawValue)) : rawValue;
    const scalar = operator === "known" ? { not: null } : operator === "unknown" ? null : operator === "contains" ? { contains: String(value ?? ""), mode: "insensitive" } : operator === "not-contains" ? { not: { contains: String(value ?? ""), mode: "insensitive" } } : operator === "gt" ? { gt: value } : operator === "gte" ? { gte: value } : operator === "lt" ? { lt: value } : operator === "lte" ? { lte: value } : operator === "between" && Array.isArray(value) ? { gte: value[0], lte: value[1] } : operator === "is-not" ? { not: value } : value;
    const relation = association === "Company" ? null : association === "Contact" ? "contacts" : association === "Deal" ? "deals" : association === "Lead" ? "leads" : association === "User" ? "owner" : ["Activity", "Call", "Email", "Meeting"].includes(association) ? { OR: [{ contacts: { some: { activities: { some: { ...(association === "Activity" ? {} : { type: association.toUpperCase() }), [field]: scalar } } } } }, { leads: { some: { activities: { some: { ...(association === "Activity" ? {} : { type: association.toUpperCase() }), [field]: scalar } } } } }] } : association === "Note" ? { OR: [{ contacts: { some: { notes: { some: { [field]: scalar } } } } }, { leads: { some: { notes: { some: { [field]: scalar } } } } }] } : association === "Task" ? { leads: { some: { tasks: { some: { [field]: scalar } } } } } : null;
    if (relation === "owner") return { owner: { [field]: scalar } };
    if (relation && typeof relation === "string") return { [relation]: { some: { [field]: scalar } } };
    if (relation && typeof relation === "object") return relation;
    return { [field]: scalar };
  }

  private normalize(dto: CompanyDto): any {
    const { customFields, ownerName: _ownerName, ...scalarFields } = dto;
    const regions = [...new Set((dto.regions ?? []).map((region) => region.trim()).filter(Boolean))];
    if (dto.lifecycleStage !== undefined && !COMPANY_LIFECYCLE_STAGES.includes(dto.lifecycleStage as typeof COMPANY_LIFECYCLE_STAGES[number])) throw new BadRequestException("Invalid company lifecycle stage");
    const normalizedCustomFields = customFields && typeof customFields === "object" && !Array.isArray(customFields)
      ? Object.fromEntries(Object.entries(customFields).map(([key, value]) => [key.trim(), value == null ? "" : String(value)]).filter(([key]) => key))
      : {};
    return { ...scalarFields, ...(dto.name !== undefined ? { name: dto.name.trim() } : {}), ...(dto.email !== undefined ? { email: normalizeEmail(dto.email, "Company email") } : {}), regions, customFields: normalizedCustomFields as Prisma.InputJsonObject, parentCompanyId: dto.parentCompanyId || null, annualRevenue: dto.annualRevenue == null ? null : Number(dto.annualRevenue), customerSince: dto.customerSince ? new Date(dto.customerSince) : null, numberOfBlockers: Number(dto.numberOfBlockers ?? 0), numberOfBuyingRoleContacts: Number(dto.numberOfBuyingRoleContacts ?? 0), numberOfDecisionMakers: Number(dto.numberOfDecisionMakers ?? 0) };
  }

  private async validateParent(id: string | undefined, parentCompanyId: string | null) {
    if (!parentCompanyId) return;
    if (id === parentCompanyId) throw new BadRequestException("A company cannot be its own parent");
    const parent = await this.prisma.company.findUnique({ where: { id: parentCompanyId }, select: { parentCompanyId: true } });
    if (!parent) throw new NotFoundException("Parent company not found");
    if (parent.parentCompanyId) throw new BadRequestException("Sub-companies cannot have their own sub-companies");
  }

  // Every field the accounts table and board read for one row.
  private listSelect = {
    id: true, accountNumber: true, name: true, industry: true, website: true, phone: true, email: true,
    city: true, state: true, country: true, regions: true,
    customerType: true, companySize: true, annualRevenue: true, customerSince: true,
    parentCompanyId: true, ownerId: true, ownerName: true, createdById: true, lifecycleStage: true, marketType: true, isArchived: true,
    accountSource: true, gstNumber: true, billingStreet: true, billingCity: true, billingState: true,
    billingPostalCode: true, billingCountry: true, shippingStreet: true, shippingCity: true,
    shippingState: true, shippingPostalCode: true, shippingCountry: true, shippingSameAsBilling: true,
    createdAt: true, updatedAt: true,
    owner: { select: { id: true, name: true } }, createdBy: { select: { id: true, name: true } },
    contacts: { select: { leadStatus: true } },
    // The table needs to know a head office has sub-units even when none of them are
    // on this page, so the expand control never depends on what the paging happened to
    // include.
    _count: { select: { subCompanies: { where: { isArchived: false } } } }
  };

  private include = { owner: { select: { id: true, name: true } }, createdBy: { select: { id: true, name: true } }, parentCompany: { select: { id: true, name: true } }, contacts: { take: 50, orderBy: { createdAt: "desc" as const }, select: { id: true, firstName: true, lastName: true, email: true, phone: true, title: true, department: true, roleInPurchase: true, lifecycleStage: true, leadStatus: true, owner: { select: { id: true, name: true } }, company: { select: { id: true, name: true } } } }, deals: { take: 50, select: { id: true, name: true, amount: true, stage: true, pipeline: true, priority: true, closeDate: true, contactId: true, company: { select: { id: true, name: true } }, contact: { select: { id: true, firstName: true, lastName: true } } }, orderBy: { createdAt: "desc" as const } }, subCompanies: { where: { isArchived: false }, select: { id: true, name: true, regions: true, parentCompanyId: true }, orderBy: { name: "asc" as const } } };

  async list(query: Record<string, string | undefined>, user: AccessUser) {
    if (query.scope !== undefined && query.scope !== "all" && query.scope !== "mine") throw new BadRequestException("Invalid account scope");
    const page = Math.max(1, Number(query.page) || 1); const limit = Math.min(100, Math.max(1, Number(query.limit) || 25));
    const search = query.search?.trim(); const archived = query.archived === "true";
    const allowedSorts = ["name", "createdAt", "updatedAt", "industry", "city", "state", "country", "customerType", "companySize", "annualRevenue", "customerSince"];
    const sortBy = allowedSorts.includes(query.sortBy ?? "") ? query.sortBy! : "name";
    const sortOrder = query.sortOrder === "desc" ? "desc" : "asc";
    let advancedWhere = {};
    if (query.filters) { try { advancedWhere = this.filterWhere(JSON.parse(query.filters)); } catch (error) { if (error instanceof BadRequestException) throw error; throw new BadRequestException("Invalid filters JSON"); } }
    const ownerIds = visibleOwnerIds(user);
    // "My accounts" lists what this person created; it does not follow the
    // owner field, which anyone with access can be given.
    const ownership = query.scope === "mine" ? { createdById: user.sub } : { OR: [{ ownerId: { in: ownerIds } }, { createdById: { in: ownerIds } }] };
    const searchWhere = search ? { OR: [{ name: { contains: search, mode: "insensitive" as const } }, { website: { contains: search, mode: "insensitive" as const } }, { city: { contains: search, mode: "insensitive" as const } }, { state: { contains: search, mode: "insensitive" as const } }] } : {};
    const where = { AND: [
      { isArchived: archived }, ownership, searchWhere,
      ...(query.industry ? [{ industry: query.industry }] : []),
      ...(query.country ? [{ country: query.country }] : []),
      ...(query.parentCompanyId ? [{ parentCompanyId: query.parentCompanyId }] : []),
      ...(query.region ? [{ regions: { has: query.region } }] : []),
      advancedWhere,
    ] };
    const [data, total] = await this.prisma.$transaction([this.prisma.company.findMany({
      where,
      select: this.listSelect,
      orderBy: [{ [sortBy]: sortOrder }, { id: "desc" }], skip: (page - 1) * limit, take: limit
    }), this.prisma.company.count({ where })]);
    // The table draws accounts as a two-level tree, so a page that holds one half of a
    // link is useless on its own: a head office whose sub-unit sorted onto another page
    // shows no sub-units at all, and a sub-unit found by search has nothing to sit under.
    // Pull in the missing counterparts (never the pagination's own rows, and never
    // outside what this user may see) so every row on the page can be placed.
    const relatives = await this.hierarchyRelatives(data, ownership, archived, query.parentCompanyId);
    return { data: [...data, ...relatives], page, limit, total, totalPages: Math.ceil(total / limit), relatedCount: relatives.length };
  }

  /**
   * The head offices and sub-units a page of accounts needs in order to render as a
   * tree. These are companions to the result, not results: they are left out when the
   * caller already asked for one parent's children, and they never widen who can see
   * what, because the caller's ownership filter is applied to them too.
   */
  private async hierarchyRelatives(
    data: Array<{ id: string; parentCompanyId: string | null }>,
    ownership: Prisma.CompanyWhereInput,
    archived: boolean,
    parentCompanyIdFilter?: string
  ) {
    if (!data.length || parentCompanyIdFilter) return [];
    const onPage = new Set(data.map((company) => company.id));
    const headOfficeIds = data.filter((company) => !company.parentCompanyId).map((company) => company.id);
    const missingParentIds = Array.from(new Set(
      data.map((company) => company.parentCompanyId).filter((id): id is string => Boolean(id) && !onPage.has(id!))
    ));
    if (!headOfficeIds.length && !missingParentIds.length) return [];
    return this.prisma.company.findMany({
      where: {
        AND: [
          { isArchived: archived },
          ownership,
          { id: { notIn: Array.from(onPage) } },
          { OR: [
            ...(headOfficeIds.length ? [{ parentCompanyId: { in: headOfficeIds } }] : []),
            ...(missingParentIds.length ? [{ id: { in: missingParentIds } }] : [])
          ] }
        ]
      },
      select: this.listSelect,
      orderBy: [{ name: "asc" as const }]
    });
  }

  async findOne(id: string, user?: AccessUser) {
    const company = await this.prisma.company.findUnique({ where: { id }, include: this.include });
    if (!company || (user && !canViewCompany(user, company))) throw new NotFoundException("Company not found");
    const latestAudit = await this.db.auditLog.findFirst({
      where: { entityId: id, entity: { in: ["CompaniesController", "Company"] } },
      orderBy: { createdAt: "desc" },
      include: { actor: { select: { id: true, name: true } } }
    });
    return { ...company, lastModifiedBy: latestAudit?.actor ?? null };
  }

  async create(dto: CompanyDto, createdById: string | null = null, user?: AccessUser) {
    if (!dto.name?.trim()) throw new BadRequestException("Company name is required");
    const data = this.normalize(dto);
    if (dto.ownerName !== undefined) {
      data.ownerName = String(dto.ownerName ?? "").trim().replace(/\s+/g, " ") || null;
      data.ownerId = null;
    }
    if (user) data.ownerId = user.sub;
    await this.validateParent(undefined, data.parentCompanyId);
    const latest = await this.prisma.company.aggregate({ _max: { accountNumber: true } });
    const accountNumber = (latest._max.accountNumber ?? 0) + 1;
    const company = await this.prisma.company.create({ data: { ...data, accountNumber, createdById }, include: this.include });
    await this.companyActivity.record(this.prisma, {
      companyId: company.id, actorId: user?.sub ?? createdById ?? null, actorLabel: actorLabel(user),
      eventType: "COMPANY", action: "created", sourceType: "COMPANY", sourceId: company.id, sourceLabel: company.name,
      afterValues: { name: company.name, industry: company.industry, lifecycleStage: company.lifecycleStage, customerType: company.customerType, companySize: company.companySize, ownerId: company.ownerId, city: company.city, state: company.state, country: company.country },
      dedupeKey: `company:${company.id}:created`
    });
    return company;
  }

  async update(id: string, dto: CompanyDto, user?: AccessUser) {
    const data = this.normalize(dto);
    const existing = await this.findOne(id, user);
    // Editing an account must never move it to the editor: ownership only
    // changes when the request actually asks for a different owner.
    delete data.ownerId;
    await this.validateParent(id, data.parentCompanyId);
    // PATCH requests from the detail header only contain one editable field.
    // Do not let normalize()'s create-time defaults overwrite omitted values.
    const defaultedFields = ["regions", "customFields", "parentCompanyId", "annualRevenue", "customerSince", "numberOfBlockers", "numberOfBuyingRoleContacts", "numberOfDecisionMakers"] as const;
    if (dto.name === undefined) delete data.name;
    for (const field of defaultedFields) {
      if (dto[field] === undefined) delete data[field];
    }

    if (dto.ownerName !== undefined) {
      (data as Record<string, unknown>).ownerName = String(dto.ownerName ?? "").trim().replace(/\s+/g, " ") || null;
    }
    // An explicit owner change is still honoured; "" clears the owner.
    if (dto.ownerId !== undefined) data.ownerId = dto.ownerId ? String(dto.ownerId) : null;
    const company = await this.prisma.company.update({ where: { id }, data, include: this.include });
    const changedFields = COMPANY_TRACKED_FIELDS
      .filter((field) => diffValue((existing as Record<string, unknown>)[field]) !== diffValue((company as Record<string, unknown>)[field]))
      .map((field) => ({ field, label: field, previous: (existing as Record<string, unknown>)[field], next: (company as Record<string, unknown>)[field] }));
    if (changedFields.length) {
      await this.companyActivity.record(this.prisma, {
        companyId: company.id, actorId: user?.sub ?? null, actorLabel: actorLabel(user),
        eventType: "COMPANY", action: "updated", sourceType: "COMPANY", sourceId: company.id, sourceLabel: company.name,
        beforeValues: Object.fromEntries(changedFields.map((item) => [item.field, item.previous])),
        afterValues: Object.fromEntries(changedFields.map((item) => [item.field, item.next])),
        changedFields, dedupeKey: `company:${company.id}:updated:${company.updatedAt.toISOString()}`
      });
    }
    return company;
  }

  async metrics(id: string, user: AccessUser) {
    await this.findOne(id, user);
    const [contacts, leads, deals, activities, subCompanies] = await Promise.all([
      this.prisma.contact.count({ where: { companyId: id } }),
      this.prisma.lead.count({ where: { companyId: id, status: { notIn: ["WON", "LOST"] } } }),
      this.prisma.deal.count({ where: { companyId: id, stage: { notIn: ["Closed Won", "Closed Lost"] } } }),
      this.prisma.activity.count({ where: { OR: [{ contact: { companyId: id } }, { lead: { companyId: id } }] } }),
      this.prisma.company.count({ where: { parentCompanyId: id, isArchived: false } })
    ]);
    const pipeline = await this.prisma.deal.aggregate({ where: { companyId: id, stage: { notIn: ["Closed Won", "Closed Lost"] } }, _sum: { amount: true } });
    return { contacts, activeLeads: leads, openDeals: deals, pipelineAmount: pipeline._sum.amount ?? 0, recentActivities: activities, subCompanies };
  }

  /**
   * Everything the account Overview dashboard needs.
   * Counts are folded into two grouped queries and one filtered relation count rather
   * than one query per figure, and the whole batch goes through `$transaction`, which
   * runs it on a single pooled connection: the shared Postgres pool is only 15 sessions,
   * and a parallel fan-out here opens one connection per query and starves the rest of
   * the API. Related owners/assignees come back through `select`, never per row, so
   * there is no N+1. Row visibility mirrors each module's own list endpoint, so a count
   * on Overview always agrees with the tab the user lands on after clicking through.
   */
  async overview(id: string, user: AccessUser) {
    // The same rule findOne applies, without its contact/deal includes or audit lookup.
    const access = await this.prisma.company.findUnique({ where: { id }, select: { id: true, ownerId: true, createdById: true } });
    if (!access || !canViewCompany(user, access)) throw new NotFoundException("Company not found");
    const owners = visibleOwnerIds(user);
    const now = new Date();
    const ownedByVisible = { ownerId: { in: owners } };
    const assignedToVisible = { assigneeId: { in: owners } };
    const openStages = { stage: { notIn: CLOSED_DEAL_STAGES } };
    const personName = { select: { id: true, name: true } };
    const amount = (value: unknown) => Number(value ?? 0);
    const fullName = (person?: { firstName: string; lastName: string | null } | null) => person ? `${person.firstName} ${person.lastName ?? ""}`.trim() : null;

    // One connection, one batch: `$transaction` runs these in order on the same session.
    const [
      relationCounts, dealGroups, taskGroups,
      openDealItems, overdueTasks, taskItems, upcomingMeetings,
      contactItems, meetingItems, noteItems, callItems, emailItems
    ] = await this.prisma.$transaction([
      this.prisma.company.findUnique({
        where: { id },
        select: { _count: { select: {
          contacts: { where: ownedByVisible },
          meetings: { where: ownedByVisible },
          notes: { where: { authorId: user.sub } },
          calls: true,
          emails: true
        } } }
      }),
      this.prisma.deal.groupBy({ by: ["stage"], where: { companyId: id, ...ownedByVisible }, orderBy: { stage: "asc" }, _count: { _all: true }, _sum: { amount: true } }),
      this.prisma.task.groupBy({ by: ["status"], where: { companyId: id, ...assignedToVisible }, orderBy: { status: "asc" }, _count: { _all: true } }),
      this.prisma.deal.findMany({ where: { companyId: id, ...ownedByVisible, ...openStages }, orderBy: [{ amount: "desc" }, { createdAt: "desc" }], take: 5, select: { id: true, name: true, stage: true, pipeline: true, amount: true, closeDate: true, owner: personName } }),
      this.prisma.task.findMany({ where: { companyId: id, ...assignedToVisible, status: { not: "COMPLETED" }, dueAt: { lt: now } }, orderBy: { dueAt: "asc" }, take: 5, select: { id: true, title: true, dueAt: true, priority: true, status: true, taskType: true, assignee: personName } }),
      this.prisma.task.findMany({ where: { companyId: id, ...assignedToVisible }, orderBy: [{ status: "asc" }, { dueAt: "asc" }], take: 5, select: { id: true, title: true, dueAt: true, status: true, priority: true, assignee: personName } }),
      this.prisma.meeting.findMany({ where: { companyId: id, ...ownedByVisible, activityAt: { gte: now } }, orderBy: { activityAt: "asc" }, take: 5, select: { id: true, name: true, activityAt: true, type: true, location: true, owner: personName } }),
      this.prisma.contact.findMany({ where: { companyId: id, ...ownedByVisible }, orderBy: { createdAt: "desc" }, take: 5, select: { id: true, firstName: true, lastName: true, title: true, lifecycleStage: true, createdAt: true, owner: personName } }),
      this.prisma.meeting.findMany({ where: { companyId: id, ...ownedByVisible }, orderBy: { activityAt: "desc" }, take: 5, select: { id: true, name: true, activityAt: true, type: true, outcome: true, owner: personName } }),
      this.prisma.note.findMany({ where: { companyId: id, authorId: user.sub }, orderBy: { createdAt: "desc" }, take: 5, select: { id: true, title: true, body: true, createdAt: true, author: personName } }),
      this.prisma.call.findMany({ where: { companyId: id }, orderBy: [{ activityAt: "desc" }, { id: "desc" }], take: 5, select: { id: true, outcome: true, direction: true, activityAt: true, actor: personName, contact: { select: { id: true, firstName: true, lastName: true } } } }),
      this.prisma.email.findMany({ where: { companyId: id }, orderBy: [{ activityAt: "desc" }, { id: "desc" }], take: 5, select: { id: true, subject: true, direction: true, status: true, activityAt: true, actor: personName, contact: { select: { id: true, firstName: true, lastName: true } } } })
    ]);
    const activity = await this.companyActivity.list(id, { limit: "7" }, user);
    const counts = relationCounts?._count ?? { contacts: 0, meetings: 0, notes: 0, calls: 0, emails: 0 };
    // `$transaction` erases groupBy's per-call payload inference, so the rows are named here.
    const stageGroups = dealGroups as unknown as Array<{ stage: string; _count: { _all: number }; _sum: { amount: unknown } }>;
    const statusGroups = taskGroups as unknown as Array<{ status: string; _count: { _all: number } }>;
    const dealTotals = { count: 0, openCount: 0, openValue: 0, wonCount: 0, wonValue: 0, lostCount: 0, lostValue: 0 };
    for (const group of stageGroups) {
      const groupCount = group._count._all;
      const groupValue = amount(group._sum.amount);
      dealTotals.count += groupCount;
      if (group.stage === "Closed Won") { dealTotals.wonCount += groupCount; dealTotals.wonValue += groupValue; }
      else if (group.stage === "Closed Lost") { dealTotals.lostCount += groupCount; dealTotals.lostValue += groupValue; }
      else { dealTotals.openCount += groupCount; dealTotals.openValue += groupValue; }
    }
    const taskCount = statusGroups.reduce((total, group) => total + group._count._all, 0);
    const openTaskCount = statusGroups.filter((group) => group.status !== "COMPLETED").reduce((total, group) => total + group._count._all, 0);

    return {
      metrics: {
        deals: dealTotals.count,
        contacts: counts.contacts,
        openTasks: openTaskCount,
        meetings: counts.meetings
      },
      deals: {
        openCount: dealTotals.openCount,
        openValue: dealTotals.openValue,
        wonCount: dealTotals.wonCount,
        wonValue: dealTotals.wonValue,
        lostCount: dealTotals.lostCount,
        lostValue: dealTotals.lostValue,
        open: openDealItems.map((deal) => ({ ...deal, amount: deal.amount == null ? null : amount(deal.amount) }))
      },
      overdueTasks,
      upcomingMeetings,
      records: {
        contacts: { count: counts.contacts, items: contactItems.map((contact) => ({ id: contact.id, title: fullName(contact) || "Unnamed contact", subtitle: contact.title, owner: contact.owner?.name ?? null, date: contact.createdAt, status: contact.lifecycleStage })) },
        deals: { count: dealTotals.count, items: openDealItems.map((deal) => ({ id: deal.id, title: deal.name, subtitle: deal.amount == null ? null : `${amount(deal.amount)}`, owner: deal.owner?.name ?? null, date: deal.closeDate, status: deal.stage })) },
        tasks: { count: taskCount, items: taskItems.map((task) => ({ id: task.id, title: task.title, subtitle: task.priority ? `${task.priority} priority` : null, owner: task.assignee?.name ?? null, date: task.dueAt, status: task.status })) },
        meetings: { count: counts.meetings, items: meetingItems.map((meeting) => ({ id: meeting.id, title: meeting.name, subtitle: meeting.type, owner: meeting.owner?.name ?? null, date: meeting.activityAt, status: meeting.outcome })) },
        notes: { count: counts.notes, items: noteItems.map((note) => ({ id: note.id, title: note.title || "Note", subtitle: note.body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 90) || null, owner: note.author?.name ?? null, date: note.createdAt, status: null })) },
        calls: { count: counts.calls, items: callItems.map((call) => ({ id: call.id, title: `${call.direction === "OUTBOUND" ? "Outbound" : "Inbound"} call${fullName(call.contact) ? ` with ${fullName(call.contact)}` : ""}`, subtitle: null, owner: call.actor?.name ?? null, date: call.activityAt, status: call.outcome })) },
        emails: { count: counts.emails, items: emailItems.map((email) => ({ id: email.id, title: email.subject, subtitle: fullName(email.contact), owner: email.actor?.name ?? null, date: email.activityAt, status: email.status })) },
        // FileAsset has no company relation in the schema yet, so account files are not tracked.
        files: { count: 0, items: [] as Array<never>, unsupported: true }
      },
      activity: activity.items
    };
  }

  async related(id: string, query: Record<string, string | undefined>, user: AccessUser) {
    await this.findOne(id, user); const page = Math.max(1, Number(query.page) || 1); const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
    const ownerIds = visibleOwnerIds(user);
    const ownerFilter = ownerIds ? { ownerId: { in: ownerIds } } : {};
    const [contacts, leads, deals] = await Promise.all([
      this.prisma.contact.findMany({ where: { companyId: id, ...ownerFilter }, orderBy: { createdAt: "desc" }, skip: (page - 1) * limit, take: limit }),
      this.prisma.lead.findMany({ where: { companyId: id, ...ownerFilter }, include: { owner: true, stage: true }, orderBy: { createdAt: "desc" }, skip: (page - 1) * limit, take: limit }),
      this.prisma.deal.findMany({ where: { companyId: id, ...ownerFilter }, include: { owner: true, contact: true }, orderBy: { createdAt: "desc" }, skip: (page - 1) * limit, take: limit })
    ]);
    return { contacts, leads, deals, page, limit };
  }

  async addContact(companyId: string, body: Record<string, unknown>, ownerId: string | null, user?: AccessUser) {
    const company = await this.findOne(companyId, user);
    if (typeof body.firstName !== "string" || !body.firstName.trim()) throw new BadRequestException("First name is required");
    const email = typeof body.email === "string" ? body.email.trim() || null : null;
    if (email && await this.prisma.contact.findFirst({ where: { companyId, email: { equals: email, mode: "insensitive" } }, select: { id: true } })) throw new ConflictException("A contact with this email already exists for this company");
    const contact = await this.prisma.contact.create({ data: { firstName: body.firstName.trim(), lastName: typeof body.lastName === "string" ? body.lastName.trim() || null : null, email, phone: typeof body.phone === "string" ? body.phone.trim() || null : null, title: typeof body.title === "string" ? body.title.trim() || null : null, department: typeof body.department === "string" ? body.department.trim() || null : null, roleInPurchase: typeof body.roleInPurchase === "string" ? body.roleInPurchase.trim() || null : null, ownerId, lifecycleStage: typeof body.lifecycleStage === "string" ? body.lifecycleStage || null : null, leadStatus: typeof body.leadStatus === "string" ? body.leadStatus || null : null, lastContactedAt: body.lastContactedAt ? new Date(String(body.lastContactedAt)) : null, nextFollowUpAt: body.nextFollowUpAt ? new Date(String(body.nextFollowUpAt)) : null, contactSource: typeof body.contactSource === "string" ? body.contactSource || null : null, companyId } });
    await this.companyActivity.record(this.prisma, {
      companyId: company.id, actorId: user?.sub ?? null, actorLabel: actorLabel(user),
      eventType: "CONTACT", action: "created", sourceType: "CONTACT", sourceId: contact.id,
      sourceLabel: `${contact.firstName} ${contact.lastName ?? ""}`.trim(),
      afterValues: { firstName: contact.firstName, lastName: contact.lastName, email: contact.email, title: contact.title },
      dedupeKey: `contact:${contact.id}:created`
    });
    return contact;
  }

  async listContacts(companyId: string, user: AccessUser) {
    await this.findOne(companyId, user);
    const ownerIds = visibleOwnerIds(user);
    return this.prisma.contact.findMany({ where: { companyId, ...(ownerIds ? { ownerId: { in: ownerIds } } : {}) }, orderBy: { createdAt: "desc" } });
  }

  async linkContact(companyId: string, contactId: string, user: AccessUser) {
    const company = await this.findOne(companyId, user);
    const ownerIds = visibleOwnerIds(user);
    const contact = await this.prisma.contact.findFirst({ where: { id: contactId, ...(ownerIds ? { ownerId: { in: ownerIds } } : {}) }, select: { id: true, companyId: true, email: true, firstName: true, lastName: true } });
    if (!contact) throw new NotFoundException("Contact not found");
    if (contact.companyId && contact.companyId !== companyId) throw new ConflictException("This contact is already assigned to another company");
    if (contact.email && await this.prisma.contact.findFirst({ where: { companyId, email: { equals: contact.email, mode: "insensitive" }, id: { not: contactId } }, select: { id: true } })) throw new ConflictException("A contact with this email already exists for this company");
    const updated = await this.prisma.contact.update({ where: { id: contactId }, data: { companyId } });
    await this.companyActivity.record(this.prisma, {
      companyId: company.id, actorId: user.sub, actorLabel: actorLabel(user),
      eventType: "CONTACT", action: "associated", sourceType: "CONTACT", sourceId: contactId,
      sourceLabel: `${contact.firstName} ${contact.lastName ?? ""}`.trim(),
      dedupeKey: `contact:${contactId}:associated:${companyId}:${Date.now()}`
    });
    return updated;
  }

  async unlinkContact(companyId: string, contactId: string, user: AccessUser) {
    const company = await this.findOne(companyId, user);
    const ownerIds = visibleOwnerIds(user);
    const contact = await this.prisma.contact.findFirst({ where: { id: contactId, companyId, ...(ownerIds ? { ownerId: { in: ownerIds } } : {}) }, select: { id: true, firstName: true, lastName: true } });
    if (!contact) throw new NotFoundException("Contact is not associated with this company");
    const updated = await this.prisma.contact.update({ where: { id: contactId }, data: { companyId: null } });
    await this.companyActivity.record(this.prisma, {
      companyId: company.id, actorId: user.sub, actorLabel: actorLabel(user),
      eventType: "CONTACT", action: "disassociated", sourceType: "CONTACT", sourceId: contactId,
      sourceLabel: `${contact.firstName} ${contact.lastName ?? ""}`.trim(),
      dedupeKey: `contact:${contactId}:disassociated:${companyId}:${Date.now()}`
    });
    return updated;
  }

  async archive(id: string, user: AccessUser) {
    const existing = await this.findOne(id, user);
    const company = await this.prisma.company.update({ where: { id }, data: { isArchived: true }, include: this.include });
    await this.companyActivity.record(this.prisma, { companyId: id, actorId: user.sub, actorLabel: actorLabel(user), eventType: "COMPANY", action: "archived", sourceType: "COMPANY", sourceId: id, sourceLabel: existing.name, dedupeKey: `company:${id}:archived:${Date.now()}` });
    return company;
  }
  async restore(id: string, user: AccessUser) {
    const existing = await this.findOne(id, user);
    const company = await this.prisma.company.update({ where: { id }, data: { isArchived: false }, include: this.include });
    await this.companyActivity.record(this.prisma, { companyId: id, actorId: user.sub, actorLabel: actorLabel(user), eventType: "COMPANY", action: "restored", sourceType: "COMPANY", sourceId: id, sourceLabel: existing.name, dedupeKey: `company:${id}:restored:${Date.now()}` });
    return company;
  }

  async permanentlyDelete(id: string, reassignChildrenTo: string | undefined, user: AccessUser) {
    await this.findOne(id, user);
    if (reassignChildrenTo) await this.findOne(reassignChildrenTo, user);
    return this.prisma.$transaction(async (tx: any) => {
      const duplicate = await tx.company.findUnique({ where: { id }, select: { id: true, subCompanies: { select: { id: true } }, contacts: { select: { id: true } }, deals: { select: { id: true } }, leads: { select: { id: true } }, meetings: { select: { id: true } }, dealers: { select: { id: true } } } });
      if (!duplicate) throw new NotFoundException("Company not found");
      if (duplicate.contacts.length || duplicate.deals.length || duplicate.leads.length || duplicate.meetings.length || duplicate.dealers.length) throw new BadRequestException("Company has linked records and cannot be permanently deleted");
      const children = duplicate.subCompanies.map((child: { id: string }) => child.id);
      if (children.length && !reassignChildrenTo) throw new BadRequestException("Company has sub-companies; provide a destination company");
      if (reassignChildrenTo) {
        if (reassignChildrenTo === id) throw new BadRequestException("Children cannot be reassigned to the company being deleted");
        const destination = await tx.company.findUnique({ where: { id: reassignChildrenTo }, select: { id: true, parentCompanyId: true, isArchived: true } });
        if (!destination || destination.isArchived || destination.parentCompanyId) throw new BadRequestException("Children can only be reassigned to an active main company");
        await tx.company.updateMany({ where: { parentCompanyId: id }, data: { parentCompanyId: reassignChildrenTo } });
      }
      await tx.company.delete({ where: { id } });
      return { deletedCompanyId: id, reassignedChildIds: children, reassignChildrenTo: reassignChildrenTo ?? null };
    });
  }

  async addSubCompany(id: string, subCompanyId: string, user: AccessUser) {
    const parent = await this.findOne(id, user);
    const child = await this.findOne(subCompanyId, user);
    await this.validateParent(subCompanyId, id);
    if (id === subCompanyId) throw new BadRequestException("A company cannot be its own sub-company");
    const sub = await this.prisma.company.findUnique({ where: { id: subCompanyId }, select: { isArchived: true, parentCompanyId: true, _count: { select: { subCompanies: true } } } });
    if (!sub || sub.isArchived) throw new BadRequestException("Archived or missing companies cannot be linked");
    if (sub.parentCompanyId) throw new BadRequestException("Company is already linked to a parent");
    // The hierarchy is two levels deep: a company that already owns sub-units
    // cannot itself become one.
    if (sub._count.subCompanies) throw new BadRequestException("This company has its own sub-units and cannot become a sub-unit");
    const result = await this.prisma.company.update({ where: { id: subCompanyId }, data: { parentCompanyId: id }, include: this.include });
    await Promise.all([
      this.companyActivity.record(this.prisma, { companyId: id, actorId: user.sub, actorLabel: actorLabel(user), eventType: "COMPANY", action: "linked sub-company", sourceType: "COMPANY", sourceId: subCompanyId, sourceLabel: child.name, dedupeKey: `company:${id}:linked-sub:${subCompanyId}:${Date.now()}` }),
      this.companyActivity.record(this.prisma, { companyId: subCompanyId, actorId: user.sub, actorLabel: actorLabel(user), eventType: "COMPANY", action: "linked to parent company", sourceType: "COMPANY", sourceId: id, sourceLabel: parent.name, dedupeKey: `company:${subCompanyId}:linked-parent:${id}:${Date.now()}` })
    ]);
    return result;
  }

  async unlinkSubCompany(id: string, subCompanyId: string, user: AccessUser) {
    const parent = await this.findOne(id, user);
    const child = await this.findOne(subCompanyId, user);
    if (!parent.subCompanies.some((company: { id: string }) => company.id === subCompanyId)) throw new BadRequestException("Company is not a direct sub-company");
    const result = await this.prisma.company.update({ where: { id: subCompanyId }, data: { parentCompanyId: null }, include: this.include });
    await Promise.all([
      this.companyActivity.record(this.prisma, { companyId: id, actorId: user.sub, actorLabel: actorLabel(user), eventType: "COMPANY", action: "unlinked sub-company", sourceType: "COMPANY", sourceId: subCompanyId, sourceLabel: child.name, dedupeKey: `company:${id}:unlinked-sub:${subCompanyId}:${Date.now()}` }),
      this.companyActivity.record(this.prisma, { companyId: subCompanyId, actorId: user.sub, actorLabel: actorLabel(user), eventType: "COMPANY", action: "unlinked from parent company", sourceType: "COMPANY", sourceId: id, sourceLabel: parent.name, dedupeKey: `company:${subCompanyId}:unlinked-parent:${id}:${Date.now()}` })
    ]);
    return result;
  }
}
