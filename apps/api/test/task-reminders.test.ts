import assert from "node:assert/strict";
import { test } from "node:test";
import { TasksService } from "../src/tasks/tasks.service";

const user = { sub: "owner", scopeIds: [] };
const future = (hours: number) => new Date(Date.now() + hours * 3600000).toISOString();
function fixture(reminderAt: Date | null = null) {
  const task: any = { id: "task", title: "testr", assigneeId: user.sub, dueAt: new Date(future(24)), reminderAt };
  const prisma = {
    task: {
      findUnique: async () => task,
      update: async ({ data }: any) => Object.assign(task, data),
      create: async ({ data }: any) => ({ id: "new-task", ...data }),
    },
    company: { findFirst: async () => ({ id: "account" }) },
    user: { findUnique: async () => ({ id: user.sub }) },
  };
  return { service: new TasksService(prisma as never), task };
}

test("editing the due date with No reminder saves without reading null.getTime", async () => {
  const { service } = fixture();
  const dueAt = future(48);
  const saved = await service.update("task", { title: "testr", dueAt, reminderAt: null, taskType: "TODO", priority: null, queue: null, assigneeId: user.sub, companyId: "account" }, user);
  assert.equal(saved.dueAt.toISOString(), dueAt);
  assert.equal(saved.reminderAt, null);
});

test("No reminder clears an existing reminder; an omitted reminder keeps it", async () => {
  const original = new Date(future(12));
  const { service } = fixture(original);
  const retained = await service.update("task", { dueAt: future(48) }, user);
  assert.equal(retained.reminderAt, original);
  const cleared = await service.update("task", { reminderAt: null }, user);
  assert.equal(cleared.reminderAt, null);
});

test("creating a task with No reminder or an empty reminder is supported", async () => {
  const { service } = fixture();
  for (const reminderAt of [null, ""]) {
    const saved = await service.create({ title: "No reminder", companyId: "account", dueAt: future(48), reminderAt }, user);
    assert.equal(saved.reminderAt, null);
  }
});

test("valid reminders save and invalid, past, or late reminders remain rejected", async () => {
  const { service } = fixture();
  const dueAt = future(48);
  const reminderAt = future(24);
  assert.equal((await service.update("task", { dueAt, reminderAt }, user)).reminderAt.toISOString(), reminderAt);
  for (const [value, message] of [["invalid", /Reminder date is invalid/], [future(-1), /cannot be scheduled in the past/], [future(72), /at or before/]] as const) {
    await assert.rejects(service.update("task", { dueAt, reminderAt: value }, user), message);
  }
});
