import assert from "node:assert/strict";
import { test } from "node:test";
import { DealsService } from "../src/deals/deals.service";

const manager = { sub: "manager", roles: ["Staff"], scopeIds: ["staff"] };
function fixture() {
  const rows: any[] = [
    { id: "mine", name: "My sample", ownerId: "manager", owner: { name: "Manager" }, companyId: "other-company", company: { name: "Other company", ownerId: "other", owner: { name: "Other" } }, pipeline: "Sales Pipeline", stage: "New" },
    { id: "staff-deal", name: "Staff sample", ownerId: "staff", owner: { name: "Staff" }, companyId: "staff-company", company: { name: "Staff company", ownerId: "staff" }, pipeline: "Sales Pipeline", stage: "New" },
    { id: "company-only", name: "Other assignee", ownerId: "other", companyId: "my-company", company: { name: "My company", ownerId: "manager" }, pipeline: "Sales Pipeline", stage: "New" },
    { id: "unassigned", name: "Unassigned", ownerId: null, companyId: "my-company", company: { name: "My company", ownerId: "manager" }, pipeline: "Other Pipeline", stage: "New" },
  ];
  const matches = (row: any, where: any): boolean => Object.entries(where).every(([key, value]: any) => {
    if (value === undefined) return true;
    if (key === "AND") return value.every((clause: any) => matches(row, clause));
    if (key === "OR") return value.some((clause: any) => matches(row, clause));
    if (value && typeof value === "object") {
      if ("in" in value) return value.in.includes(row?.[key]);
      if ("contains" in value) return String(row?.[key] ?? "").toLowerCase().includes(value.contains.toLowerCase());
      return matches(row?.[key], value);
    }
    return row?.[key] === value;
  });
  let reads = 0;
  const db: any = {
    user: { findMany: async () => ["manager", "staff", "peer", "other"].map((id) => ({ id, roles: [], designation: "Staff" })) },
    deal: {
      findMany: async ({ where }: any) => { reads++; return rows.filter((row) => matches(row, where)); },
      findUnique: async ({ where }: any) => rows.find((row) => row.id === where.id),
      delete: async ({ where }: any) => rows.splice(rows.findIndex((row) => row.id === where.id), 1)[0],
    },
    task: { findMany: async () => [] },
  };
  return { service: new DealsService(db), db, rows, reads: () => reads };
}

test("All deals preserves hierarchy and company access; My deals only includes assigned ownership", async () => {
  const { service } = fixture();
  assert.equal((await service.list({}, manager) as any[]).length, 4);
  const mine = await service.list({ scope: "mine" }, manager) as any[];
  assert.deepEqual(mine.map((deal) => deal.id), ["mine"]);
  assert.equal(mine[0].owner.name, "Manager");
});

test("pipeline, stage, company, search, and conflicting owner filters cannot broaden My deals", async () => {
  const { service } = fixture();
  for (const query of [{ pipeline: "Other Pipeline" }, { stage: "Closed Won" }, { companyId: "staff-company" }, { search: "Staff sample" }, { ownerId: "staff" }]) {
    assert.deepEqual(await service.list({ ...query, scope: "mine" }, manager), []);
  }
  assert.equal((await service.list({ scope: "mine", search: "My sample", ownerId: "manager" }, manager) as any[]).length, 1);
  assert.equal((await service.list({ scope: "mine" }, { ...manager, roles: ["Admin"] }) as any[]).length, 1);
  assert.throws(() => service.list({ scope: "invalid" }, manager), /Invalid deal scope/);
});

test("cache separates tabs, users, and permission changes", async () => {
  const { service, reads } = fixture();
  await service.list({ ownerId: "staff" }, manager);
  assert.deepEqual(await service.list({ ownerId: "staff" }, { sub: "peer", scopeIds: [] }), []);
  assert.deepEqual(await service.list({ ownerId: "staff" }, { ...manager, scopeIds: [] }), []);
  await service.list({ scope: "all" }, manager);
  assert.equal((await service.list({ scope: "mine" }, manager) as any[]).length, 1);
  const before = reads();
  await service.list({ scope: "mine" }, manager);
  assert.equal(reads(), before);
});

test("a pending pre-mutation read cannot repopulate the cache after a deletion", async () => {
  const { service, db } = fixture();
  const original = db.deal.findMany;
  let release!: (value: unknown) => void;
  let first = true;
  db.deal.findMany = async (query: any) => {
    const snapshot = await original(query);
    if (!first) return snapshot;
    first = false;
    return new Promise((resolve) => { release = () => resolve(snapshot); });
  };
  const pending = service.list({ scope: "mine" }, manager);
  await Promise.resolve();
  await Promise.resolve();
  await service.remove("mine", manager);
  assert.deepEqual(await service.list({ scope: "mine" }, manager), []);
  release(undefined);
  await pending;
  assert.deepEqual(await service.list({ scope: "mine" }, manager), []);
});
