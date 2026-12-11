import assert from "node:assert/strict";
import { test } from "node:test";
import { ContactsController } from "../src/contacts/contacts.module";

const manager = { sub: "manager", scopeIds: ["staff"] };
function fixture() {
  const rows = [
    { id: "mine", firstName: "Own", ownerId: "manager", companyId: "staff-company" },
    { id: "staff", firstName: "Staff", ownerId: "staff", companyId: "my-company" },
    { id: "unassigned", firstName: "Unassigned", ownerId: null, companyId: "my-company" },
    { id: "other", firstName: "Other", ownerId: "other", companyId: "other-company" },
  ];
  const matches = (row: any, where: any): boolean => Object.entries(where).every(([field, value]: any) => {
    if (field === "OR") return value.some((clause: any) => matches(row, clause));
    if (typeof value === "object" && value) return value.in ? value.in.includes(row[field]) : String(row[field] ?? "").toLowerCase().includes(value.contains.toLowerCase());
    return row[field] === value;
  });
  const prisma = { contact: {
    findMany: async ({ where, skip, take }: any) => rows.filter((row) => matches(row, where)).slice(skip, skip + take),
    count: async ({ where }: any) => rows.filter((row) => matches(row, where)).length,
  } };
  return new ContactsController(prisma as never);
}

test("All contacts keeps hierarchy access and My contacts requires assigned ownership", async () => {
  const controller = fixture();
  assert.equal((await controller.list("", "", "1", "25", manager)).total, 2);
  const own = await controller.list("", "", "1", "25", manager, "mine");
  assert.deepEqual(own.data.map((contact) => contact.id), ["mine"]);
  const staff = await controller.list("", "", "1", "25", { sub: "staff" }, "mine");
  assert.deepEqual(staff.data.map((contact) => contact.id), ["staff"]);
  assert.equal((await controller.list("", "", "1", "25", { ...manager, roles: ["Admin"] }, "mine")).total, 1);
});

test("search, company filter and pagination cannot widen My contacts", async () => {
  const controller = fixture();
  assert.equal((await controller.list("Staff", "", "1", "25", manager, "mine")).total, 0);
  assert.equal((await controller.list("", "my-company", "1", "25", manager, "mine")).total, 0);
  assert.equal((await controller.list("Own", "staff-company", "1", "25", manager, "mine")).total, 1);
  const page = await controller.list("", "", "2", "1", manager, "all");
  assert.equal(page.total, 2); assert.equal(page.totalPages, 2); assert.equal(page.data.length, 1);
  await assert.rejects(controller.list("", "", "1", "25", manager, "invalid"), /Invalid contact scope/);
});
