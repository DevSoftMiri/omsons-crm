import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AccessUser, visibleOwnerIds } from "../common/access-scope";
import { COMPANY_LIFECYCLE_STAGES } from "./companies.service";

@Injectable()
export class AccountBoardService {
  constructor(private readonly prisma: PrismaService) {}
  private get db(): any { return this.prisma; }
  private accountScope(user: AccessUser) {
    const ids = visibleOwnerIds(user);
    return { OR: [{ ownerId: { in: ids } }, { createdById: { in: ids } }] };
  }
  private name(value: unknown) {
    if (typeof value !== "string" || !value.trim() || value.trim().length > 100) throw new BadRequestException("Column name must contain 1–100 characters");
    const name = value.trim();
    if (COMPANY_LIFECYCLE_STAGES.some((stage) => stage.toLowerCase() === name.toLowerCase())) throw new BadRequestException("This name is already used by a default column");
    return { name, normalizedName: name.toLowerCase() };
  }
  private async column(db: any, id: string, user: AccessUser) {
    const column = await db.accountBoardColumn.findFirst({ where: { id, ownerId: { in: visibleOwnerIds(user) } } });
    if (!column) throw new NotFoundException("Column not found");
    return column;
  }
  async list(user: AccessUser, archived = false, scope = "all") {
    if (scope !== "all" && scope !== "mine") throw new BadRequestException("Invalid account scope");
    return this.db.accountBoardColumn.findMany({
      where: { ownerId: { in: visibleOwnerIds(user) } }, orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      select: { id: true, name: true, ownerId: true, owner: { select: { id: true, name: true } }, placements: {
        where: { company: { ...(scope === "mine" ? { ownerId: user.sub } : this.accountScope(user)), isArchived: archived } },
        select: { company: { select: { id: true, name: true, ownerId: true, phone: true, ownerName: true, owner: { select: { id: true, name: true } }, industry: true, city: true, state: true, country: true, regions: true, isArchived: true, lifecycleStage: true, parentCompanyId: true, createdAt: true, updatedAt: true } } },
      } },
    });
  }
  async create(value: unknown, user: AccessUser) {
    try { return await this.db.accountBoardColumn.create({ data: { ownerId: user.sub, ...this.name(value) } }); }
    catch (error) { if ((error as any).code === "P2002") throw new ConflictException("You already have a column with this name"); throw error; }
  }
  async rename(id: string, value: unknown, user: AccessUser) {
    await this.column(this.db, id, user);
    try { return await this.db.accountBoardColumn.update({ where: { id }, data: this.name(value) }); }
    catch (error) { if ((error as any).code === "P2002") throw new ConflictException("This creator already has a column with this name"); throw error; }
  }
  async move(companyId: string, targetColumnId: unknown, sourceColumnId: unknown, user: AccessUser) {
    if ((targetColumnId != null && typeof targetColumnId !== "string") || (sourceColumnId != null && typeof sourceColumnId !== "string")) throw new BadRequestException("Invalid column ID");
    if (!targetColumnId && !sourceColumnId) throw new BadRequestException("A source or target column is required");
    return this.db.$transaction(async (db: any) => {
      const source = sourceColumnId ? await this.column(db, sourceColumnId as string, user) : null;
      const target = targetColumnId ? await this.column(db, targetColumnId as string, user) : null;
      const company = await db.company.findFirst({ where: { id: companyId, isArchived: false, ...this.accountScope(user) }, select: { id: true } });
      if (!company) throw new NotFoundException("Account not found");
      if (source) await db.accountBoardPlacement.deleteMany({ where: { columnId: source.id, companyId } });
      if (target) await db.accountBoardPlacement.upsert({ where: { ownerId_companyId: { ownerId: target.ownerId, companyId } }, create: { ownerId: target.ownerId, companyId, columnId: target.id }, update: { columnId: target.id } });
      return { success: true };
    });
  }
  async importLegacy(body: { columns?: unknown; placements?: unknown }, user: AccessUser) {
    if (!Array.isArray(body.columns) || body.columns.length > 100 || !body.placements || typeof body.placements !== "object" || Array.isArray(body.placements)) throw new BadRequestException("Invalid legacy board");
    const names = body.columns.map((name) => this.name(name));
    const entries = Object.entries(body.placements);
    if (entries.length > 10000) throw new BadRequestException("Too many placements");
    try { return await this.db.$transaction(async (db: any) => {
      const key = `account-board-import:${user.sub}`;
      if (await db.setting.findUnique({ where: { key } })) return { imported: false };
      // Claim the import first; a concurrent import rolls back on the unique key.
      await db.setting.create({ data: { key, value: true } });
      const columns = new Map<string, string>();
      for (const name of names) {
        const column = await db.accountBoardColumn.upsert({ where: { ownerId_normalizedName: { ownerId: user.sub, normalizedName: name.normalizedName } }, create: { ownerId: user.sub, ...name }, update: {} });
        columns.set(name.normalizedName, column.id);
      }
      const accounts = await db.company.findMany({ where: { id: { in: entries.map(([id]) => id) }, ...this.accountScope(user) }, select: { id: true } });
      const allowed = new Set(accounts.map((account: any) => account.id));
      const placements = [];
      for (const [companyId, name] of entries) {
        const columnId = typeof name === "string" ? columns.get(name.trim().toLowerCase()) : undefined;
        if (columnId && allowed.has(companyId)) placements.push({ ownerId: user.sub, companyId, columnId });
      }
      if (placements.length) await db.accountBoardPlacement.createMany({ data: placements, skipDuplicates: true });
      return { imported: true };
    }, { maxWait: 10000, timeout: 60000 }); } catch (error) {
      if ((error as any).code === "P2002" && await this.db.setting.findUnique({ where: { key: `account-board-import:${user.sub}` } })) return { imported: false };
      throw error;
    }
  }
}
