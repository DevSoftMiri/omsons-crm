// Marks every product variant as in stock. Safe to re-run.
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const before = await prisma.productVariant.count({ where: { inStock: false } });
  const result = await prisma.productVariant.updateMany({ where: { inStock: false }, data: { inStock: true } });
  const total = await prisma.productVariant.count();
  console.log(`Was out of stock: ${before} | updated: ${result.count} | total variants: ${total}`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
