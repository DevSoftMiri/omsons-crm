import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CompanyDto } from "./companies.dto";
import { AccessUser, canAccessOwner, isAdmin, visibleOwnerIds } from "../common/access-scope";
import { CompanyActivityService } from "../company-activity/company-activity.service";

export const COMPANY_LIFECYCLE_STAGES = ["Subscriber", "Lead", "Marketing Qualified Lead", "Sales Qualified Lead", "Opportunity", "Customer", "Evangelist", "Other"] as const;

const COMPANY_TRACKED_FIELDS = [
  "name", "industry", "domainName", "website", "phone", "city", "state", "postalCode", "country",
  "numberOfEmployees", "timeZone", "description", "linkedinCompanyPage", "accountSource", "gstNumber",
  "billingStreet", "billingCity", "billingState", "billingPostalCode", "billingCountry",
  "shippingStreet", "shippingCity", "shippingState", "shippingPostalCode", "shippingCountry", "shippingSameAsBilling",
  "parentCompanyId", "ownerId", "ownerName", "lifecycleStage", "regions", "customerType", "marketType", "companySize",
  "annualRevenue", "customerSince", "targetAccount", "idealCustomerProfileTier",
  "numberOfBlockers", "numberOfBuyingRoleContacts", "numberOfDecisionMakers", "customFields"
] as const;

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
    return { ...scalarFields, ...(dto.name !== undefined ? { name: dto.name.trim() } : {}), regions, customFields: normalizedCustomFields as Prisma.InputJsonObject, parentCompanyId: dto.parentCompanyId || null, annualRevenue: dto.annualRevenue == null ? null : Number(dto.annualRevenue), customerSince: dto.customerSince ? new Date(dto.customerSince) : null, numberOfBlockers: Number(dto.numberOfBlockers ?? 0), numberOfBuyingRoleContacts: Number(dto.numberOfBuyingRoleContacts ?? 0), numberOfDecisionMakers: Number(dto.numberOfDecisionMakers ?? 0) };
  }

  private async validateParent(id: string | undefined, parentCompanyId: string | null) {
    if (!parentCompanyId) return;
    if (id === parentCompanyId) throw new BadRequestException("A company cannot be its own parent");
    const parent = await this.prisma.company.findUnique({ where: { id: parentCompanyId }, select: { parentCompanyId: true } });
    if (!parent) throw new NotFoundException("Parent company not found");
    if (parent.parentCompanyId) throw new BadRequestException("Sub-companies cannot have their own sub-companies");
  }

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
    const ownership = query.scope === "mine" ? { ownerId: user.sub } : { OR: [{ ownerId: { in: ownerIds } }, { createdById: { in: ownerIds } }] };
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
      select: {
        id: true, accountNumber: true, name: true, industry: true, website: true, phone: true,
        city: true, state: true, country: true, regions: true,
        customerType: true, companySize: true, annualRevenue: true, customerSince: true,
        parentCompanyId: true, ownerId: true, ownerName: true, createdById: true, lifecycleStage: true, marketType: true, isArchived: true,
        accountSource: true, gstNumber: true, billingStreet: true, billingCity: true, billingState: true,
        billingPostalCode: true, billingCountry: true, shippingStreet: true, shippingCity: true,
        shippingState: true, shippingPostalCode: true, shippingCountry: true, shippingSameAsBilling: true,
        createdAt: true, updatedAt: true,
        owner: { select: { id: true, name: true } }, createdBy: { select: { id: true, name: true } }
        , contacts: { select: { leadStatus: true } }
      },
      orderBy: [{ [sortBy]: sortOrder }, { id: "desc" }], skip: (page - 1) * limit, take: limit
    }), this.prisma.company.count({ where })]);
    return { data, page, limit, total, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string, user?: AccessUser) {
    const company = await this.prisma.company.findUnique({ where: { id }, include: this.include });
    if (!company || (user && !canAccessOwner(user, company.ownerId) && company.createdById !== user.sub)) throw new NotFoundException("Company not found");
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
    if (user) data.ownerId = user.sub;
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
      if (user) data.ownerId = user.sub;
    }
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
    const sub = await this.prisma.company.findUnique({ where: { id: subCompanyId }, select: { isArchived: true, parentCompanyId: true } });
    if (!sub || sub.isArchived) throw new BadRequestException("Archived or missing companies cannot be linked");
    if (sub.parentCompanyId) throw new BadRequestException("Company is already linked to a parent");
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
