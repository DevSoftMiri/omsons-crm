import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

/** A price row as the products page's CSV import sends it. */
type PriceRow = { sku?: unknown; price?: unknown; pack?: unknown; inStock?: unknown };

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}
  private readonly include = { variants: { orderBy: { sku: "asc" as const } } };
  private readonly fields = ["sku", "slug", "name", "category", "subcategory", "page", "descriptionHtml", "isArchived", "categories", "features", "images", "catalogueSeries", "capacity", "material", "standards", "specCards", "detailSections", "tags"];
  list(includeArchived = false) { return this.prisma.product.findMany({ where: { isArchived: includeArchived ? undefined : false }, include: this.include, orderBy: { name: "asc" } }); }
  async findOne(id: string) { const product = await this.prisma.product.findUnique({ where: { id }, include: this.include }); if (!product) throw new NotFoundException("Product not found"); return product; }
  async create(body: Record<string, unknown>) { return this.prisma.product.create({ data: this.data(body), include: this.include }).catch(this.mapConflict); }
  async update(id: string, body: Record<string, unknown>) { await this.findOne(id); return this.prisma.$transaction(async (tx) => { const data = this.data(body, true); if (body.variants !== undefined) { await tx.productVariant.deleteMany({ where: { productId: id } }); data.variants = { create: this.variants(body.variants) }; } return tx.product.update({ where: { id }, data, include: this.include }); }).catch(this.mapConflict); }
  async duplicate(id: string) { const source = await this.findOne(id); const suffix = `-COPY-${Date.now().toString(36).toUpperCase()}`; return this.prisma.product.create({ data: { sku: `${source.sku}${suffix}`, slug: `${source.slug}${suffix.toLowerCase()}`, name: `${source.name} Copy`, category: source.category, subcategory: source.subcategory, categories: source.categories as object, catalogueSeries: source.catalogueSeries, capacity: source.capacity, material: source.material, standards: source.standards, page: source.page, features: source.features as object, specCards: source.specCards as object, detailSections: source.detailSections as object, tags: source.tags as object, descriptionHtml: source.descriptionHtml, images: source.images as object, variants: { create: source.variants.map((v) => ({ sku: v.sku, name: v.name, slug: v.slug, specs: v.specs as object, specsText: v.specsText, pack: v.pack, price: v.price, priceLabel: v.priceLabel, priceBasis: v.priceBasis, inStock: v.inStock, images: v.images as object })) } }, include: this.include }).catch(this.mapConflict); }
  async archive(id: string) { await this.findOne(id); return this.prisma.product.update({ where: { id }, data: { isArchived: true }, include: this.include }); }
  async restore(id: string) { await this.findOne(id); return this.prisma.product.update({ where: { id }, data: { isArchived: false }, include: this.include }); }
  async toggleStock(id: string, variantId?: string) { await this.findOne(id); const variants = await this.prisma.productVariant.findMany({ where: variantId ? { id: variantId, productId: id } : { productId: id }, select: { id: true, inStock: true } }); if (variantId && !variants.length) throw new NotFoundException("Product variant not found"); await this.prisma.$transaction(variants.map((v) => this.prisma.productVariant.update({ where: { id: v.id }, data: { inStock: !v.inStock } }))); return this.findOne(id); }

  /**
   * Writes one variant's commercial fields.
   *
   * The catalogue is imported without prices, so a seller fills them in a cell
   * at a time on the Products page. Going through `update` would rewrite the
   * product's whole variant set — up to forty rows, and any price a colleague
   * saved in the meantime — for a single figure, so this touches one row and
   * accepts nothing but price, pack and stock.
   */
  async updateVariant(id: string, variantId: string, body: Record<string, unknown>) {
    const variant = await this.prisma.productVariant.findFirst({ where: { id: variantId, productId: id }, select: { id: true } });
    if (!variant) throw new NotFoundException("Product variant not found");
    const data: Record<string, unknown> = {};
    if (body.price !== undefined) {
      const price = this.price(body.price);
      data.price = price;
      // priceLabel is what the table, the CSV export and the quotation picker
      // read, so it never drifts from the number.
      data.priceLabel = price === null ? null : price.toFixed(2);
    }
    if (body.priceBasis !== undefined) data.priceBasis = body.priceBasis === null || body.priceBasis === "" ? null : String(body.priceBasis);
    if (body.pack !== undefined) data.pack = this.pack(body.pack);
    if (body.inStock !== undefined) data.inStock = Boolean(body.inStock);
    if (!Object.keys(data).length) throw new BadRequestException("Nothing to update: send price, priceBasis, pack or inStock");
    await this.prisma.productVariant.update({ where: { id: variantId }, data });
    return this.findOne(id);
  }

  /**
   * Fills in prices in bulk from the Products page's CSV round-trip.
   *
   * Rows are matched on the catalogue number. Since a catalogue number is only
   * unique within a listing — 2412.100.01 sits under both the Class A and the
   * Class B cylinder — a number that matches two variants is reported back as
   * ambiguous rather than guessed at, and nothing is written for it.
   */
  async setPrices(rows: unknown) {
    if (!Array.isArray(rows) || !rows.length) throw new BadRequestException("Send a non-empty list of price rows");
    if (rows.length > 20000) throw new BadRequestException("Too many rows in one import");
    const wanted = new Map<string, PriceRow>();
    let skippedBlankRows = 0;
    for (const row of rows as PriceRow[]) {
      const sku = typeof row?.sku === "string" ? row.sku.trim() : "";
      if (!sku) { skippedBlankRows += 1; continue; }
      wanted.set(sku, row);
    }
    if (!wanted.size) throw new BadRequestException("No catalogue numbers in the import");
    const variants = await this.prisma.productVariant.findMany({ where: { sku: { in: [...wanted.keys()] } }, select: { id: true, sku: true } });
    const bySku = new Map<string, string[]>();
    for (const variant of variants) bySku.set(variant.sku, [...(bySku.get(variant.sku) ?? []), variant.id]);
    const unmatched: string[] = [];
    const ambiguous: string[] = [];
    const writes: Array<{ id: string; data: Record<string, unknown> }> = [];
    for (const [sku, row] of wanted) {
      const ids = bySku.get(sku) ?? [];
      if (!ids.length) { unmatched.push(sku); continue; }
      if (ids.length > 1) { ambiguous.push(sku); continue; }
      const data: Record<string, unknown> = {};
      if (row.price !== undefined) { const price = this.price(row.price); data.price = price; data.priceLabel = price === null ? null : price.toFixed(2); }
      if (row.pack !== undefined) data.pack = this.pack(row.pack);
      if (row.inStock !== undefined) data.inStock = Boolean(row.inStock);
      if (Object.keys(data).length) writes.push({ id: ids[0], data });
    }
    await this.prisma.$transaction(writes.map((write) => this.prisma.productVariant.update({ where: { id: write.id }, data: write.data })));
    return { updated: writes.length, unmatched, ambiguous, skippedBlankRows };
  }

  /** A price, or null for a blank cell. Rejects anything that is not a number. */
  private price(value: unknown): number | null {
    if (value === null || value === undefined || value === "") return null;
    const price = Number(String(value).replace(/[, ₹]/g, ""));
    if (!Number.isFinite(price) || price < 0) throw new BadRequestException(`"${String(value)}" is not a valid price`);
    return Math.round(price * 100) / 100;
  }

  /** A pack quantity, or null for a blank cell. */
  private pack(value: unknown): number | null {
    if (value === null || value === undefined || value === "") return null;
    const pack = Number(value);
    if (!Number.isInteger(pack) || pack < 1) throw new BadRequestException(`"${String(value)}" is not a valid pack quantity`);
    return pack;
  }

  private data(body: Record<string, unknown>, partial = false): any { if (!partial && (typeof body.name !== "string" || !body.name.trim())) throw new BadRequestException("Product name is required"); if (!partial && (typeof body.sku !== "string" || !body.sku.trim())) throw new BadRequestException("Product SKU is required"); const data: any = {}; for (const key of this.fields) if (body[key] !== undefined) data[key] = body[key]; if (!partial && body.variants !== undefined) data.variants = { create: this.variants(body.variants) }; return data; }
  private variants(value: unknown): any[] { if (!Array.isArray(value) || !value.length) throw new BadRequestException("At least one product variant is required"); return value.map((v: any) => { if (!v?.sku || !v?.name) throw new BadRequestException("Variant name and SKU are required"); const price = this.price(v.price); return { sku: String(v.sku), name: String(v.name), slug: v.slug ? String(v.slug) : null, specs: v.specs || {}, specsText: v.specsText || null, pack: this.pack(v.pack), price, priceLabel: price === null ? (v.priceLabel || null) : price.toFixed(2), priceBasis: v.priceBasis || null, inStock: v.inStock === undefined ? true : Boolean(v.inStock), images: v.images || [] }; }); }
  private mapConflict(error: { code?: string }): never { if (error.code === "P2002") throw new ConflictException("A product with this SKU or slug already exists, or the same catalogue number is listed twice under one product"); throw error as never; }
}
