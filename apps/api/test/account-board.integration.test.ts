import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { PrismaClient } from "@prisma/client";
import { JwtService } from "@nestjs/jwt";
import { CompaniesService } from "../src/companies/companies.service";
import { AccountBoardService } from "../src/companies/account-board.service";
import { JwtAuthGuard } from "../src/common/guards/jwt-auth.guard";

test("database-backed board permissions follow the live hierarchy and roll back all fixtures", { skip: process.env.RUN_DATABASE_TESTS !== "1" }, async () => {
  const env = readFileSync(new URL("../.env", import.meta.url), "utf8");
  for (const key of ["DATABASE_URL", "DIRECT_URL"]) {
    const match = env.match(new RegExp(`^${key}=(.*)$`, "m"));
    if (!process.env[key] && match) process.env[key] = match[1].trim().replace(/^"|"$/g, "");
  }
  const prisma = new PrismaClient();
  const rollback = new Error("ROLLBACK_BOARD_TEST");
  try {
    await assert.rejects(prisma.$transaction(async (tx) => {
      const nonce = randomUUID();
      const makeUser = (name: string, managerId?: string) => tx.user.create({ data: { name, email: `${name}-${nonce}@board-test.invalid`, passwordHash: "unused-test-hash", managerId } });
      const director = await makeUser("director");
      const manager = await makeUser("manager", director.id);
      const staff = await makeUser("staff", manager.id);
      const junior = await makeUser("junior", staff.id);
      const peer = await makeUser("peer", manager.id);
      const unrelated = await makeUser("unrelated");
      const nextAccountNumber = ((await tx.company.aggregate({ _max: { accountNumber: true } }))._max.accountNumber ?? 0) + 10000;
      const account = await tx.company.create({ data: { name: "Rollback board test", accountNumber: nextAccountNumber, ownerId: staff.id, createdById: staff.id } });
      const inaccessible = await tx.company.create({ data: { name: "Inaccessible rollback board test", accountNumber: nextAccountNumber + 1, ownerId: unrelated.id, createdById: unrelated.id } });
      const mine = await tx.company.create({ data: { name: "Owned by manager", accountNumber: nextAccountNumber + 2, ownerId: manager.id, createdById: staff.id } });
      const mineFromOtherCreator = await tx.company.create({ data: { name: "Assigned by unrelated user", accountNumber: nextAccountNumber + 3, ownerId: manager.id, createdById: unrelated.id } });
      const reassignedAccount = await tx.company.create({ data: { name: "Created by manager but assigned elsewhere", accountNumber: nextAccountNumber + 4, ownerId: junior.id, createdById: manager.id } });
      const unassigned = await tx.company.create({ data: { name: "Unassigned manager creation", accountNumber: nextAccountNumber + 5, createdById: manager.id } });
      const db = new Proxy(tx, { get(target, property) { return property === "$transaction" ? (operation: any) => Array.isArray(operation) ? Promise.all(operation) : operation(db) : Reflect.get(target, property); } });
      const service = new AccountBoardService(db as never);
      const jwt = new JwtService();
      const secret = randomUUID();
      const guard = new JwtAuthGuard(jwt, { get: () => secret } as never, { getAllAndOverride: () => false } as never, db as never);
      const authenticate = async (user: { id: string; email: string }) => {
        const request: any = { headers: { authorization: `Bearer ${await jwt.signAsync({ sub: user.id, email: user.email, roles: [] }, { secret })}` } };
        await guard.canActivate({ getHandler: () => ({}), getClass: () => ({}), switchToHttp: () => ({ getRequest: () => request }) } as never);
        return request.user;
      };
      const staffActor = await authenticate(staff);
      const managerActor = await authenticate(manager);
      const directorActor = await authenticate(director);
      const companiesService = new CompaniesService(db as never);
      const own = await companiesService.list({ scope: "mine" }, managerActor);
      assert.equal(own.total, 2);
      assert.deepEqual(new Set(own.data.map((item) => item.id)), new Set([mine.id, mineFromOtherCreator.id]));
      const page = await companiesService.list({ scope: "mine", limit: "1", page: "2" }, managerActor);
      assert.equal(page.total, 2); assert.equal(page.totalPages, 2); assert.equal(page.data.length, 1);
      const all = await companiesService.list({ scope: "all" }, managerActor);
      for (const id of [account.id, mine.id, mineFromOtherCreator.id, reassignedAccount.id, unassigned.id]) assert.ok(all.data.some((item) => item.id === id));
      assert.ok(!all.data.some((item) => item.id === inaccessible.id));
      const orFilter = JSON.stringify({ type: "group", logic: "OR", children: [{ type: "filter", association: "Account", field: "name", operator: "is", value: inaccessible.name }, { type: "filter", association: "Account", field: "name", operator: "is", value: mine.name }] });
      const filtered = await companiesService.list({ scope: "mine", filters: orFilter }, managerActor);
      assert.deepEqual(filtered.data.map((item) => item.id), [mine.id]);
      const allFiltered = await companiesService.list({ scope: "all", filters: orFilter }, managerActor);
      assert.deepEqual(allFiltered.data.map((item) => item.id), [mine.id]);
      const search = await companiesService.list({ scope: "mine", search: account.name }, managerActor);
      assert.equal(search.total, 0);
      const spoofed = await companiesService.list({ scope: "mine", ownerId: staff.id }, managerActor);
      assert.equal(spoofed.total, 2); assert.ok(spoofed.data.every((item) => item.ownerId === manager.id));
      await assert.rejects(companiesService.list({ scope: "invalid" }, managerActor), /Invalid account scope/);
      await assert.rejects(service.list(managerActor, false, "invalid"), /Invalid account scope/);
      const column = await service.create("Follow up", staffActor);
      for (const actor of [staffActor, managerActor, directorActor]) assert.ok((await service.list(actor)).some((item: any) => item.id === column.id));
      for (const actor of [await authenticate(junior), await authenticate(peer), await authenticate(unrelated)]) {
        assert.ok(!(await service.list(actor)).some((item: any) => item.id === column.id));
        await assert.rejects(service.rename(column.id, "Denied", actor), /Column not found/);
        await assert.rejects(service.move(account.id, column.id, undefined, actor), /Column not found/);
      }
      await service.rename(column.id, "Manager renamed", managerActor);
      assert.equal((await tx.accountBoardColumn.findUniqueOrThrow({ where: { id: column.id } })).ownerId, staff.id);
      await service.move(account.id, column.id, undefined, managerActor);
      assert.equal((await service.list(staffActor)).find((item: any) => item.id === column.id).placements.length, 1);
      await service.move(mine.id, column.id, undefined, managerActor);
      const mineBoard = await service.list(managerActor, false, "mine");
      assert.equal(mineBoard.length, (await service.list(managerActor)).length);
      assert.deepEqual(mineBoard.find((item: any) => item.id === column.id).placements.map((item: any) => item.company.id), [mine.id]);
      await assert.rejects(service.move(inaccessible.id, column.id, undefined, staffActor), /Account not found/);
      const second = await service.create("Manager renamed", managerActor);
      await service.move(account.id, second.id, undefined, managerActor);
      assert.equal(await tx.accountBoardPlacement.count({ where: { companyId: account.id } }), 2);
      await assert.rejects(service.move(account.id, second.id, column.id, staffActor), /Column not found/);
      assert.equal(await tx.accountBoardPlacement.count({ where: { companyId: account.id } }), 2);
      await service.move(account.id, undefined, column.id, managerActor);
      assert.equal((await tx.company.findUniqueOrThrow({ where: { id: account.id } })).lifecycleStage, "Subscriber");
      const payload = { columns: ["Imported"], placements: { [account.id]: "Imported", [inaccessible.id]: "Imported" } };
      assert.deepEqual(await service.importLegacy(payload, staffActor), { imported: true });
      assert.deepEqual(await service.importLegacy(payload, staffActor), { imported: false });
      await tx.user.update({ where: { id: staff.id }, data: { managerId: unrelated.id } });
      const reassigned = await authenticate(manager);
      assert.ok(!(await service.list(reassigned)).some((item: any) => item.id === column.id));
      await assert.rejects(service.rename(column.id, "Denied after reassignment", reassigned), /Column not found/);
      throw rollback;
    }, { maxWait: 10000, timeout: 90000 }), (error: unknown) => error === rollback);
  } finally { await prisma.$disconnect(); }
});
