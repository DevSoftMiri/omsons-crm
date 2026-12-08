const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const prisma = new PrismaClient();
const live = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../../staff-live-aws-2026-12-08.json"), "utf8"));
const salesManagers = new Set(["tinku rajput", "rahul sorout", "himanshu sharma"]);

async function main() {
  const roles = {};
  for (const name of ["admin", "NSM", "RSM", "ASM", "SM", "Staff"]) roles[name] = await prisma.role.upsert({ where: { name }, update: {}, create: { name, description: `${name} hierarchy role` } });
  const bySourceId = new Map();
  const byEmail = new Map();
  for (const item of live) {
    const email = String(item.email || "").trim().toLowerCase();
    if (!email) continue;
    const designation = salesManagers.has(String(item.display_name).trim().toLowerCase()) ? "SM" : (item.role === "STAFF" ? "Staff" : item.role);
    const user = await prisma.user.upsert({
      where: { email },
      update: { name: String(item.display_name).trim(), designation, isActive: String(item.status).toUpperCase() === "ACTIVE", sourceStaffId: String(item.id) },
      create: { email, name: String(item.display_name).trim(), designation, isActive: String(item.status).toUpperCase() === "ACTIVE", sourceStaffId: String(item.id), passwordHash: await bcrypt.hash(crypto.randomBytes(24).toString("hex"), 12) },
    });
    bySourceId.set(String(item.id), user.id); byEmail.set(email, user.id);
    await prisma.userRole.upsert({ where: { userId_roleId: { userId: user.id, roleId: roles[designation].id } }, update: {}, create: { userId: user.id, roleId: roles[designation].id } });
  }
  for (const item of live) {
    const email = String(item.email || "").trim().toLowerCase();
    const userId = byEmail.get(email);
    if (!userId) continue;
    const managerEmail = item.reporting_managers?.[0]?.email?.trim().toLowerCase();
    const managerId = managerEmail ? byEmail.get(managerEmail) : bySourceId.get(String(item.parent_asm_id || item.parent_rsm_id || ""));
    await prisma.user.update({ where: { id: userId }, data: { managerId: managerId || null } });
  }
  console.log(`Imported ${byEmail.size} staff users with hierarchy and designations.`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
