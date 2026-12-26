import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AccessUser, isAdmin, visibleOwnerIds } from "../common/access-scope";
import { CompanyActivityService } from "../company-activity/company-activity.service";
import { buildFollowUpTask, FollowUpInput, parseActivityDate } from "../common/follow-up";

@Injectable()
export class NotesService {
  constructor(private readonly prisma: PrismaService, private readonly companyActivity: CompanyActivityService) {}

  private readonly include = {
    author: { select: { id: true, name: true } },
    company: { select: { id: true, name: true, parentCompanyId: true } },
    links: true,
    followUps: { include: { owner: { select: { id: true, name: true } } } },
    followUpTasks: { select: { id: true, title: true, taskType: true, dueAt: true, status: true, doneAt: true, assignee: { select: { id: true, name: true } } } }
  };

  async list(query: Record<string, string>, user: AccessUser) {
    const companyId = query.companyId;
    const data = await this.prisma.note.findMany({ where: { companyId, authorId: user.sub }, orderBy: { createdAt: "desc" }, include: this.include });
    return { data, page: 1, limit: data.length, total: data.length };
  }

  async find(id: string, user: AccessUser) {
    const note = await this.prisma.note.findFirst({ where: { id, authorId: user.sub }, include: this.include });
    if (!note) throw new NotFoundException("Note not found");
    return note;
  }

  async update(id: string, body: Record<string, unknown>, user: AccessUser) {
    const existing = await this.prisma.note.findFirst({ where: { id, authorId: user.sub }, select: { id: true, title: true, body: true, companyId: true } });
    if (!existing) throw new NotFoundException("Note not found");
    const data: { title?: string; body?: string } = {};
    if (body.body !== undefined) {
      const content = String(body.body ?? "").trim();
      if (!content.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim()) throw new BadRequestException("Note content is required");
      data.body = content;
    }
    if (body.title !== undefined) {
      const title = String(body.title ?? "").trim();
      data.title = title || (data.body ?? existing.body).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
    }
    const note = await this.prisma.note.update({ where: { id }, data, include: this.include });
    await this.syncFollowUp(note.id, note.companyId, note.title ?? "Follow up", body.followUp as FollowUpInput | undefined, user);
    if (note.companyId) {
      const plain = (value: string) => value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 280);
      await this.companyActivity.record(this.prisma, {
        companyId: note.companyId, actorId: user.sub, actorLabel: user.email ?? user.sub,
        eventType: "NOTE", action: "updated", sourceType: "NOTE", sourceId: note.id,
        sourceLabel: note.title ?? "Note",
        beforeValues: { title: existing.title, body: plain(existing.body) },
        afterValues: { title: note.title, body: plain(note.body) },
        dedupeKey: `note:${note.id}:updated:${Date.now()}`
      });
    }
    return this.prisma.note.findUnique({ where: { id }, include: this.include });
  }

  /**
   * Keeps the note's follow-up task in step with the edit screen: unchecking the
   * box removes an open follow-up, checking it adds or updates one. Completed
   * follow-ups are left alone, because they are history.
   */
  private async syncFollowUp(noteId: string, companyId: string | null, noteTitle: string, followUp: FollowUpInput | undefined, user: AccessUser) {
    if (!followUp || !companyId) return;
    const existing = await this.prisma.task.findFirst({ where: { noteId, doneAt: null }, orderBy: { createdAt: "desc" } });
    if (!followUp.enabled) {
      if (existing) {
        await this.prisma.task.delete({ where: { id: existing.id } });
        await this.companyActivity.record(this.prisma, {
          companyId, actorId: user.sub, actorLabel: user.email ?? user.sub,
          eventType: "TASK", action: "deleted", sourceType: "TASK", sourceId: existing.id,
          sourceLabel: existing.title, beforeValues: { title: existing.title, dueAt: existing.dueAt },
          dedupeKey: `task:${existing.id}:deleted:${Date.now()}`
        });
      }
      return;
    }
    const unchangedDue = Boolean(existing?.dueAt && followUp.dueAt && existing.dueAt.getTime() === parseActivityDate(followUp.dueAt).getTime());
    const data = buildFollowUpTask(followUp, {
      companyId, userId: user.sub, defaultTitle: noteTitle,
      notes: `Follow-up for note: ${noteId}`, allowPastDue: unchangedDue
    });
    if (!data) return;
    const task = existing
      ? await this.prisma.task.update({ where: { id: existing.id }, data: { title: data.title, taskType: data.taskType, assigneeId: data.assigneeId, dueAt: data.dueAt, reminderAt: data.reminderAt } })
      : await this.prisma.task.create({ data: { ...data, noteId } as any });
    await this.companyActivity.record(this.prisma, {
      companyId, actorId: user.sub, actorLabel: user.email ?? user.sub,
      eventType: "TASK", action: existing ? "updated" : "created", sourceType: "TASK", sourceId: task.id,
      sourceLabel: task.title,
      afterValues: { title: task.title, taskType: task.taskType, dueAt: task.dueAt, assigneeId: task.assigneeId, fromNoteId: noteId },
      dedupeKey: `task:${task.id}:${existing ? `updated:${Date.now()}` : "created"}`
    });
  }

  async create(body: Record<string, unknown>, user: AccessUser) {
    const companyId = String(body.companyId ?? "");
    const content = String(body.body ?? "").trim();
    if (!companyId) throw new BadRequestException("Company is required");
    if (!content || !/<[a-z][\s\S]*>/i.test(content) && !content.replace(/<[^>]*>/g, "").trim()) throw new BadRequestException("Note content is required");
    const ownerIds = visibleOwnerIds(user);
    const company = await this.prisma.company.findFirst({ where: { id: companyId, ...(ownerIds ? { OR: [{ ownerId: { in: ownerIds } }, { createdById: { in: ownerIds } }] } : {}) }, select: { id: true } });
    if (!company) throw new BadRequestException("Invalid company");
    const links = Array.isArray(body.links) ? body.links as Array<{ id?: unknown; kind?: unknown }> : [];
    const followUp = body.followUp as FollowUpInput | undefined;
    let createdTask: { id: string; title: string; taskType: string; dueAt: Date | null; status: string; assignee?: { id: string; name: string } | null } | null = null;
    return this.prisma.$transaction(async (tx) => {
      const note = await tx.note.create({ data: { title: typeof body.title === "string" && body.title.trim() ? body.title.trim() : content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 80), body: content, companyId, authorId: user.sub }, include: this.include });
      for (const link of links) {
        if (!link.id || !link.kind) continue;
        await tx.noteActivity.create({ data: { noteId: note.id, activityId: String(link.id), kind: String(link.kind) } });
      }
      // A follow-up becomes a real Task, which is what the Tasks tab, the
      // Calls/Emails "scheduled" strips and the reminder queue all read. The
      // old FollowUp table is not written any more because nothing read it.
      const followUpData = buildFollowUpTask(followUp, {
        companyId, userId: user.sub,
        defaultTitle: note.title || "Follow up",
        notes: `Follow-up for note: ${note.id}`
      });
      if (followUpData) createdTask = await tx.task.create({ data: { ...followUpData, noteId: note.id } as any, include: { assignee: { select: { id: true, name: true } } } });
      return tx.note.findUnique({ where: { id: note.id }, include: this.include });
    }).then(async (note) => {
      if (note) await this.companyActivity.record(this.prisma, {
        companyId, actorId: user.sub, actorLabel: user.email ?? user.sub,
        eventType: "NOTE", action: "created", sourceType: "NOTE", sourceId: note.id,
        sourceLabel: note.title ?? "Note",
        afterValues: { body: note.body.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 280) },
        dedupeKey: `note:${note.id}:created`
      });
      if (note && createdTask) await this.companyActivity.record(this.prisma, {
        companyId, actorId: user.sub, actorLabel: user.email ?? user.sub,
        eventType: "TASK", action: "created", sourceType: "TASK", sourceId: createdTask.id,
        sourceLabel: createdTask.title,
        afterValues: { title: createdTask.title, taskType: createdTask.taskType, dueAt: createdTask.dueAt, status: createdTask.status, assigneeId: createdTask.assignee?.id ?? null, fromNoteId: note.id },
        dedupeKey: `task:${createdTask.id}:created`
      });
      return note ? { ...note, followUpTask: createdTask } : note;
    });
  }
}
