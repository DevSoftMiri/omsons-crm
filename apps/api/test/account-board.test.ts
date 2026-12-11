import assert from "node:assert/strict";
import { test } from "node:test";
import { AccountBoardService } from "../src/companies/account-board.service";

const staff = { sub: "staff", scopeIds: [] };
const manager = { sub: "manager", scopeIds: ["staff", "junior"] };
const director = { sub: "director", scopeIds: ["manager", "staff", "junior"] };

function fixture() {
  let sequence = 0;
  const columns: any[] = [];
  const placements: any[] = [];
  const markers = new Map<string, any>();
  const accounts = [{ id: "account", ownerId: "staff", createdById: "staff" }, { id: "unrelated-account", ownerId: "other", createdById: "other" }];
  const allowed = (account: any, where: any) => where.ownerId ? account.ownerId === where.ownerId : where.OR.some((clause: any) => Object.entries(clause).every(([field, filter]: any) => filter.in.includes(account[field])));
  const db: any = {
    accountBoardColumn: {
      findFirst: async ({ where }: any) => columns.find((column) => column.id === where.id && where.ownerId.in.includes(column.ownerId)) ?? null,
      findMany: async ({ where, select }: any) => columns.filter((column) => where.ownerId.in.includes(column.ownerId)).map((column) => ({ ...column, placements: placements.filter((placement) => placement.columnId === column.id).flatMap((placement) => { const company = accounts.find((account) => account.id === placement.companyId)!; return allowed(company, select.placements.where.company) ? [{ company }] : []; }) })),
      create: async ({ data }: any) => {
        if (columns.some((column) => column.ownerId === data.ownerId && column.normalizedName === data.normalizedName)) throw Object.assign(new Error("duplicate"), { code: "P2002" });
        const column = { id: `column-${++sequence}`, ...data };
        columns.push(column); return column;
      },
      update: async ({ where, data }: any) => { const column = columns.find((item) => item.id === where.id); Object.assign(column, data); return column; },
      upsert: async ({ where, create }: any) => columns.find((column) => column.ownerId === where.ownerId_normalizedName.ownerId && column.normalizedName === where.ownerId_normalizedName.normalizedName) ?? db.accountBoardColumn.create({ data: create }),
    },
    company: {
      findFirst: async ({ where }: any) => accounts.find((account) => account.id === where.id && allowed(account, where)) ?? null,
      findMany: async ({ where }: any) => accounts.filter((account) => where.id.in.includes(account.id) && allowed(account, where)),
      update: async () => { throw new Error("Board operations must never update shared account fields"); },
    },
    accountBoardPlacement: {
      createMany: async ({ data }: any) => { for (const placement of data) if (!placements.some((item) => item.ownerId === placement.ownerId && item.companyId === placement.companyId)) placements.push(placement); },
      deleteMany: async ({ where }: any) => { for (let index = placements.length - 1; index >= 0; index--) if (placements[index].columnId === where.columnId && placements[index].companyId === where.companyId) placements.splice(index, 1); },
      upsert: async ({ where, create, update }: any) => { const existing = placements.find((item) => item.ownerId === where.ownerId_companyId.ownerId && item.companyId === where.ownerId_companyId.companyId); if (existing) Object.assign(existing, update); else placements.push(create); },
    },
    setting: {
      findUnique: async ({ where }: any) => markers.get(where.key),
      create: async ({ data }: any) => { markers.set(data.key, data); return data; },
    },
    $transaction: async (callback: any) => callback(db),
  };
  return { service: new AccountBoardService(db), columns, placements, accounts };
}

test("creator, direct manager, indirect manager and scoped administrator see columns", async () => {
  const { service } = fixture();
  await service.create("Follow up", staff);
  for (const user of [staff, manager, director, { sub: "admin", scopeIds: ["staff", "manager", "junior"] }]) assert.equal((await service.list(user)).length, 1);
  for (const user of [{ sub: "peer" }, { sub: "junior" }, { sub: "unrelated" }]) assert.equal((await service.list(user)).length, 0);
});

test("manager edits preserve creator; peers and subordinates cannot rename by ID", async () => {
  const { service } = fixture();
  const column = await service.create("Follow up", staff);
  await service.rename(column.id, "Priority", manager);
  assert.equal(column.ownerId, staff.sub);
  assert.equal(column.name, "Priority");
  for (const user of [{ sub: "peer" }, { sub: "junior" }]) await assert.rejects(service.rename(column.id, "Stolen", user), /Column not found/);
});

test("manager moves and removes subordinate placements without changing account fields", async () => {
  const { service, placements } = fixture();
  const source = await service.create("Follow up", staff);
  const target = await service.create("Review", manager);
  await service.move("account", source.id, undefined, manager);
  await service.move("account", target.id, source.id, manager);
  assert.deepEqual(placements, [{ ownerId: "manager", companyId: "account", columnId: target.id }]);
  await service.move("account", undefined, target.id, manager);
  assert.equal(placements.length, 0);
});

test("move checks both column permissions before modifying placements", async () => {
  const { service, placements } = fixture();
  const source = await service.create("Follow up", staff);
  const target = await service.create("Review", manager);
  await service.move("account", source.id, undefined, staff);
  await assert.rejects(service.move("account", target.id, source.id, staff), /Column not found/);
  assert.equal(placements[0].columnId, source.id);
  await assert.rejects(service.move("account", source.id, undefined, { sub: "peer" }), /Column not found/);
});

test("account permissions are checked on writes and filtered from reads", async () => {
  const { service, placements } = fixture();
  const column = await service.create("Follow up", staff);
  await assert.rejects(service.move("unrelated-account", column.id, undefined, staff), /Account not found/);
  placements.push({ ownerId: "staff", companyId: "unrelated-account", columnId: column.id });
  assert.deepEqual((await service.list(staff))[0].placements, []);
});

test("hierarchy reassignment removes visibility and edit access", async () => {
  const { service } = fixture();
  const column = await service.create("Follow up", staff);
  assert.equal((await service.list(manager)).length, 1);
  const reassignedManager = { ...manager, scopeIds: [] };
  assert.equal((await service.list(reassignedManager)).length, 0);
  await assert.rejects(service.rename(column.id, "Changed", reassignedManager), /Column not found/);
});

test("same names across creators stay distinct; names are validated per creator", async () => {
  const { service } = fixture();
  const first = await service.create("Review", staff);
  const second = await service.create("Review", manager);
  assert.notEqual(first.id, second.id);
  await assert.rejects(service.create(" review ", staff), /already have/);
  for (const value of ["", "  ", "Subscriber", "a".repeat(101), null]) await assert.rejects(service.create(value, staff));
});

test("one placement per creator and account; separate creators can hold the same account", async () => {
  const { service, placements } = fixture();
  const first = await service.create("Review", staff);
  const second = await service.create("Priority", staff);
  const third = await service.create("Review", manager);
  await service.move("account", first.id, undefined, staff);
  await service.move("account", second.id, undefined, staff);
  await service.move("account", third.id, undefined, manager);
  assert.equal(placements.length, 2);
  assert.equal(placements.find((item) => item.ownerId === "staff").columnId, second.id);
});

test("legacy import is retry safe, creator scoped, and skips unauthorized accounts", async () => {
  const { service, columns, placements } = fixture();
  const payload = { columns: ["Review"], placements: { account: "Review", "unrelated-account": "Review" } };
  assert.deepEqual(await service.importLegacy(payload, staff), { imported: true });
  assert.deepEqual(await service.importLegacy(payload, staff), { imported: false });
  assert.equal(columns.length, 1); assert.equal(columns[0].ownerId, "staff");
  assert.equal(placements.length, 1); assert.equal(placements[0].companyId, "account");
});

test("My accounts keeps hierarchy columns but only returns personally assigned accounts", async () => {
  const { service } = fixture();
  const column = await service.create("Follow up", staff);
  await service.move("account", column.id, undefined, manager);
  assert.equal((await service.list(manager))[0].placements.length, 1);
  const mine = await service.list(manager, false, "mine");
  assert.equal(mine.length, 1);
  assert.equal(mine[0].placements.length, 0);
  assert.equal((await service.list(staff, false, "mine"))[0].placements.length, 1);
  await assert.rejects(service.list(manager, false, "invalid"), /Invalid account scope/);
});
