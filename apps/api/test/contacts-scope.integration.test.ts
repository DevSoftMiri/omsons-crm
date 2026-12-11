import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { PrismaClient } from "@prisma/client";
import { ContactsController } from "../src/contacts/contacts.module";

test("contact scopes filter database rows and counts before pagination", { skip: process.env.RUN_DATABASE_TESTS !== "1" }, async () => {
  const env = readFileSync(new URL("../.env", import.meta.url), "utf8");
  for (const key of ["DATABASE_URL", "DIRECT_URL"]) {
    const match = env.match(new RegExp(`^${key}=(.*)$`, "m"));
    if (!process.env[key] && match) process.env[key] = match[1].trim().replace(/^"|"$/g, "");
  }
  const prisma = new PrismaClient();
  const rollback = new Error("ROLLBACK_CONTACTS_TEST");
  try {
    await assert.rejects(prisma.$transaction(async (tx) => {
      const nonce = randomUUID();
      const manager = await tx.user.create({ data: { name: "Contact manager", email: `manager-${nonce}@contacts-test.invalid`, passwordHash: "unused-test-hash" } });
      const staff = await tx.user.create({ data: { name: "Contact staff", email: `staff-${nonce}@contacts-test.invalid`, passwordHash: "unused-test-hash", managerId: manager.id } });
      const number = ((await tx.company.aggregate({ _max: { accountNumber: true } }))._max.accountNumber ?? 0) + 10000;
      const myCompany = await tx.company.create({ data: { name: "Manager test company", accountNumber: number, ownerId: manager.id } });
      const staffCompany = await tx.company.create({ data: { name: "Staff test company", accountNumber: number + 1, ownerId: staff.id } });
      const mine = await tx.contact.create({ data: { firstName: "Assigned", ownerId: manager.id, companyId: staffCompany.id } });
      const secondOwn = await tx.contact.create({ data: { firstName: "OwnWithoutCompany", ownerId: manager.id } });
      const subordinate = await tx.contact.create({ data: { firstName: "Subordinate", ownerId: staff.id, companyId: myCompany.id } });
      await tx.contact.create({ data: { firstName: "Unassigned", companyId: myCompany.id } });
      const controller = new ContactsController(tx as never);
      const actor = { sub: manager.id, scopeIds: [staff.id] };
      const all = await controller.list("", "", "1", "25", actor);
      assert.equal(all.total, 3);
      const own = await controller.list("", "", "1", "25", actor, "mine");
      assert.deepEqual(new Set(own.data.map((contact) => contact.id)), new Set([mine.id, secondOwn.id]));
      assert.ok(own.data.every((contact) => contact.ownerId === manager.id));
      const page = await controller.list("", "", "2", "1", actor, "mine");
      assert.equal(page.total, 2); assert.equal(page.totalPages, 2); assert.equal(page.data.length, 1);
      assert.equal((await controller.list("", myCompany.id, "1", "25", actor, "mine")).total, 0);
      assert.equal((await controller.list("Assigned", staffCompany.id, "1", "25", actor, "mine")).total, 1);
      assert.equal((await controller.list("Subordinate", "", "1", "25", actor, "mine")).total, 0);
      const staffOwn = await controller.list("", "", "1", "25", { sub: staff.id }, "mine");
      assert.deepEqual(staffOwn.data.map((contact) => contact.id), [subordinate.id]);
      await assert.rejects(controller.list("", "", "1", "25", actor, "invalid"), /Invalid contact scope/);
      throw rollback;
    }, { maxWait: 10000, timeout: 60000 }), (error: unknown) => error === rollback);
  } finally { await prisma.$disconnect(); }
});
