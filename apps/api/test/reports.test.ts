import assert from "node:assert/strict";
import { test } from "node:test";
import { Prisma } from "@prisma/client";
import { ReportsService } from "../src/reports/reports.service";

const user = { sub: "sales-1", scopeIds: ["sales-2"] };

function fixture() {
  const queries: Record<string, any> = {};
  const models: Record<string, string> = { deal: "Deal", lead: "Lead", company: "Company", contact: "Contact", task: "Task", meeting: "Meeting", activity: "Activity" };
  const prisma = Object.fromEntries(Object.entries(models).map(([key, model]) => [key, {
    findMany: async (query: any) => {
      queries[key] = query;
      const fields = Prisma.dmmf.datamodel.models.find((item) => item.name === model)!.fields.map((field) => field.name);
      for (const clause of query.where.OR ?? []) {
        for (const field of Object.keys(clause)) assert.ok(fields.includes(field), `${model} has no ${field} field`);
      }
      return [];
    },
  }]));
  return { service: new ReportsService(prisma as never), queries };
}

test("report search uses fields belonging to each Prisma model", async () => {
  const { service, queries } = fixture();
  await service.report({ search: "sample" }, user);
  assert.deepEqual(Object.keys(queries.deal.where.OR[0]), ["name"]);
  assert.deepEqual(Object.keys(queries.lead.where.OR[0]), ["title"]);
});

test("reports limit salesperson selection to the visible hierarchy", async () => {
  const { service, queries } = fixture();
  await service.report({ ownerId: "sales-2" }, user);
  assert.deepEqual(queries.deal.where.ownerId.in, ["sales-2"]);
  assert.deepEqual(queries.task.where.assigneeId.in, ["sales-2"]);
  assert.deepEqual(queries.activity.where.userId.in, ["sales-2"]);
  await service.report({ ownerId: "outside-hierarchy" }, user);
  assert.deepEqual(queries.deal.where.ownerId.in, ["sales-1", "sales-2"]);
});

test("export section selection returns only the requested records", async () => {
  const { service } = fixture();
  const report = await service.report({ section: "accounts" }, user);
  assert.deepEqual(Object.keys(report.data), ["companies"]);
});
