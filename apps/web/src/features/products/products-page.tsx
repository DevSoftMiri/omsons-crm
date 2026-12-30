"use client";

import { AppShell } from "@/components/layout/app-shell";
import { ProductImage, variantImage } from "@/components/ui/product-image";
import {
  ChevronDown,
  ChevronRight,
  Check,
  Download,
  Filter,
  Grid2X2,
  Plus,
  Search,
  SlidersHorizontal,
  Upload,
  X,
  MoreVertical,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { currencySymbol, formatMoney } from "@/lib/currency";

type Variant = {
  id: string;
  sku: string;
  name: string;
  specs?: Record<string, string>;
  specsText?: string;
  pack?: number;
  price?: number;
  /** The currency the price is quoted in; the catalogue list is in USD. */
  currency?: string;
  priceLabel?: string;
  inStock?: boolean;
  images?: string[];
};
type SpecCard = { label: string; value: string };
type Product = {
  id: string;
  sku: string;
  slug: string;
  name: string;
  category?: string;
  subcategory?: string | null;
  categories?: string[];
  catalogueSeries?: string | null;
  capacity?: string | null;
  material?: string | null;
  standards?: string | null;
  page?: number;
  features?: string[];
  specCards?: SpecCard[];
  tags?: string[];
  descriptionHtml?: string;
  images?: string[];
  isArchived?: boolean;
  variants?: Variant[];
};
type StockStatus = "all" | "in-stock" | "out-of-stock";
type PriceRange =
  "any" | "band-1" | "band-2" | "band-3" | "band-4";
type SortField = "name" | "sku" | "category" | "price" | "variants" | "stock";
type AdvancedFilters = {
  name: string;
  sku: string;
  category: string;
  subcategory: string;
  minPrice: string;
  maxPrice: string;
  minVariants: string;
  pack: string;
  stock: "any" | "in-stock" | "out-of-stock";
  specKey: string;
  specValue: string;
};
const emptyAdvanced: AdvancedFilters = {
  name: "",
  sku: "",
  category: "",
  subcategory: "",
  minPrice: "",
  maxPrice: "",
  minVariants: "",
  pack: "",
  stock: "any",
  specKey: "",
  specValue: "",
};
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"all" | "in-stock" | "out-of-stock">("all");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [category, setCategory] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [stockStatus, setStockStatus] = useState<StockStatus>("all");
  const [priceRange, setPriceRange] = useState<PriceRange>("any");
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [advanced, setAdvanced] = useState<AdvancedFilters>(emptyAdvanced);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [showFilterBar, setShowFilterBar] = useState(false);
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [importOpen, setImportOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [actionProduct, setActionProduct] = useState<string | null>(null);
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>(
    {
      product: true,
      sku: true,
      category: true,
      variants: true,
      price: true,
      stock: true,
      actions: true,
    },
  );
  const toolbarRef = useRef<HTMLElement>(null);

  // The catalogue is 740-odd listings with 7,000-odd catalogue numbers, so it is
  // fetched once - archived and active together - and the Archived toggle just
  // changes which of them this page shows.
  const loadProducts = () => {
    fetch(`${API_URL}/products?archived=true`)
      .then((response) => { if (!response.ok) throw new Error("Products API unavailable"); return response.json(); })
      .then((data: Product[]) => { if (!Array.isArray(data)) throw new Error("Invalid products response"); setProducts(data); setLoadError(""); })
      .catch(() => { setProducts([]); setLoadError("The catalogue could not be loaded. Check that the API is running."); });
  };
  useEffect(loadProducts, []);
  const productAction = async (product: Product, action: string, variantId?: string) => {
    if (actionProduct) return;
    setActionProduct(product.id);
    try {
      if (action === "archive" && !window.confirm(`Archive ${product.name}?`)) return;
      const path = action === "duplicate" ? `${API_URL}/products/${product.id}/duplicate` : action === "archive" || action === "restore" ? `${API_URL}/products/${product.id}/${action}` : `${API_URL}/products/${product.id}/stock`;
      const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": crypto.randomUUID() }, body: JSON.stringify(variantId ? { variantId } : {}) });
      if (!response.ok) throw new Error("Product action failed");
      const result = await response.json();
      if (action === "duplicate") setProducts((current) => [result, ...current]);
      else if (action === "archive") setProducts((current) => current.filter((item) => item.id !== product.id));
      else if (action === "restore") setProducts((current) => current.filter((item) => item.id !== product.id));
      else setProducts((current) => current.map((item) => item.id === product.id ? result : item));
    } finally { setActionProduct(null); }
  };
  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (
        toolbarRef.current &&
        !toolbarRef.current.contains(event.target as Node)
      )
        setOpenMenu(null);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  const categories = useMemo(
    () =>
      Array.from(
        new Set(
          products
            .map((product) => product.category)
            .filter((item): item is string => Boolean(item)),
        ),
      ).sort(),
    [products],
  );
  // The catalogue's real navigation is its 88 subcategories; the list narrows to
  // the chosen parent category so it stays usable.
  const subcategories = useMemo(
    () =>
      Array.from(
        new Set(
          products
            .filter((product) => !category || product.category === category)
            .map((product) => product.subcategory)
            .filter((item): item is string => Boolean(item)),
        ),
      ).sort(),
    [products, category],
  );
  /**
   * The lowest price among a product's variants, or null when none of them has
   * been priced yet. Null means "no price", not "free" and not "infinitely
   * expensive", so a price filter must let it through rather than hide it.
   */
  const productPrice = (product: Product): number | null => {
    const prices = (product.variants ?? [])
      .map((variant) => variant.price ?? (variant.priceLabel ? Number(variant.priceLabel) : null))
      .filter((price): price is number => price !== null && Number.isFinite(price));
    return prices.length ? Math.min(...prices) : null;
  };
  /** The currency of the variants that carry a price; the catalogue is single-currency. */
  const productCurrency = (product: Product) =>
    (product.variants ?? []).find((variant) => variant.price != null)?.currency ?? "USD";
  const productInStock = (product: Product) =>
    product.variants?.some((variant) => variant.inStock) ?? false;
  const filtered = products
    .filter((product) => {
      const query = search.trim().toLowerCase();
      // Sellers search by catalogue number far more often than by name, so the
      // variants' catalogue numbers are searchable too.
      const matchesSearch =
        !query ||
        `${product.name} ${product.sku} ${product.category ?? ""} ${product.subcategory ?? ""}`
          .toLowerCase()
          .includes(query) ||
        (product.variants ?? []).some((variant) =>
          variant.sku.toLowerCase().includes(query),
        );
      const inStock = productInStock(product);
      const price = productPrice(product);
      const specs =
        product.variants?.flatMap((variant) =>
          Object.entries(variant.specs ?? {}),
        ) ?? [];
      const priceMatches =
        priceRange === "any" ||
        price === null ||
        (priceRange === "band-1"
          ? price < 50
          : priceRange === "band-2"
            ? price >= 50 && price <= 250
            : priceRange === "band-3"
              ? price > 250 && price <= 1000
              : price > 1000);
      const advancedMatches =
        (!advanced.name ||
          product.name.toLowerCase().includes(advanced.name.toLowerCase())) &&
        (!advanced.sku ||
          product.sku.toLowerCase().includes(advanced.sku.toLowerCase())) &&
        (!advanced.category || product.category === advanced.category) &&
        (!advanced.subcategory || product.subcategory === advanced.subcategory) &&
        (!advanced.minPrice || price === null || price >= Number(advanced.minPrice)) &&
        (!advanced.maxPrice || price === null || price <= Number(advanced.maxPrice)) &&
        (!advanced.minVariants ||
          (product.variants?.length ?? 0) >= Number(advanced.minVariants)) &&
        (!advanced.pack ||
          product.variants?.some(
            (variant) => variant.pack === Number(advanced.pack),
          )) &&
        (advanced.stock === "any" ||
          (advanced.stock === "in-stock" ? inStock : !inStock)) &&
        (!advanced.specKey ||
          specs.some(
            ([key, value]) =>
              key === advanced.specKey &&
              (!advanced.specValue ||
                value.toLowerCase().includes(advanced.specValue.toLowerCase())),
          ));
      return (
        Boolean(product.isArchived) === showArchived &&
        matchesSearch &&
        (!category || product.category === category) &&
        (!subcategory || product.subcategory === subcategory) &&
        (tab === "all" || (tab === "in-stock" ? inStock : !inStock)) &&
        (stockStatus === "all" ||
          (stockStatus === "in-stock" ? inStock : !inStock)) &&
        priceMatches &&
        advancedMatches
      );
    })
    .sort((left, right) => {
      const a =
        sortField === "name"
          ? left.name
          : sortField === "sku"
            ? left.sku
            : sortField === "category"
              ? (left.category ?? "")
              : sortField === "price"
                ? (productPrice(left) ?? Number.POSITIVE_INFINITY)
                : sortField === "variants"
                  ? (left.variants?.length ?? 0)
                  : productInStock(left)
                    ? 1
                    : 0;
      const b =
        sortField === "name"
          ? right.name
          : sortField === "sku"
            ? right.sku
            : sortField === "category"
              ? (right.category ?? "")
              : sortField === "price"
                ? (productPrice(right) ?? Number.POSITIVE_INFINITY)
                : sortField === "variants"
                  ? (right.variants?.length ?? 0)
                  : productInStock(right)
                    ? 1
                    : 0;
      const result =
        typeof a === "number" && typeof b === "number"
          ? a - b
          : String(a).localeCompare(String(b), undefined, {
              numeric: true,
              sensitivity: "base",
            });
      return sortDirection === "asc" ? result : -result;
    });
  const toggle = (id: string) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const money = (product: Product) => {
    const price = productPrice(product);
    if (price === null) return null;
    // Prices are stored in the currency the supplier quoted, so the symbol and
    // the digit grouping follow the record rather than being assumed.
    return formatMoney(price, productCurrency(product));
  };
  return (
    <AppShell>
      <main
        ref={toolbarRef}
        className="rounded-[14px] border border-[#dbe4ed] bg-white p-4 shadow-sm"
      >
        <div className="flex flex-col gap-3 border-b border-[#dbe4ed] pb-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="flex items-center gap-3 text-2xl font-bold text-[#172b4d]">
              Products{" "}
              <span className="grid h-7 min-w-7 place-items-center rounded-full border border-[#dbe4ed] bg-[#f4f7fa] px-2 text-xs font-medium text-[#718096]">
                {filtered.length}
              </span>
            </h1>
            <p className="text-sm text-[#718096]">
              Manage your catalog, specifications and variants. Prices are
              entered here — type one into any catalogue number below, or fill
              them in bulk with Export and Import.
            </p>
          </div>
          <div className="flex gap-2">
            <button className={`rounded-md border px-4 py-2 text-sm font-semibold ${showArchived ? "border-[#ff5c35] bg-[#fff1eb] text-[#b84326]" : "border-[#b8c5d1]"}`} onClick={() => setShowArchived((value) => !value)} type="button">{showArchived ? "Active products" : "Archived products"}</button>
            <button
              className="inline-flex items-center gap-2 rounded-md border border-[#b8c5d1] px-4 py-2 text-sm font-semibold"
              onClick={() => setImportOpen(true)}
              type="button"
            >
              <Upload className="h-4 w-4" />
              Import prices
            </button>
            <button
              className="inline-flex items-center gap-2 rounded-md bg-[#ff5c35] px-4 py-2 text-sm font-semibold text-white"
              type="button"
              onClick={() => setAddProductOpen(true)}
            >
              <Plus className="h-4 w-4" />
              Add product
            </button>
          </div>
        </div>
        <div className="relative flex items-center justify-between gap-5 border-b border-[#dbe4ed] py-3">
          <div className="flex min-w-0 items-center gap-4">
            <span className="shrink-0 text-sm font-semibold text-[#ff5c35]">
              All products
            </span>
            <label className="flex h-10 w-[min(360px,55vw)] min-w-[220px] items-center gap-2 rounded-lg border border-[#b8c5d1] px-3 text-[#718096]">
              <Search className="h-4 w-4" />
              <input
                className="min-w-0 flex-1 text-sm outline-none"
                placeholder="Search by name or SKU..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <button
              className={`inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-semibold ${
                showFilterBar
                  ? "border-[#ff5c35] bg-[#fff8f5] text-[#d94d2c]"
                  : "border-[#b8c5d1] bg-white text-[#172b4d]"
              }`}
              onClick={() => {
                setShowFilterBar((visible) => !visible);
                setOpenMenu(null);
              }}
              type="button"
              aria-expanded={showFilterBar}
            >
              <Filter className="h-4 w-4" />
              Filters
              <ChevronDown
                className={`h-4 w-4 transition-transform ${showFilterBar ? "rotate-180" : ""}`}
              />
            </button>
          </div>
          <div className="hidden shrink-0 gap-2 pb-1 md:flex">
            <button
              className="inline-flex items-center gap-2 rounded-md border border-[#b8c5d1] px-4 py-2 text-sm font-semibold"
              onClick={() =>
                setOpenMenu(openMenu === "columns" ? null : "columns")
              }
              type="button"
            >
              <Grid2X2 className="h-4 w-4" />
              Columns
            </button>
            <button
              className="inline-flex items-center gap-2 rounded-md border border-[#b8c5d1] px-4 py-2 text-sm font-semibold"
              onClick={() => downloadProductsCsv(filtered)}
              type="button"
            >
              <Download className="h-4 w-4" />
              Export
            </button>
          </div>
          {openMenu === "columns" ? (
            <ColumnsMenu
              columns={visibleColumns}
              setColumns={setVisibleColumns}
              onClose={() => setOpenMenu(null)}
            />
          ) : null}
        </div>
        {showFilterBar ? (
          <div className="flex flex-wrap items-center gap-2 border-b border-[#dbe4ed] py-4">
            <select
              className="h-10 rounded-lg border border-[#b8c5d1] bg-white px-3 text-sm"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setSubcategory("");
              }}
            >
              <option value="">Category</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <select
              className="h-10 rounded-lg border border-[#b8c5d1] bg-white px-3 text-sm"
              value={subcategory}
              onChange={(event) => setSubcategory(event.target.value)}
            >
              <option value="">Subcategory</option>
              {subcategories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <div className="relative">
              <ToolbarButton
                active={stockStatus !== "all"}
                label={
                  stockStatus === "all"
                    ? "Stock status"
                    : stockStatus === "in-stock"
                      ? "In stock"
                      : "Out of stock"
                }
                open={openMenu === "stock"}
                onClick={() =>
                  setOpenMenu(openMenu === "stock" ? null : "stock")
                }
              />
              {openMenu === "stock" ? (
                <ChoiceMenu
                  title="Stock status"
                  options={[
                    ["all", "All products"],
                    ["in-stock", "In stock"],
                    ["out-of-stock", "Out of stock"],
                  ]}
                  value={stockStatus}
                  onChange={(value) => {
                    setStockStatus(value as StockStatus);
                    setOpenMenu(null);
                  }}
                />
              ) : null}
            </div>
            <div className="relative">
              <ToolbarButton
                active={priceRange !== "any"}
                label={
                  priceRange === "any"
                    ? "Price range"
                    : priceRange === "band-1"
                      ? "Under $50"
                      : priceRange === "band-2"
                        ? "$50–$250"
                        : priceRange === "band-3"
                          ? "$250–$1,000"
                          : "Above $1,000"
                }
                open={openMenu === "price"}
                onClick={() =>
                  setOpenMenu(openMenu === "price" ? null : "price")
                }
              />
              {openMenu === "price" ? (
                <ChoiceMenu
                  title="Price range"
                  options={[
                    ["any", "Any price"],
                    ["band-1", "Under $50"],
                    ["band-2", "$50–$250"],
                    ["band-3", "$250–$1,000"],
                    ["band-4", "Above $1,000"],
                  ]}
                  value={priceRange}
                  onChange={(value) => {
                    setPriceRange(value as PriceRange);
                    setOpenMenu(null);
                  }}
                />
              ) : null}
            </div>
            <div className="relative">
              <ToolbarButton
                icon={<SlidersHorizontal className="h-4 w-4" />}
                active={sortField !== "name" || sortDirection !== "asc"}
                label="Sort by"
                open={openMenu === "sort"}
                onClick={() => setOpenMenu(openMenu === "sort" ? null : "sort")}
              />
              {openMenu === "sort" ? (
                <SortMenu
                  field={sortField}
                  direction={sortDirection}
                  onChange={(field, direction) => {
                    setSortField(field);
                    setSortDirection(direction);
                    setOpenMenu(null);
                  }}
                />
              ) : null}
            </div>
            <div className="relative">
              <button
                className="inline-flex h-10 items-center gap-2 px-2 text-sm font-semibold text-[#ff5c35]"
                type="button"
                onClick={() =>
                  setOpenMenu(openMenu === "advanced" ? null : "advanced")
                }
              >
                <SlidersHorizontal className="h-4 w-4" />
                Advanced filters
              </button>
              {openMenu === "advanced" ? (
                <AdvancedMenu
                  filters={advanced}
                  setFilters={setAdvanced}
                  categories={categories}
                  subcategories={subcategories}
                  clear={() => setAdvanced(emptyAdvanced)}
                />
              ) : null}
            </div>
          </div>
        ) : null}
        <ActiveChips
          filters={advanced}
          setFilters={setAdvanced}
          category={category}
          setCategory={setCategory}
          subcategory={subcategory}
          setSubcategory={setSubcategory}
          stockStatus={stockStatus}
          setStockStatus={setStockStatus}
          priceRange={priceRange}
          setPriceRange={setPriceRange}
        />
        <div className="mt-3 overflow-x-auto rounded-lg border border-[#dbe4ed]">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="bg-[#f7f9fb] text-[11px] uppercase text-[#718096]">
              <tr>
                <th className="w-12 px-3 py-3" />
                <th className="px-3 py-3">Product</th>
                <th className="px-3 py-3">SKU</th>
                <th className="px-3 py-3">Category</th>
                <th className="px-3 py-3">Variants</th>
                <th className="px-3 py-3">Price / pack</th>
                <th className="px-3 py-3">Stock</th>
                <th className="px-3 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <ProductRow
                  key={product.id}
                  product={product}
                  open={expanded.has(product.id)}
                  onToggle={() => toggle(product.id)}
                  money={money(product)}
                  archived={showArchived}
                  busy={actionProduct === product.id}
                  onEdit={() => setEditingProduct(product)}
                  onAction={(action, variantId) => void productAction(product, action, variantId)}
                  onVariantSaved={(saved) =>
                    setProducts((current) =>
                      current.map((item) => (item.id === saved.id ? saved : item)),
                    )
                  }
                />
              ))}
            </tbody>
          </table>
          {!filtered.length ? (
            <div className="p-12 text-center text-sm text-[#718096]">
              {loadError || "No products found."}
            </div>
          ) : null}
        </div>
        <div className="flex items-center justify-between py-4 text-sm text-[#718096]">
          <span>
            {filtered.length} product{filtered.length === 1 ? "" : "s"} ·{" "}
            {filtered.reduce(
              (sum, product) => sum + (product.variants?.length ?? 0),
              0,
            )}{" "}
            variants
          </span>
          <span>
            {filtered.reduce(
              (sum, product) =>
                sum +
                (product.variants ?? []).filter(
                  (variant) => variant.price == null && !variant.priceLabel,
                ).length,
              0,
            )}{" "}
            awaiting a price
          </span>
        </div>
      </main>
      {addProductOpen ? (
        <AddProductModal
          categories={categories}
          onClose={() => setAddProductOpen(false)}
          onCreate={(product) => {
            setProducts((current) => [product, ...current]);
            setAddProductOpen(false);
          }}
        />
      ) : null}
      {importOpen ? (
        <ImportPricesModal
          onClose={() => setImportOpen(false)}
          onImported={loadProducts}
        />
      ) : null}
      {editingProduct ? (
        <EditProductModal
          product={editingProduct}
          onClose={() => setEditingProduct(null)}
          onSaved={(saved) => {
            setProducts((current) => current.map((item) => (item.id === saved.id ? saved : item)));
            setEditingProduct(null);
          }}
          onVariantSaved={(saved) =>
            setProducts((current) => current.map((item) => (item.id === saved.id ? saved : item)))
          }
        />
      ) : null}
    </AppShell>
  );
}

/**
 * Renames a listing and re-files it under a category.
 *
 * It deliberately does not send the variant list: the product endpoint replaces
 * every catalogue number when it is given one, which would discard the ids and
 * overwrite any price entered since the dialog was opened. Prices are saved
 * here one box at a time, through the single-variant endpoint.
 */
function EditProductModal({
  product,
  onClose,
  onSaved,
  onVariantSaved,
}: {
  product: Product;
  onClose: () => void;
  onSaved: (product: Product) => void;
  onVariantSaved: (product: Product) => void;
}) {
  const [name, setName] = useState(product.name);
  const [category, setCategory] = useState(product.category ?? "");
  const [image, setImage] = useState(product.images?.[0] ?? "");
  const [variants, setVariants] = useState<Variant[]>(product.variants ?? []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving || !name.trim()) return;
    setSaving(true);
    setError("");
    try {
      // `images` is the whole gallery, so the rest of it is kept and only the
      // first picture - the one every screen shows - is replaced.
      const images = [image.trim(), ...(product.images ?? []).slice(1)].filter(Boolean);
      const response = await fetch(`${API_URL}/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "Idempotency-Key": crypto.randomUUID() },
        body: JSON.stringify({ name: name.trim(), category: category.trim() || null, images }),
      });
      if (!response.ok) throw new Error("Unable to update product");
      onSaved(await response.json());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to update product");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-[#172235]/45 p-4">
      <form className="w-full max-w-lg rounded-xl bg-white p-6 shadow-2xl" onSubmit={save}>
        <h2 className="mb-4 text-xl font-bold">Edit product</h2>
        <label className="grid gap-1 text-sm font-semibold">
          Product name
          <input className="rounded-md border px-3 py-2" value={name} onChange={(event) => setName(event.target.value)} required />
        </label>
        <label className="mt-3 grid gap-1 text-sm font-semibold">
          Category
          <input className="rounded-md border px-3 py-2" value={category} onChange={(event) => setCategory(event.target.value)} />
        </label>
        <div className="mt-3 flex items-start gap-3">
          <ProductImage className="h-20 w-20 bg-white" src={image.trim() || null} alt={name} />
          <label className="grid flex-1 gap-1 text-sm font-semibold">
            Product picture
            <input
              className="rounded-md border px-3 py-2 font-normal"
              onChange={(event) => setImage(event.target.value)}
              placeholder="/catalogue/1206.100.jpg"
              value={image}
            />
            <span className="text-xs font-normal text-[#718096]">
              A catalogue picture served by the CRM, or a full https:// link. Leave blank to show the
              placeholder.
            </span>
          </label>
        </div>
        <h3 className="mt-5 font-bold">Catalogue numbers</h3>
        <p className="text-xs text-[#718096]">Each price saves on its own as you leave the box.</p>
        <div className="mt-2 max-h-56 overflow-auto rounded border">
          {variants.length ? (
            variants.map((variant) => (
              <div className="flex items-center justify-between gap-3 border-b px-3 py-2 text-sm" key={variant.id}>
                <span className="min-w-0">
                  <span className="font-semibold">{variant.sku}</span>
                  {variant.specsText ? (
                    <span className="block truncate text-xs text-[#718096]">{variant.specsText}</span>
                  ) : null}
                  {variant.specs?.hsCode ? (
                    <span className="block truncate text-xs text-[#718096]">
                      HS Code: {variant.specs.hsCode}
                    </span>
                  ) : null}
                </span>
                <VariantPriceInput
                  productId={product.id}
                  variant={variant}
                  onSaved={(saved) => {
                    setVariants(saved.variants ?? []);
                    onVariantSaved(saved);
                  }}
                />
              </div>
            ))
          ) : (
            <p className="px-3 py-4 text-sm text-[#718096]">This product has no catalogue numbers.</p>
          )}
        </div>
        {error ? <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-[#b42318]">{error}</p> : null}
        <div className="mt-5 flex justify-end gap-2">
          <button className="rounded border px-4 py-2" onClick={onClose} type="button">Cancel</button>
          <button className="rounded bg-[#006b70] px-4 py-2 font-semibold text-white" disabled={saving} type="submit">
            {saving ? "Saving..." : "Save product"}
          </button>
        </div>
      </form>
    </div>
  );
}

function AddProductModal({
  categories,
  onClose,
  onCreate,
}: {
  categories: string[];
  onClose: () => void;
  onCreate: (product: Product) => void;
}) {
  const [form, setForm] = useState({
    name: "",
    sku: "",
    category: categories[0] ?? "",
    image: "",
    variantSku: "",
    pack: "",
    price: "",
    size: "",
    microRating: "",
    inStock: "true",
  });
  const update = (field: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const slug = `${form.name}-${form.sku}`
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const variantSku = form.variantSku.trim() || `${form.sku}-001`;
    // No picture means no picture: the placeholder icon is honest, where the
    // company logo standing in for one is not - it would then be what the
    // quotation product picker shows for this product.
    const images = form.image.trim() ? [form.image.trim()] : [];
    onCreate({
      id: form.sku.trim(),
      sku: form.sku.trim(),
      slug,
      name: form.name.trim(),
      category: form.category,
      categories: form.category ? [form.category] : [],
      images,
      variants: [
        {
          id: variantSku,
          sku: variantSku,
          name: `${form.name.trim()} - ${variantSku}`,
          specs: {
            ...(form.size ? { "Size/Dia (mm)": form.size } : {}),
            ...(form.microRating
              ? { "Micro Rating (µm)": form.microRating }
              : {}),
          },
          pack: form.pack ? Number(form.pack) : undefined,
          price: form.price ? Number(form.price) : undefined,
          priceLabel: form.price || undefined,
          inStock: form.inStock === "true",
          images: [],
        },
      ],
    });
  };

  const fieldClass =
    "mt-1 h-10 w-full rounded-md border border-[#cbd6e2] px-3 text-sm font-normal outline-none focus:border-[#006b70]";
  return (
    <div
      className="fixed inset-0 z-[90] grid place-items-center bg-[#111827]/45 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="presentation"
    >
      <form
        className="max-h-[90vh] w-full max-w-[680px] overflow-y-auto rounded-xl bg-white shadow-2xl"
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-label="Add product"
      >
        <div className="flex items-center justify-between border-b border-[#dbe4ed] px-6 py-3">
          <div>
            <h2 className="text-xl font-bold text-[#213343]">Add product</h2>
            <p className="text-sm text-[#718096]">
              Add a product and its first variant to your catalog.
            </p>
          </div>
          <button
            className="rounded-md p-2 text-[#516f90] hover:bg-[#f2f7fa]"
            onClick={onClose}
            type="button"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="grid gap-4 p-5 sm:grid-cols-[100px_1fr]">
          <ProductImage
            className="h-24 w-24 border-[#dbe4ed] p-2"
            fallbackClassName="h-7 w-7 text-[#c3d0dd]"
            src={form.image.trim() || null}
            alt={form.name}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm font-semibold sm:col-span-2">
              Product name
              <input
                className={fieldClass}
                required
                value={form.name}
                onChange={(event) => update("name", event.target.value)}
                placeholder="e.g. Nylon Syringe Filters, Sterile"
              />
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              SKU
              <input
                className={fieldClass}
                required
                value={form.sku}
                onChange={(event) => update("sku", event.target.value)}
                placeholder="e.g. OM260"
              />
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              Category
              <select
                className={fieldClass}
                value={form.category}
                onChange={(event) => update("category", event.target.value)}
              >
                <option value="">Select category</option>
                {categories.map((item) => (
                  <option key={item}>{item}</option>
                ))}
                <option value="Other">Other</option>
              </select>
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              Product picture
              <input
                className={fieldClass}
                value={form.image}
                onChange={(event) => update("image", event.target.value)}
                placeholder="/catalogue/1206.100.jpg"
              />
            </label>
          </div>
        </div>
        <div className="border-t border-[#dbe4ed] px-5 py-4">
          <h3 className="font-bold text-[#213343]">First variant</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm font-semibold">
              Variant SKU
              <input
                className={fieldClass}
                value={form.variantSku}
                onChange={(event) => update("variantSku", event.target.value)}
                placeholder="Optional"
              />
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              Pack quantity
              <input
                className={fieldClass}
                min="0"
                type="number"
                value={form.pack}
                onChange={(event) => update("pack", event.target.value)}
              />
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              Price / pack
              <input
                className={fieldClass}
                min="0"
                step="0.01"
                type="number"
                value={form.price}
                onChange={(event) => update("price", event.target.value)}
              />
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              Stock status
              <select
                className={fieldClass}
                value={form.inStock}
                onChange={(event) => update("inStock", event.target.value)}
              >
                <option value="true">In stock</option>
                <option value="false">Out of stock</option>
              </select>
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              Size / Dia (mm)
              <input
                className={fieldClass}
                value={form.size}
                onChange={(event) => update("size", event.target.value)}
              />
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              Micro Rating (µm)
              <input
                className={fieldClass}
                value={form.microRating}
                onChange={(event) => update("microRating", event.target.value)}
              />
            </label>
          </div>
        </div>
        <div className="flex justify-end gap-3 border-t border-[#dbe4ed] px-5 py-3">
          <button
            className="rounded-md border border-[#cbd6e2] px-4 py-2"
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="rounded-md bg-[#ff5c35] px-5 py-2 font-semibold text-white"
            type="submit"
          >
            Add product
          </button>
        </div>
      </form>
    </div>
  );
}

function ToolbarButton({
  icon,
  label,
  open,
  active,
  onClick,
}: {
  icon?: React.ReactNode;
  label: string;
  open?: boolean;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      className={`inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-semibold ${active || open ? "border-[#ff5c35] bg-[#fff8f5] text-[#d94d2c]" : "border-[#b8c5d1] bg-white"}`}
      type="button"
      onClick={onClick}
    >
      {icon}
      {label}
      <ChevronDown className="h-4 w-4" />
    </button>
  );
}
function ChoiceMenu({
  title,
  options,
  value,
  onChange,
}: {
  title: string;
  options: [string, string][];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="absolute left-0 top-11 z-50 w-56 rounded-xl border border-[#dbe4ed] bg-white p-2 shadow-xl">
      <p className="px-3 py-2 text-xs font-bold uppercase text-[#8293a6]">
        {title}
      </p>
      {options.map(([key, label]) => (
        <button
          className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-[#f7f9fb]"
          key={key}
          type="button"
          onClick={() => onChange(key)}
        >
          {label}
          {value === key ? <Check className="h-4 w-4 text-[#ff5c35]" /> : null}
        </button>
      ))}
    </div>
  );
}
function SortMenu({
  field,
  direction,
  onChange,
}: {
  field: SortField;
  direction: "asc" | "desc";
  onChange: (field: SortField, direction: "asc" | "desc") => void;
}) {
  return (
    <div className="absolute left-0 top-11 z-50 w-64 rounded-xl border border-[#dbe4ed] bg-white p-3 shadow-xl">
      <p className="mb-2 text-xs font-bold uppercase text-[#8293a6]">
        Sort products
      </p>
      <select
        className="h-10 w-full rounded-lg border border-[#b8c5d1] px-2 text-sm"
        value={field}
        onChange={(event) =>
          onChange(event.target.value as SortField, direction)
        }
      >
        <option value="name">Product name</option>
        <option value="sku">SKU</option>
        <option value="category">Category</option>
        <option value="price">Price</option>
        <option value="variants">Variant count</option>
        <option value="stock">Stock status</option>
      </select>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button
          className={`rounded-lg border px-2 py-2 text-sm ${direction === "asc" ? "border-[#ff5c35] bg-[#fff1eb]" : "border-[#dbe4ed]"}`}
          type="button"
          onClick={() => onChange(field, "asc")}
        >
          A → Z
        </button>
        <button
          className={`rounded-lg border px-2 py-2 text-sm ${direction === "desc" ? "border-[#ff5c35] bg-[#fff1eb]" : "border-[#dbe4ed]"}`}
          type="button"
          onClick={() => onChange(field, "desc")}
        >
          Z → A
        </button>
      </div>
    </div>
  );
}
function FilterMenu({
  category,
  setCategory,
  stockStatus,
  setStockStatus,
  priceRange,
  setPriceRange,
  categories,
  clear,
}: {
  category: string;
  setCategory: (value: string) => void;
  stockStatus: StockStatus;
  setStockStatus: (value: StockStatus) => void;
  priceRange: PriceRange;
  setPriceRange: (value: PriceRange) => void;
  categories: string[];
  clear: () => void;
}) {
  return (
    <div className="absolute left-0 top-11 z-50 w-64 rounded-xl border border-[#dbe4ed] bg-white p-3 shadow-xl">
      <p className="mb-2 text-xs font-bold uppercase text-[#8293a6]">Filters</p>
      <select
        className="mb-2 h-9 w-full rounded-lg border border-[#b8c5d1] px-2 text-sm"
        value={category}
        onChange={(event) => setCategory(event.target.value)}
      >
        <option value="">Any category</option>
        {categories.map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>
      <select
        className="mb-2 h-9 w-full rounded-lg border border-[#b8c5d1] px-2 text-sm"
        value={stockStatus}
        onChange={(event) => setStockStatus(event.target.value as StockStatus)}
      >
        <option value="all">Any stock status</option>
        <option value="in-stock">In stock</option>
        <option value="out-of-stock">Out of stock</option>
      </select>
      <select
        className="h-9 w-full rounded-lg border border-[#b8c5d1] px-2 text-sm"
        value={priceRange}
        onChange={(event) => setPriceRange(event.target.value as PriceRange)}
      >
        <option value="any">Any price</option>
        <option value="band-1">Under $50</option>
        <option value="band-2">$50–$250</option>
        <option value="band-3">$250–$1,000</option>
        <option value="band-4">Above $1,000</option>
      </select>
      <button
        className="mt-3 text-sm font-semibold text-[#ff5c35]"
        type="button"
        onClick={clear}
      >
        Clear all
      </button>
    </div>
  );
}
function AdvancedMenu({
  filters,
  setFilters,
  categories,
  subcategories,
  clear,
}: {
  filters: AdvancedFilters;
  setFilters: React.Dispatch<React.SetStateAction<AdvancedFilters>>;
  categories: string[];
  subcategories: string[];
  clear: () => void;
}) {
  const update = (key: keyof AdvancedFilters, value: string) =>
    setFilters((current) => ({ ...current, [key]: value }));
  return (
    <div className="absolute right-0 top-11 z-50 max-h-[min(520px,calc(100vh-140px))] w-[330px] overflow-y-auto rounded-xl border border-[#dbe4ed] bg-white p-4 shadow-xl">
      <div className="mb-3 flex items-center justify-between">
        <p className="font-bold">Advanced filters</p>
        <button
          className="text-sm text-[#ff5c35]"
          type="button"
          onClick={clear}
        >
          Clear
        </button>
      </div>
      <div className="grid gap-2 text-sm">
        <input
          className="h-9 rounded-lg border px-3"
          placeholder="Product name"
          value={filters.name}
          onChange={(event) => update("name", event.target.value)}
        />
        <input
          className="h-9 rounded-lg border px-3"
          placeholder="SKU"
          value={filters.sku}
          onChange={(event) => update("sku", event.target.value)}
        />
        <select
          className="h-9 rounded-lg border px-2"
          value={filters.category}
          onChange={(event) => update("category", event.target.value)}
        >
          <option value="">Any category</option>
          {categories.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <select
          className="h-9 rounded-lg border px-2"
          value={filters.subcategory}
          onChange={(event) => update("subcategory", event.target.value)}
        >
          <option value="">Any subcategory</option>
          {subcategories.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <div className="grid grid-cols-2 gap-2">
          <input
            className="h-9 rounded-lg border px-2"
            type="number"
            placeholder="Min price"
            value={filters.minPrice}
            onChange={(event) => update("minPrice", event.target.value)}
          />
          <input
            className="h-9 rounded-lg border px-2"
            type="number"
            placeholder="Max price"
            value={filters.maxPrice}
            onChange={(event) => update("maxPrice", event.target.value)}
          />
        </div>
        <input
          className="h-9 rounded-lg border px-3"
          type="number"
          placeholder="Minimum variants"
          value={filters.minVariants}
          onChange={(event) => update("minVariants", event.target.value)}
        />
        <input
          className="h-9 rounded-lg border px-3"
          type="number"
          placeholder="Pack quantity"
          value={filters.pack}
          onChange={(event) => update("pack", event.target.value)}
        />
        <select
          className="h-9 rounded-lg border px-2"
          value={filters.stock}
          onChange={(event) =>
            update("stock", event.target.value as AdvancedFilters["stock"])
          }
        >
          <option value="any">Any stock status</option>
          <option value="in-stock">In stock</option>
          <option value="out-of-stock">Out of stock</option>
        </select>
        <input
          className="h-9 rounded-lg border px-3"
          placeholder="Specification key (e.g. Micro Rating (µm))"
          value={filters.specKey}
          onChange={(event) => update("specKey", event.target.value)}
        />
        <input
          className="h-9 rounded-lg border px-3"
          placeholder="Specification value"
          value={filters.specValue}
          onChange={(event) => update("specValue", event.target.value)}
        />
      </div>
    </div>
  );
}
function ActiveChips({
  filters,
  setFilters,
  category,
  setCategory,
  subcategory,
  setSubcategory,
  stockStatus,
  setStockStatus,
  priceRange,
  setPriceRange,
}: {
  filters: AdvancedFilters;
  setFilters: React.Dispatch<React.SetStateAction<AdvancedFilters>>;
  category: string;
  setCategory: (value: string) => void;
  subcategory: string;
  setSubcategory: (value: string) => void;
  stockStatus: StockStatus;
  setStockStatus: (value: StockStatus) => void;
  priceRange: PriceRange;
  setPriceRange: (value: PriceRange) => void;
}) {
  // Advanced filters are keyed by their field name; the toolbar's own filters
  // get a "toolbar:" key so clearing one does not clear the advanced field of
  // the same name.
  const chips = Object.entries(filters).filter(
    ([, value]) => value && value !== "any",
  );
  if (category) chips.push(["toolbar:category", category]);
  if (subcategory) chips.push(["toolbar:subcategory", subcategory]);
  if (stockStatus !== "all") chips.push(["toolbar:stock", stockStatus]);
  if (priceRange !== "any") chips.push(["toolbar:price", priceRange]);
  return chips.length ? (
    <div className="flex flex-wrap gap-2 border-b border-[#dbe4ed] pb-3">
      {chips.map(([key, value]) => (
        <button
          className="inline-flex items-center gap-1 rounded-full border border-[#ffb8a5] bg-[#fff1eb] px-3 py-1 text-xs text-[#c24126]"
          key={`${key}-${value}`}
          type="button"
          onClick={() => {
            if (key === "toolbar:category") setCategory("");
            else if (key === "toolbar:subcategory") setSubcategory("");
            else if (key === "toolbar:stock") setStockStatus("all");
            else if (key === "toolbar:price") setPriceRange("any");
            else setFilters((current) => ({ ...current, [key]: "" }));
          }}
        >
          {key.replace("toolbar:", "")}: {String(value)}
          <X className="h-3 w-3" />
        </button>
      ))}
    </div>
  ) : null;
}

function ColumnsMenu({
  columns,
  setColumns,
}: {
  columns: Record<string, boolean>;
  setColumns: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  onClose: () => void;
}) {
  const labels: [string, string][] = [
    ["product", "Product"],
    ["sku", "SKU"],
    ["category", "Category"],
    ["variants", "Variants"],
    ["price", "Price / pack"],
    ["stock", "Stock"],
    ["actions", "Actions"],
  ];
  return (
    <div className="absolute right-0 top-11 z-50 w-56 rounded-xl border border-[#dbe4ed] bg-white p-3 shadow-xl">
      <p className="mb-2 text-xs font-bold uppercase text-[#8293a6]">
        Show columns
      </p>
      {labels.map(([key, label]) => (
        <button
          className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm hover:bg-[#f7f9fb]"
          key={key}
          type="button"
          onClick={() =>
            setColumns((current) => ({ ...current, [key]: !current[key] }))
          }
        >
          {columns[key] ? (
            <Check className="h-4 w-4 text-[#ff5c35]" />
          ) : (
            <span className="h-4 w-4" />
          )}
          {label}
        </button>
      ))}
    </div>
  );
}
/**
 * The price sheet.
 *
 * It is both the export and the import format: the Price column is blank for a
 * catalogue number nobody has priced yet, you fill it in in Excel, and Import
 * prices reads the same file back, matching rows on Cat. No. The Product, SKU,
 * Category and Specification columns are there to recognise the row by and are
 * ignored on the way back in.
 */
const PRICE_SHEET_COLUMNS = [
  "Product",
  "SKU",
  "Category",
  "Subcategory",
  "Cat. No.",
  "Specification",
  "HS Code",
  "Pack quantity",
  "Price",
  "Currency",
  "Stock",
] as const;

/**
 * Uploads a filled-in price sheet.
 *
 * The file is parsed in the browser and sent as rows, so the server never has
 * to know about CSV. Rows whose catalogue number is not in the catalogue, and
 * rows whose catalogue number is listed under two products, are reported back
 * rather than guessed at - 2412.100.01, for instance, sits under both the
 * Class A and the Class B cylinder.
 */
function ImportPricesModal({
  onClose,
  onImported,
}: {
  onClose: () => void;
  onImported: () => void;
}) {
  const [state, setState] = useState<"idle" | "working" | "done">("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    updated: number;
    unmatched: string[];
    ambiguous: string[];
    skippedBlankRows: number;
  } | null>(null);

  const upload = async (file: File) => {
    setState("working");
    setError("");
    setResult(null);
    try {
      const { rows, error: parseError } = parsePriceSheet(await file.text());
      if (parseError) throw new Error(parseError);
      const response = await fetch(`${API_URL}/products/variants/prices`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows }),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) throw new Error(body?.message || "The import failed.");
      setResult(body);
      setState("done");
      onImported();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The import failed.");
      setState("idle");
    }
  };

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-[#172235]/45 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold">Import prices</h2>
            <p className="mt-1 text-sm text-[#516f90]">
              Export the price sheet, fill in the Price column, then upload the
              same file here. Rows are matched on Cat. No.
            </p>
          </div>
          <button aria-label="Close" className="text-[#516f90]" onClick={onClose} type="button">
            <X className="h-5 w-5" />
          </button>
        </div>
        <label className="mt-5 grid cursor-pointer place-items-center gap-2 rounded-lg border-2 border-dashed border-[#b8c5d1] py-8 text-sm font-semibold text-[#516f90]">
          <Upload className="h-6 w-6" />
          {state === "working" ? "Importing…" : "Choose a price sheet (.csv)"}
          <input
            accept=".csv,text/csv"
            className="hidden"
            disabled={state === "working"}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void upload(file);
            }}
            type="file"
          />
        </label>
        {error ? <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-[#b42318]">{error}</p> : null}
        {result ? (
          <div className="mt-4 space-y-3 text-sm">
            <p className="rounded-md bg-[#effaf3] p-3 font-semibold text-[#16844b]">
              {result.updated} catalogue number{result.updated === 1 ? "" : "s"} updated.
            </p>
            {result.ambiguous.length ? (
              <div className="rounded-md bg-[#fff8e6] p-3 text-[#8a6100]">
                <p className="font-semibold">
                  {result.ambiguous.length} number{result.ambiguous.length === 1 ? " is" : "s are"} listed
                  under more than one product and {result.ambiguous.length === 1 ? "was" : "were"} left
                  alone — price {result.ambiguous.length === 1 ? "it" : "them"} in the table instead:
                </p>
                <p className="mt-1 break-words">{result.ambiguous.join(", ")}</p>
              </div>
            ) : null}
            {result.unmatched.length ? (
              <div className="rounded-md bg-[#fdf2f2] p-3 text-[#b42318]">
                <p className="font-semibold">
                  {result.unmatched.length} number{result.unmatched.length === 1 ? " is" : "s are"} not in
                  the catalogue:
                </p>
                <p className="mt-1 break-words">{result.unmatched.slice(0, 40).join(", ")}
                  {result.unmatched.length > 40 ? ` and ${result.unmatched.length - 40} more` : ""}</p>
              </div>
            ) : null}
            {result.skippedBlankRows ? (
              <p className="text-[#718096]">{result.skippedBlankRows} row(s) had no catalogue number and were skipped.</p>
            ) : null}
          </div>
        ) : null}
        <div className="mt-6 flex justify-end">
          <button className="rounded border px-4 py-2 text-sm font-semibold" onClick={onClose} type="button">
            {state === "done" ? "Done" : "Cancel"}
          </button>
        </div>
      </div>
    </div>
  );
}

function downloadProductsCsv(products: Product[]) {
  const rows = products.flatMap((product) =>
    (product.variants ?? []).map((variant) => [
      product.name,
      product.sku,
      product.category ?? "",
      product.subcategory ?? "",
      variant.sku,
      variant.specsText ?? "",
      variant.specs?.hsCode ?? "",
      variant.pack ?? "",
      variant.priceLabel ?? (variant.price != null ? String(variant.price) : ""),
      variant.currency ?? "USD",
      variant.inStock ? "In stock" : "Out of stock",
    ]),
  );
  const csv = `\uFEFF${[[...PRICE_SHEET_COLUMNS], ...rows].map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n")}`;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  link.download = "omsons-price-sheet.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

/** Splits one CSV line, honouring quoted fields and doubled quotes inside them. */
function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (quoted) {
      if (character === '"') {
        if (line[index + 1] === '"') { cell += '"'; index += 1; }
        else quoted = false;
      } else cell += character;
      continue;
    }
    if (character === '"') quoted = true;
    else if (character === ",") { cells.push(cell); cell = ""; }
    else cell += character;
  }
  cells.push(cell);
  return cells;
}

export type PriceSheetRow = { sku: string; price?: string; pack?: string; inStock?: boolean };

/**
 * Reads a filled-in price sheet. Only Cat. No., Price, Pack quantity and Stock
 * are read; a column that is absent leaves that field alone on the server.
 */
export function parsePriceSheet(csv: string): { rows: PriceSheetRow[]; error?: string } {
  const lines = csv.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) return { rows: [], error: "The file has a header but no rows." };
  const header = splitCsvLine(lines[0]).map((cell) => cell.trim().toLowerCase());
  const column = (...names: string[]) =>
    header.findIndex((cell) => names.includes(cell));
  const skuAt = column("cat. no.", "cat no.", "cat. no", "catalogue no.", "variant sku", "sku");
  if (skuAt === -1)
    return { rows: [], error: 'No "Cat. No." column found. Export the price sheet first and fill that file in.' };
  const priceAt = column("price", "price / pack");
  const packAt = column("pack quantity", "pack qty", "pack");
  const stockAt = column("stock", "in stock");

  const rows: PriceSheetRow[] = [];
  for (const line of lines.slice(1)) {
    const cells = splitCsvLine(line);
    const sku = (cells[skuAt] ?? "").trim();
    if (!sku) continue;
    const row: PriceSheetRow = { sku };
    if (priceAt !== -1) row.price = (cells[priceAt] ?? "").trim();
    if (packAt !== -1) row.pack = (cells[packAt] ?? "").trim();
    if (stockAt !== -1) row.inStock = /^(in stock|yes|true|y|1)$/i.test((cells[stockAt] ?? "").trim());
    rows.push(row);
  }
  return rows.length ? { rows } : { rows: [], error: "No catalogue numbers found in the file." };
}

function ProductTab({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      className={`border-b-2 px-1 py-3 text-sm font-semibold ${active ? "border-[#ff5c35] text-[#ff5c35]" : "border-transparent text-[#516f90]"}`}
      onClick={onClick}
      type="button"
    >
      {label}
    </button>
  );
}
/**
 * Writes one catalogue number's price, pack or stock.
 *
 * It returns the whole product so callers can refresh their copy of the
 * listing, which is what the single-variant endpoint responds with.
 */
async function patchVariant(
  productId: string,
  variantId: string,
  patch: Record<string, unknown>,
): Promise<Product> {
  const response = await fetch(`${API_URL}/products/${productId}/variants/${variantId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.message || "Could not save");
  return result as Product;
}

/**
 * A price cell. The catalogue is imported without prices, so this is where they
 * are filled in: it saves on blur or Enter, one catalogue number at a time.
 * Going through the product endpoint would rewrite all of a listing's catalogue
 * numbers, and would overwrite a price a colleague had just saved.
 */
function VariantPriceInput({
  productId,
  variant,
  onSaved,
}: {
  productId: string;
  variant: Variant;
  onSaved: (product: Product) => void;
}) {
  const saved = variant.priceLabel ?? (variant.price != null ? String(variant.price) : "");
  const [price, setPrice] = useState(saved);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");

  // A bulk price upload or a reload replaces what this cell was showing.
  useEffect(() => { setPrice(saved); }, [saved]);

  const commit = async () => {
    if (price.trim() === saved) return;
    setState("saving");
    setMessage("");
    try {
      onSaved(await patchVariant(productId, variant.id, { price: price.trim() }));
      setState("saved");
      window.setTimeout(() => setState((current) => (current === "saved" ? "idle" : current)), 1500);
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Could not save");
      setPrice(saved);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-end gap-1.5">
        <span className="text-[#718096]">{currencySymbol(variant.currency)}</span>
        <input
          aria-label={`Price for ${variant.sku}`}
          className={
            "w-full max-w-[86px] rounded border px-2 py-1 text-right text-xs outline-none focus:border-[#006b70] " +
            (state === "error" ? "border-[#e5484d] bg-[#fff5f5]" : "border-[#cdd8e3]")
          }
          inputMode="decimal"
          placeholder="Enter price"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          onBlur={() => void commit()}
          onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }}
        />
        {state === "saving" ? <span className="text-[10px] text-[#718096]">Saving…</span> : null}
        {state === "saved" ? <Check className="h-3.5 w-3.5 text-[#16a05d]" /> : null}
      </div>
      {state === "error" ? <p className="mt-1 text-right text-[10px] text-[#b42318]">{message}</p> : null}
    </div>
  );
}

/**
 * One catalogue number, with its price, pack and stock editable in place.
 *
 * The 2026-27 catalogue is imported without prices, so this row is where they
 * are filled in. Each cell saves on blur or Enter through
 * PATCH /products/:id/variants/:variantId, which writes that single row - going
 * through the product endpoint would rewrite all of a listing's catalogue
 * numbers, and would overwrite a price a colleague had just saved.
 */
function VariantRow({
  productId,
  variant,
  onSaved,
}: {
  productId: string;
  variant: Variant;
  onSaved: (product: Product) => void;
}) {
  const savedPack = variant.pack != null ? String(variant.pack) : "";
  const savedStock = variant.inStock ?? false;
  const [pack, setPack] = useState(savedPack);
  const [state, setState] = useState<"idle" | "saving" | "error">("idle");
  const [message, setMessage] = useState("");
  // The switch flips at once and the request follows: waiting for the server
  // made every click feel stuck. A failed save falls back to the saved value.
  const [stockDraft, setStockDraft] = useState<boolean | null>(null);

  useEffect(() => { setPack(savedPack); }, [savedPack]);
  useEffect(() => { setStockDraft(null); }, [savedStock]);

  const save = async (patch: Record<string, unknown>) => {
    setState("saving");
    setMessage("");
    try {
      onSaved(await patchVariant(productId, variant.id, patch));
      setState("idle");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Could not save");
      setPack(savedPack);
      setStockDraft(null);
    }
  };

  const commitPack = () => { if (pack.trim() !== savedPack) void save({ pack: pack.trim() }); };
  const cellClass =
    "w-full max-w-[90px] rounded border px-2 py-1 text-right text-xs outline-none focus:border-[#006b70] " +
    (state === "error" ? "border-[#e5484d] bg-[#fff5f5]" : "border-[#cdd8e3]");
  const inStock = stockDraft ?? savedStock;

  return (
    <tr className="border-t border-[#e7edf3]">
      <td className="px-3 py-3 font-semibold">
        {variant.sku}
        {state === "error" ? (
          <span className="mt-1 block text-[10px] font-normal text-[#b42318]">{message}</span>
        ) : null}
      </td>
      <td className="px-3 py-3">
        {variant.specsText ||
          (Object.entries(variant.specs ?? {})
            // hsCode has a column of its own alongside this one, so it is not
            // repeated in the catch-all list of remaining specs.
            .filter(([key]) => key !== "hsCode")
            .map(([key, value]) => `${key}: ${value}`)
            .join("; ") ||
            "--")}
      </td>
      <td className="px-3 py-3 font-mono text-[11px]">
        {variant.specs?.hsCode || "--"}
      </td>
      <td className="px-3 py-3 text-right">
        <input
          aria-label={`Pack quantity for ${variant.sku}`}
          className={cellClass}
          inputMode="numeric"
          placeholder="--"
          value={pack}
          onChange={(event) => setPack(event.target.value)}
          onBlur={commitPack}
          onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }}
        />
      </td>
      <td className="px-3 py-3">
        <VariantPriceInput productId={productId} variant={variant} onSaved={onSaved} />
      </td>
      <td className="px-3 py-3">
        <StockToggle
          inStock={inStock}
          label={`Stock for ${variant.sku}`}
          onChange={(next) => {
            setStockDraft(next);
            void save({ inStock: next });
          }}
        />
      </td>
    </tr>
  );
}

/** Switch-style stock control: a tap target big enough to hit on a dense
 *  table row, with the state spelled out next to it instead of a bare box. */
function StockToggle({
  inStock,
  label,
  onChange,
}: {
  inStock: boolean;
  label: string;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      aria-checked={inStock}
      aria-label={label}
      className={
        "inline-flex cursor-pointer items-center gap-2 rounded-full border px-2 py-1 text-xs font-semibold whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006b70] focus-visible:ring-offset-1 " +
        (inStock
          ? "border-[#b7e4ca] bg-[#eefaf3] text-[#16844b] hover:bg-[#e2f6eb]"
          : "border-[#dbe4ed] bg-[#f6f8fa] text-[#718096] hover:bg-[#eef2f6]")
      }
      onClick={() => onChange(!inStock)}
      role="switch"
      type="button"
    >
      <span
        aria-hidden="true"
        className={
          "relative h-4 w-8 shrink-0 rounded-full transition-colors " +
          (inStock ? "bg-[#16a05d]" : "bg-[#c3d0dd]")
        }
      >
        <span
          className={
            "absolute top-0.5 h-3 w-3 rounded-full bg-white shadow-sm transition-all " +
            (inStock ? "left-[18px]" : "left-0.5")
          }
        />
      </span>
      {inStock ? "In stock" : "Out of stock"}
    </button>
  );
}

function ProductRow({
  product,
  open,
  onToggle,
  money,
  archived,
  busy,
  onEdit,
  onAction,
  onVariantSaved,
}: {
  product: Product;
  open: boolean;
  onToggle: () => void;
  money: string | null;
  archived: boolean;
  busy: boolean;
  onEdit: () => void;
  onAction: (action: string, variantId?: string) => void;
  onVariantSaved: (product: Product) => void;
}) {
  return (
    <>
      <tr className="border-t border-[#e7edf3] hover:bg-[#fbfcfd]">
        <td className="px-3 py-4">
          <button
            aria-label={open ? "Collapse product" : "Expand product"}
            onClick={onToggle}
            type="button"
          >
            {open ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
        </td>
        <td className="px-3 py-4">
          <div className="flex items-center gap-3">
            <ProductImage
              className="h-10 w-10"
              src={variantImage(product.variants?.[0], product)}
              alt={product.name}
            />
            <span className="font-semibold text-[#007a8a]">{product.name}</span>
          </div>
        </td>
        <td className="px-3 py-4">{product.sku}</td>
        <td className="px-3 py-4">{product.category || "--"}</td>
        <td className="px-3 py-4">
          {product.variants?.length ?? 0} variant
          {product.variants?.length === 1 ? "" : "s"}
        </td>
        <td className="px-3 py-4">
          {money ?? (
            <button
              className="text-xs font-semibold text-[#ff5c35] underline-offset-2 hover:underline"
              onClick={onToggle}
              type="button"
            >
              Set price
            </button>
          )}
        </td>
        <td className="px-3 py-4">
          {product.variants?.some((variant) => variant.inStock) ? (
            <span className="inline-flex items-center gap-2 text-[#16844b]">
              <span className="h-2 w-2 rounded-full bg-[#16a05d]" />
              In stock
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 text-[#718096]">
              <span className="h-2 w-2 rounded-full bg-[#b8c5d1]" />
              Out of stock
            </span>
          )}
        </td>
        <td className="relative px-3 py-4">
          <button aria-label={`Actions for ${product.name}`} disabled={busy} onClick={(event) => { event.stopPropagation(); const menu = event.currentTarget.nextElementSibling; menu?.classList.toggle("hidden"); }} type="button"><MoreVertical className="h-5 w-5 text-[#1473e6]" /></button>
          <div className="absolute right-3 top-12 z-30 hidden w-48 rounded-lg border border-[#dbe4ed] bg-white p-1 text-left shadow-xl">
            {!archived ? <button className="block w-full rounded px-3 py-2 text-sm" onClick={onEdit} type="button">Edit product</button> : null}
            {!archived ? <button className="block w-full rounded px-3 py-2 text-sm" onClick={() => onAction("duplicate")} type="button">Duplicate product</button> : null}
            {!archived ? <button className="block w-full rounded px-3 py-2 text-sm" onClick={() => onAction("stock", product.variants?.[0]?.id)} type="button">Toggle stock</button> : null}
            <button className="block w-full rounded px-3 py-2 text-sm" onClick={() => onAction(archived ? "restore" : "archive")} type="button">{archived ? "Restore product" : "Archive product"}</button>
          </div>
        </td>
      </tr>
      {open ? (
        <tr>
          <td className="bg-[#fbfcfd]" colSpan={8}>
            <div className="m-3 rounded-lg border border-[#dbe4ed] p-3">
              <div className="mb-3 flex items-start gap-4">
                <ProductImage
                  className="h-32 w-32 bg-white sm:h-40 sm:w-40"
                  fallbackClassName="h-8 w-8 text-[#c3d0dd]"
                  src={product.images?.[0] ?? null}
                  alt={product.name}
                />
                <ul className="list-disc pl-5 text-xs text-[#516f90]">
                  {(product.features ?? []).map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </div>
              <div className="overflow-x-auto rounded-lg border border-[#dbe4ed]">
                {/* Fixed widths keep each editable cell under its own header:
                    left to the free-text columns the inputs drift to the middle
                    of an over-wide column and no longer line up with the label
                    above them. */}
                <table className="w-full min-w-[760px] table-fixed text-xs">
                  <colgroup>
                    <col className="w-[16%]" />
                    <col className="w-[24%]" />
                    <col className="w-[13%]" />
                    <col className="w-[14%]" />
                    <col className="w-[18%]" />
                    <col className="w-[15%]" />
                  </colgroup>
                  <thead className="bg-[#eaf0f5] text-left">
                    <tr>
                      <th className="px-3 py-2">Cat. No.</th>
                      <th className="px-3 py-2">Specifications</th>
                      <th className="px-3 py-2">HS Code</th>
                      <th className="px-3 py-2 text-right">Pack qty</th>
                      <th className="px-3 py-2 text-right">Price / pack</th>
                      <th className="px-3 py-2">Stock</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(product.variants ?? []).map((variant) => (
                      <VariantRow
                        key={variant.id}
                        productId={product.id}
                        variant={variant}
                        onSaved={onVariantSaved}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-3 grid gap-3 border-t border-[#dbe4ed] pt-3 text-xs sm:grid-cols-3 lg:grid-cols-4">
                <div>
                  <strong>Category</strong>
                  <p>
                    {[product.category, product.subcategory]
                      .filter(Boolean)
                      .join(" › ") || "--"}
                  </p>
                </div>
                <div>
                  <strong>Catalogue series</strong>
                  <p>{product.catalogueSeries || "--"}</p>
                </div>
                <div>
                  <strong>Capacity</strong>
                  <p>{product.capacity || "--"}</p>
                </div>
                <div>
                  <strong>Material</strong>
                  <p>{product.material || "--"}</p>
                </div>
                {product.standards ? (
                  <div>
                    <strong>Standard</strong>
                    <p>{product.standards}</p>
                  </div>
                ) : null}
                {(product.specCards ?? []).map((card) => (
                  <div key={`${card.label}-${card.value}`}>
                    <strong>{card.label}</strong>
                    <p>{card.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </td>
        </tr>
      ) : null}
    </>
  );
}
