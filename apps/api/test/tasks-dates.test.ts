import assert from "node:assert/strict";
import { test } from "node:test";
import { TasksService } from "../src/tasks/tasks.service";

const user = { sub: "user-1", roles: ["Staff"], scopeIds: [] };

function createService() {
  const stored: any[] = [];
  let sequence = 0;
  const prisma = {
    company: {
      findFirst: async () => ({ id: "company-1" }),
    },
    contact: {
      findUnique: async ({ where }: any) => ({ id: where.id }),
    },
    user: {
      findUnique: async ({ where }: any) => ({ id: where.id }),
    },
    task: {
      create: async ({ data, include }: any) => {
        const task = {
          id: `task-${++sequence}`,
          ...data,
          status: data.status ?? "TODO",
          doneAt: data.doneAt ?? null,
          company: include?.company ? { id: "company-1", name: "Test account" } : null,
          assignee: include?.assignee ? { id: data.assigneeId, name: "Test user" } : null,
          contact: null,
        };
        stored.push(task);
        return task;
      },
      findUnique: async ({ where }: any) => {
        const task = stored.find((item) => item.id === where.id);
        return task ? { assigneeId: task.assigneeId } : null;
      },
      update: async ({ where, data, include }: any) => {
        const task = stored.find((item) => item.id === where.id);
        Object.assign(task, data);
        return { ...task, include };
      },
      findMany: async ({ where }: any) =>
        stored.filter(
          (task) =>
            (!where.assigneeId?.in || where.assigneeId.in.includes(task.assigneeId)) &&
            task.status !== "COMPLETED",
        ),
    },
    activity: { create: async () => undefined },
  };
  return { service: new TasksService(prisma as never), stored };
}

function localDate(daysFromToday: number) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + daysFromToday);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}T12:00`;
}

function localDateKey(value: Date) {
  return value.toLocaleDateString("en-CA", { timeZone: "Asia/Calcutta" });
}

test("saves past, today, and future due dates", async () => {
  const { service, stored } = createService();
  const dates = [-1, 0, 1].map(localDate);

  for (const [index, dueAt] of dates.entries()) {
    const task = await service.create(
      { title: `Task ${index}`, companyId: "company-1", dueAt },
      user,
    );
    assert.ok(task.dueAt instanceof Date);
    assert.equal(task.assigneeId, user.sub);
  }

  assert.equal(stored.length, 3);
  assert.ok(stored[0].dueAt < stored[1].dueAt);
  assert.ok(stored[1].dueAt < stored[2].dueAt);
  assert.ok(stored[0].dueAt < new Date());
  assert.equal(localDateKey(stored[1].dueAt), localDateKey(new Date()));
  assert.ok(stored[2].dueAt > new Date());
});

test("completing a task sets doneAt and removes it from pending results", async () => {
  const { service } = createService();
  const task = await service.create(
    { title: "Complete me", companyId: "company-1", dueAt: localDate(0) },
    user,
  );

  const completed = await service.update(task.id, { status: "COMPLETED" }, user);
  assert.equal(completed.status, "COMPLETED");
  assert.ok(completed.doneAt instanceof Date);

  const pending = await service.list(undefined, undefined, user);
  assert.equal(pending.length, 0);
});
