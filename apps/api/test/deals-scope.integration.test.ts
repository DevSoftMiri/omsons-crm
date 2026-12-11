import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { PrismaClient } from "@prisma/client";
import { DealsService } from "../src/deals/deals.service";

test("My deals filters real database rows by deal owner rather than linked company owner", { skip: process.env.RUN_DATABASE_TESTS !== "1" }, async () => {
  const env = readFileSync(new URL("../.env", import.meta.url), "utf8");
  for (const key of ["DATABASE_URL", "DIRECT_URL"]) {
    const match = env.match(new RegExp(`^${key}=(.*)$`, "m"));
    if (!process.env[key] && match) process.env[key] = match[1].trim().replace(/^"|"$/g, "");
  }
  const prisma = new PrismaClient();
  const rollback = new Error("ROLLBACK_DEALS_TEST");
  try {
    await assert.rejects(prisma.$transaction(async (tx) => {
      const nonce = randomUUID();
      const manager = await tx.user.create({ data: { name: "Deal manager", email: `manager-${nonce}@deals-test.invalid`, passwordHash: "unused-test-hash" } });
      const staff = await tx.user.create({ data: { name: "Deal staff", email: `staff-${nonce}@deals-test.invalid`, passwordHash: "unused-test-hash", managerId: manager.id } });
      const number = ((await tx.company.aggregate({ _max: { accountNumber: true } }))._max.accountNumber ?? 0) + 10000;
      const company = await tx.company.create({ data: { name: "Rollback deals account", accountNumber: number, ownerId: manager.id, createdById: manager.id } });
      const mine = await tx.deal.create({ data: { name: "Own deal", companyId: company.id, ownerId: manager.id, pipeline: "Test Pipeline", stage: "New" } });
      const subordinate = await tx.deal.create({ data: { name: "Subordinate deal", companyId: company.id, ownerId: staff.id, pipeline: "Test Pipeline", stage: "New" } });
      const service = new DealsService(tx as never);
      const actor = { sub: manager.id, scopeIds: [staff.id] };
      const all = await service.list({ companyId: company.id, scope: "all" }, actor) as any[];
      assert.deepEqual(new Set(all.map((deal) => deal.id)), new Set([mine.id, subordinate.id]));
      const own = await service.list({ companyId: company.id, scope: "mine" }, actor) as any[];
      assert.deepEqual(own.map((deal) => deal.id), [mine.id]);
      const staffOwn = await service.list({ scope: "mine" }, { sub: staff.id }) as any[];
      assert.deepEqual(staffOwn.map((deal) => deal.id), [subordinate.id]);
      assert.equal(staffOwn[0].owner.name, "Deal staff");
      assert.deepEqual(await service.list({ scope: "mine", ownerId: staff.id }, actor), []);
      assert.deepEqual(await service.list({ scope: "mine", pipeline: "Other Pipeline" }, actor), []);
      assert.deepEqual(await service.list({ scope: "mine", search: "Subordinate" }, actor), []);
      const sorted = await service.list({ scope: "mine", pipeline: "Test Pipeline", stage: "New", sortBy: "name", sortOrder: "asc" }, actor) as any[];
      assert.deepEqual(sorted.map((deal) => deal.id), [mine.id]);
      await service.remove(mine.id, actor);
      assert.deepEqual(await service.list({ companyId: company.id, scope: "mine" }, actor), []);
      throw rollback;
    }, { maxWait: 10000, timeout: 60000 }), (error: unknown) => error === rollback);
  } finally { await prisma.$disconnect(); }
});
