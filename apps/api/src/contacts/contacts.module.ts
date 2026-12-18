import { BadRequestException, Header, Body, ConflictException, Controller, Delete, Get, Module, NotFoundException, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { JwtModule } from "@nestjs/jwt";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { PrismaModule } from "../prisma/prisma.module";
import { PrismaService } from "../prisma/prisma.service";
import { AccessUser, canAccessOwner, isAdmin, visibleOwnerIds } from "../common/access-scope";
import { CompanyActivityModule } from "../company-activity/company-activity.module";
import { CompanyActivityService } from "../company-activity/company-activity.service";

@Controller("contacts")
export class ContactsController {
  constructor(private readonly prisma: PrismaService, private readonly companyActivity: CompanyActivityService) {}

  @Get()
  @Header("Cache-Control", "private, no-store")
  async list(@Query("search") search = "", @Query("companyId") companyId = "", @Query("page") pageQuery = "1", @Query("limit") limitQuery = "25", @CurrentUser() user: AccessUser, @Query("scope") scope = "all") {
    if (scope !== "all" && scope !== "mine") throw new BadRequestException("Invalid contact scope");
    const value = search.trim();
    const page = Math.max(1, Number.parseInt(pageQuery, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(limitQuery, 10) || 25));
    const ownerIds = visibleOwnerIds(user);
    const where: Prisma.ContactWhereInput = {
      ...(companyId ? { companyId } : {}), ...(scope === "mine" ? { ownerId: user.sub } : { ownerId: { in: ownerIds } }),
        ...(value
        ? {
            OR: [
              { firstName: { contains: value, mode: "insensitive" } },
              { lastName: { contains: value, mode: "insensitive" } },
              { email: { contains: value, mode: "insensitive" } },
            ],
          }
        : {}),
      };
    const [data, total] = await Promise.all([
      this.prisma.contact.findMany({
      where,
      select: {
        id: true,
        ownerId: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        leadStatus: true,
        contactSource: true,
        lifecycleStage: true,
        createdAt: true,
        title: true,
        department: true,
        roleInPurchase: true,
        owner: { select: { id: true, name: true } },
        company: { select: { id: true, name: true } },
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * limit,
      take: limit,
      }),
      this.prisma.contact.count({ where }),
    ]);
    return { data, page, limit, total, totalPages: Math.ceil(total / limit) };
  }

  @Get(":id")
  async findOne(@Param("id") id: string, @CurrentUser() user: AccessUser) {
    const contact = await this.prisma.contact.findUnique({
      where: { id },
      select: {
        id: true, firstName: true, lastName: true, email: true, phone: true,
        title: true, department: true, roleInPurchase: true, lifecycleStage: true, salutation: true, mobile: true, reportsTo: true, authorityLevel: true, description: true, sameAsCompanyAddress: true, mailingCountry: true, mailingStreet: true, mailingAddress2: true, mailingCity: true, mailingState: true, mailingPostalCode: true,
        leadStatus: true, contactSource: true, lastContactedAt: true, nextFollowUpAt: true,
        createdAt: true, updatedAt: true,
        owner: { select: { id: true, name: true } },
        company: {
          select: {
            id: true, name: true, industry: true, phone: true, city: true, state: true,
            country: true, owner: { select: { id: true, name: true } },
          },
        },
        deals: {
          orderBy: { updatedAt: "desc" }, take: 20,
          select: { id: true, name: true, stage: true, amount: true, closeDate: true, pipeline: true },
        },
        activities: {
          orderBy: { createdAt: "desc" }, take: 50,
          select: { id: true, type: true, subject: true, body: true, createdAt: true, user: { select: { id: true, name: true } } },
        },
      },
    });
    if (!contact || !canAccessOwner(user, contact.owner?.id)) throw new NotFoundException("Contact not found");
    const safeQuery = async <T>(query: Promise<T>, fallback: T) => query.catch(() => fallback);
    const [notes, meetings, tasks] = await Promise.all([
      safeQuery(this.prisma.note.findMany({ where: { contactId: id }, orderBy: { createdAt: "desc" }, take: 50, select: { id: true, title: true, body: true, createdAt: true, updatedAt: true, author: { select: { id: true, name: true } } } }), []),
      safeQuery(this.prisma.meeting.findMany({ where: { contactId: id }, orderBy: { activityAt: "desc" }, take: 50, select: { id: true, name: true, activityAt: true, type: true, outcome: true, location: true, createdAt: true, owner: { select: { id: true, name: true } } } }), []),
      safeQuery(this.prisma.task.findMany({ where: { contactId: id }, orderBy: { createdAt: "desc" }, take: 50, select: { id: true, title: true, dueAt: true, status: true, priority: true, doneAt: true, createdAt: true, updatedAt: true, assignee: { select: { id: true, name: true } } } }), []),
    ]);
    return { ...contact, notes, meetings, tasks };
  }

  @Post(":id/activities")
  @UseGuards(JwtAuthGuard)
  async createActivity(@Param("id") id: string, @Body() body: Record<string, unknown>, @CurrentUser() user: AccessUser) {
    const contact = await this.prisma.contact.findUnique({ where: { id }, select: { id: true, ownerId: true, companyId: true, firstName: true, lastName: true } });
    if (!contact || !canAccessOwner(user, contact.ownerId)) throw new NotFoundException("Contact not found");
    const type = String(body.type ?? "").toUpperCase();
    if (!["NOTE", "CALL", "EMAIL"].includes(type)) throw new ConflictException("Activity type must be NOTE, CALL, or EMAIL");
    const subject = String(body.subject ?? "").trim();
    if (!subject) throw new ConflictException("Activity subject is required");
    const activityBody = String(body.body ?? "").trim() || null;
    const activity = await this.prisma.activity.create({
      data: { type: type as "NOTE" | "CALL" | "EMAIL", subject, body: activityBody, contactId: id, userId: user.sub },
      include: { user: { select: { id: true, name: true } } },
    });
    if (contact.companyId) await this.companyActivity.record(this.prisma, {
      companyId: contact.companyId, actorId: user.sub, actorLabel: user.email ?? user.sub,
      eventType: type, action: "created", sourceType: type, sourceId: activity.id, sourceLabel: subject,
      afterValues: { subject, body: activityBody, contact: `${contact.firstName} ${contact.lastName ?? ""}`.trim() },
      dedupeKey: `activity:${activity.id}:created`,
    });
    return activity;
  }

  @Delete(":id")
  async remove(@Param("id") id: string, @CurrentUser() user: AccessUser) {
    const contact = await this.prisma.contact.findUnique({ where: { id }, select: { ownerId: true, companyId: true, firstName: true, lastName: true } });
    if (!contact || !canAccessOwner(user, contact.ownerId)) throw new NotFoundException("Contact not found");
    const result = await this.prisma.contact.delete({ where: { id } });
    if (contact.companyId) await this.companyActivity.record(this.prisma, {
      companyId: contact.companyId, actorId: user.sub, actorLabel: user.email ?? user.sub,
      eventType: "CONTACT", action: "deleted", sourceType: "CONTACT", sourceId: id,
      sourceLabel: `${contact.firstName} ${contact.lastName ?? ""}`.trim(),
      dedupeKey: `contact:${id}:deleted:${Date.now()}`,
    });
    return result;
  }

  @Patch(":id")
  async update(@Param("id") id: string, @Body() body: Record<string, unknown>, @CurrentUser() user: AccessUser) {
    const existing = await this.prisma.contact.findUnique({ where: { id }, select: { ownerId: true, companyId: true, firstName: true, lastName: true, email: true, phone: true, title: true, lifecycleStage: true, leadStatus: true } });
    if (!existing || !canAccessOwner(user, existing.ownerId)) throw new NotFoundException("Contact not found");
    if (body.firstName !== undefined && !String(body.firstName ?? "").trim())
      return { statusCode: 400, message: "First name is required" };
    const data: Record<string, unknown> = {};
    const stringFields = ["firstName", "lastName", "email", "phone", "title", "department", "roleInPurchase", "salutation", "mobile", "reportsTo", "authorityLevel", "description", "mailingCountry", "mailingStreet", "mailingAddress2", "mailingCity", "mailingState", "mailingPostalCode", "lifecycleStage", "leadStatus"];
    for (const field of stringFields) if (body[field] !== undefined) data[field] = String(body[field] ?? "").trim() || null;
    if (body.sameAsCompanyAddress !== undefined) data.sameAsCompanyAddress = body.sameAsCompanyAddress === true || body.sameAsCompanyAddress === "true";
    if (body.companyId !== undefined) data.companyId = typeof body.companyId === "string" && body.companyId ? body.companyId : null;
    if (!Object.keys(data).length) return this.prisma.contact.findUniqueOrThrow({ where: { id }, include: { company: { select: { id: true, name: true } }, owner: { select: { id: true, name: true } } } });
    const contact = await this.prisma.contact.update({
      where: { id },
      data: data as any,
      include: {
        company: { select: { id: true, name: true } },
        owner: { select: { id: true, name: true } },
      },
    });
    const contactLabel = `${contact.firstName} ${contact.lastName ?? ""}`.trim();
    if (data.companyId !== undefined && contact.companyId !== existing.companyId) {
      if (existing.companyId) await this.companyActivity.record(this.prisma, { companyId: existing.companyId, actorId: user.sub, actorLabel: user.email ?? user.sub, eventType: "CONTACT", action: "disassociated", sourceType: "CONTACT", sourceId: id, sourceLabel: contactLabel, dedupeKey: `contact:${id}:disassociated:${existing.companyId}:${Date.now()}` });
      if (contact.companyId) await this.companyActivity.record(this.prisma, { companyId: contact.companyId, actorId: user.sub, actorLabel: user.email ?? user.sub, eventType: "CONTACT", action: "associated", sourceType: "CONTACT", sourceId: id, sourceLabel: contactLabel, dedupeKey: `contact:${id}:associated:${contact.companyId}:${Date.now()}` });
    } else if (contact.companyId) {
      const fields = ["firstName", "lastName", "email", "phone", "title", "lifecycleStage", "leadStatus"] as const;
      const changedFields = fields.filter((field) => String((existing as Record<string, unknown>)[field] ?? "") !== String((contact as Record<string, unknown>)[field] ?? "")).map((field) => ({ field, label: field, previous: (existing as Record<string, unknown>)[field], next: (contact as Record<string, unknown>)[field] }));
      if (changedFields.length) await this.companyActivity.record(this.prisma, { companyId: contact.companyId, actorId: user.sub, actorLabel: user.email ?? user.sub, eventType: "CONTACT", action: "updated", sourceType: "CONTACT", sourceId: id, sourceLabel: contactLabel, beforeValues: Object.fromEntries(changedFields.map((item) => [item.field, item.previous])), afterValues: Object.fromEntries(changedFields.map((item) => [item.field, item.next])), changedFields, dedupeKey: `contact:${id}:updated:${contact.updatedAt.toISOString()}` });
    }
    return contact;
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() body: Record<string, unknown>, @CurrentUser() user: AccessUser) {
    const firstName = String(body.firstName ?? "").trim();
    if (!firstName)
      return { statusCode: 400, message: "First name is required" };
    const companyId = typeof body.companyId === "string" && body.companyId ? body.companyId : null;
    if (companyId && typeof body.email === "string" && body.email.trim()) {
      const duplicate = await this.prisma.contact.findFirst({ where: { companyId, email: { equals: body.email.trim(), mode: "insensitive" } }, select: { id: true } });
      if (duplicate) throw new ConflictException("A contact with this email already exists for this company");
    }
    const contact = await this.prisma.contact.create({
      data: {
        firstName,
        lastName: String(body.lastName ?? "").trim() || null,
        email: String(body.email ?? "").trim() || null,
        phone: String(body.phone ?? "").trim() || null,
        title: String(body.title ?? "").trim() || null,
        department: String(body.department ?? "").trim() || null,
        roleInPurchase: String(body.roleInPurchase ?? "").trim() || null,
        salutation: String(body.salutation ?? "").trim() || null,
        mobile: String(body.mobile ?? "").trim() || null,
        reportsTo: String(body.reportsTo ?? "").trim() || null,
        authorityLevel: String(body.authorityLevel ?? "").trim() || null,
        description: String(body.description ?? "").trim() || null,
        sameAsCompanyAddress: Boolean(body.sameAsCompanyAddress),
        mailingCountry: String(body.mailingCountry ?? "").trim() || null,
        mailingStreet: String(body.mailingStreet ?? "").trim() || null,
        mailingAddress2: String(body.mailingAddress2 ?? "").trim() || null,
        mailingCity: String(body.mailingCity ?? "").trim() || null,
        mailingState: String(body.mailingState ?? "").trim() || null,
        mailingPostalCode: String(body.mailingPostalCode ?? "").trim() || null,
        lifecycleStage: String(body.lifecycleStage ?? "").trim() || null,
        leadStatus: String(body.leadStatus ?? "").trim() || null,
        contactSource: String(body.contactSource ?? "").trim() || null,
        ownerId: user.sub,
        companyId,
      },
    });
    if (companyId) await this.companyActivity.record(this.prisma, {
      companyId, actorId: user.sub, actorLabel: user.email ?? user.sub,
      eventType: "CONTACT", action: "created", sourceType: "CONTACT", sourceId: contact.id,
      sourceLabel: `${contact.firstName} ${contact.lastName ?? ""}`.trim(),
      afterValues: { firstName: contact.firstName, lastName: contact.lastName, email: contact.email, title: contact.title },
      dedupeKey: `contact:${contact.id}:created`,
    });
    return contact;
  }
}

@Module({ imports: [PrismaModule, JwtModule.register({}), CompanyActivityModule], controllers: [ContactsController], providers: [JwtAuthGuard] })
export class ContactsModule {}
