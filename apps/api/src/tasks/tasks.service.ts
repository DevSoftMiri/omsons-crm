import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AccessUser, canAccessOwner, visibleOwnerIds } from "../common/access-scope";
import { CompanyActivityService } from "../company-activity/company-activity.service";

const parseActivityDate = (value: unknown) => {
  const raw = String(value);
  return new Date(/(?:Z|[+-]\d{2}:?\d{2})$/.test(raw) ? raw : `${raw}+05:30`);
};

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService, private readonly companyActivity: CompanyActivityService) {}

  private readonly include = {
    assignee: { select: { id: true, name: true } },
    createdBy: { select: { id: true, name: true, designation: true } },
    company: { select: { id: true, name: true } },
    contact: { select: { id: true, firstName: true, lastName: true } },
  };

  async list(companyId?: string, contactId?: string, user?: AccessUser) {
    return this.prisma.task.findMany({
      where: { companyId: companyId || undefined, contactId: contactId || undefined, ...(user && visibleOwnerIds(user) ? { assigneeId: { in: visibleOwnerIds(user) } } : {}) },
      include: this.include,
      orderBy: [{ status: "asc" }, { dueAt: "asc" }, { createdAt: "desc" }],
    });
  }

  async reminders(user: AccessUser) {
    return this.prisma.task.findMany({
      where: { assigneeId: { in: visibleOwnerIds(user) }, doneAt: null, reminderAt: { lte: new Date() } },
      select: { id: true, title: true, dueAt: true, reminderAt: true, company: { select: { id: true, name: true } } },
      orderBy: { reminderAt: "desc" },
      take: 25,
    });
  }

  async create(body: Record<string, unknown>, user: AccessUser) {
    const data = await this.data({ ...body, assigneeId: body.assigneeId || user.sub }, false, user);
    // The creator is taken from the session, never from the request body, so it
    // cannot be spoofed and stays stable when the task is reassigned later.
    const task = await this.prisma.task.create({ data: { ...data, createdById: user.sub } as any, include: this.include });
    if (task.companyId) await this.companyActivity.record(this.prisma, { companyId: task.companyId, actorId: user.sub, actorLabel: user.email ?? user.sub, eventType: "TASK", action: "created", sourceType: "TASK", sourceId: task.id, sourceLabel: task.title, afterValues: { title: task.title, status: task.status, priority: task.priority, dueAt: task.dueAt, reminderAt: task.reminderAt, assigneeId: task.assigneeId, contactId: task.contactId }, dedupeKey: `task:${task.id}:created` });
    if (task.contactId) await this.prisma.activity.create({ data: { type: "TASK", subject: `Task created: ${task.title}`, body: task.notes || null, contactId: task.contactId } });
    return task;
  }

  async update(id: string, body: Record<string, unknown>, user: AccessUser) {
    const existing = await this.prisma.task.findUnique({ where: { id }, select: { id: true, title: true, status: true, priority: true, dueAt: true, reminderAt: true, assigneeId: true, contactId: true, companyId: true } });
    if (!existing || !canAccessOwner(user, existing.assigneeId)) throw new NotFoundException("Task not found");
    const data = await this.data(body, true, user);
    const task = await this.prisma.task.update({ where: { id }, data: data as any, include: this.include });
    if (task.companyId) {
      const fields = ["title", "status", "priority", "dueAt", "reminderAt", "assigneeId", "contactId", "companyId"] as const;
      const changedFields = fields.filter((field) => String(existing[field] ?? "") !== String(task[field] ?? "")).map((field) => ({ field, label: field, previous: existing[field], next: task[field] }));
      if (changedFields.length) await this.companyActivity.record(this.prisma, { companyId: task.companyId, actorId: user.sub, actorLabel: user.email ?? user.sub, eventType: "TASK", action: "updated", sourceType: "TASK", sourceId: task.id, sourceLabel: task.title, beforeValues: Object.fromEntries(changedFields.map((item) => [item.field, item.previous])), afterValues: Object.fromEntries(changedFields.map((item) => [item.field, item.next])), changedFields, dedupeKey: `task:${task.id}:updated:${task.updatedAt.toISOString()}` });
    }
    if (task.contactId) await this.prisma.activity.create({ data: { type: "TASK", subject: `Task updated: ${task.title}`, body: task.notes || null, contactId: task.contactId } });
    return task;
  }

  async remove(id: string, user: AccessUser) {
    const existing = await this.prisma.task.findUnique({ where: { id }, select: { assigneeId: true, companyId: true, title: true } });
    if (!existing || !canAccessOwner(user, existing.assigneeId)) throw new NotFoundException("Task not found");
    const result = await this.prisma.task.delete({ where: { id } });
    if (existing.companyId) await this.companyActivity.record(this.prisma, { companyId: existing.companyId, actorId: user.sub, actorLabel: user.email ?? user.sub, eventType: "TASK", action: "deleted", sourceType: "TASK", sourceId: id, sourceLabel: existing.title, beforeValues: { title: existing.title }, dedupeKey: `task:${id}:deleted:${Date.now()}` });
    return result;
  }

  private async data(body: Record<string, unknown>, partial = false, user?: AccessUser) {
    if (!partial && (typeof body.title !== "string" || !body.title.trim())) {
      throw new BadRequestException("Task title is required");
    }
    const data: Record<string, unknown> = {};
    if (body.title !== undefined) data.title = String(body.title).trim();
    if (body.companyId !== undefined) {
      if (typeof body.companyId !== "string" || !body.companyId.trim()) throw new BadRequestException("Company is required");
      const company = await this.prisma.company.findFirst({ where: { id: body.companyId.trim(), isArchived: false }, select: { id: true } });
      if (!company) throw new BadRequestException("Selected company was not found or is archived");
      data.companyId = company.id;
    }
    if (body.contactId !== undefined) {
      if (!body.contactId) data.contactId = null;
      else {
        const contact = await this.prisma.contact.findUnique({ where: { id: String(body.contactId) }, select: { id: true } });
        if (!contact) throw new BadRequestException("Selected contact was not found");
        data.contactId = contact.id;
      }
    }
    if (!partial && !data.companyId) throw new BadRequestException("Company is required");
    const validStatuses = ["TODO", "IN_PROGRESS", "WAITING", "COMPLETED"] as const;
    if (body.status !== undefined) {
      if (!validStatuses.includes(String(body.status) as (typeof validStatuses)[number])) throw new BadRequestException("Invalid task status");
      data.status = String(body.status);
      data.doneAt = body.status === "COMPLETED" ? new Date() : null;
    }
    for (const key of ["taskType", "queue", "notes"] as const) if (body[key] !== undefined) data[key] = body[key] || null;
    if (body.assigneeId !== undefined) {
      if (!body.assigneeId) data.assigneeId = null;
      else {
        const assignee = await this.prisma.user.findUnique({ where: { id: String(body.assigneeId) }, select: { id: true } });
        if (!assignee) throw new BadRequestException("Selected assignee was not found");
        if (user && assignee.id !== user.sub && !user.scopeIds?.includes(assignee.id)) throw new BadRequestException("You can assign tasks only to yourself or someone below you");
        data.assigneeId = assignee.id;
      }
    }
    if (body.priority !== undefined) data.priority = body.priority === null || body.priority === "" || body.priority === "NONE" ? null : body.priority;
    if (body.dueAt !== undefined) {
      data.dueAt = body.dueAt ? parseActivityDate(body.dueAt) : null;
      if (data.dueAt instanceof Date && Number.isNaN(data.dueAt.getTime())) throw new BadRequestException("Due date is invalid");
      if (data.dueAt instanceof Date && data.dueAt.getTime() <= Date.now()) throw new BadRequestException("Due date must be in the future");
    }
    if (body.reminderAt !== undefined) {
      if (!body.reminderAt) data.reminderAt = null;
      else if (/^\d+$/.test(String(body.reminderAt)) && data.dueAt instanceof Date) data.reminderAt = new Date(data.dueAt.getTime() - Number(body.reminderAt) * 60_000);
      else data.reminderAt = parseActivityDate(body.reminderAt);
      const reminder = data.reminderAt;
      const due = (data.dueAt as Date | undefined) ?? undefined;
      if (reminder instanceof Date) {
        if (Number.isNaN(reminder.getTime())) throw new BadRequestException("Reminder date is invalid");
        if (reminder.getTime() <= Date.now()) throw new BadRequestException("A reminder cannot be scheduled in the past");
        if (due && reminder.getTime() > due.getTime()) throw new BadRequestException("A reminder must be at or before the task due time");
      }
    }
    if (data.status === "COMPLETED" || data.doneAt) data.reminderAt = null;
    if (body.doneAt !== undefined && body.status === undefined) {
      data.doneAt = body.doneAt ? new Date(String(body.doneAt)) : null;
      data.status = body.doneAt ? "COMPLETED" : "TODO";
    }
    return data;
  }
}
