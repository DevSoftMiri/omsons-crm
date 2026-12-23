/**
 * The major trading currencies the CRM deals in, with their symbol and name.
 *
 * Deliberately short: these are the currencies OMSONS actually quotes and
 * invoices in. A long ISO list makes the picker harder to use, not more capable.
 *
 * Nothing here converts between currencies. An amount is stored in the currency
 * it was agreed in, and totals across different currencies are shown side by
 * side rather than added together, because adding them would be wrong.
 */

export type CurrencyMeta = {
  code: string;
  symbol: string;
  name: string;
  /** Locale used for digit grouping — Indian grouping differs from western. */
  locale: string;
};

export const MAJOR_CURRENCIES: readonly CurrencyMeta[] = [
  { code: "INR", symbol: "₹", name: "Indian Rupee", locale: "en-IN" },
  { code: "USD", symbol: "$", name: "US Dollar", locale: "en-US" },
  { code: "EUR", symbol: "€", name: "Euro", locale: "en-IE" },
  { code: "GBP", symbol: "£", name: "Pound Sterling", locale: "en-GB" },
  { code: "AED", symbol: "د.إ", name: "UAE Dirham", locale: "en-AE" },
  { code: "SAR", symbol: "﷼", name: "Saudi Riyal", locale: "en-SA" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar", locale: "en-AU" },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar", locale: "en-CA" },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar", locale: "en-SG" },
  { code: "CHF", symbol: "CHF", name: "Swiss Franc", locale: "de-CH" },
  { code: "JPY", symbol: "¥", name: "Japanese Yen", locale: "ja-JP" },
  { code: "CNY", symbol: "CN¥", name: "Chinese Yuan", locale: "zh-CN" },
] as const;

export const DEFAULT_CURRENCY = "INR";

const BY_CODE = new Map(MAJOR_CURRENCIES.map((entry) => [entry.code, entry]));

/** The export templates spell the euro "EURO"; everything else is already ISO. */
export const normaliseCurrency = (code: string | null | undefined) => {
  const value = (code ?? "").trim().toUpperCase();
  if (value === "EURO") return "EUR";
  return BY_CODE.has(value) ? value : DEFAULT_CURRENCY;
};

export const currencyMeta = (code: string | null | undefined): CurrencyMeta =>
  BY_CODE.get(normaliseCurrency(code)) ?? BY_CODE.get(DEFAULT_CURRENCY)!;

export const currencySymbol = (code: string | null | undefined) => currencyMeta(code).symbol;

/** "₹  INR — Indian Rupee", for a dropdown option. */
export const currencyOptionLabel = (entry: CurrencyMeta) =>
  `${entry.symbol}  ${entry.code} — ${entry.name}`;

/** An amount with its own symbol and that currency's digit grouping. */
export const formatMoney = (
  amount: number | string | null | undefined,
  code: string | null | undefined,
  { decimals = 2 }: { decimals?: number } = {},
) => {
  const meta = currencyMeta(code);
  const value = Number(amount ?? 0);
  if (!Number.isFinite(value)) return `${meta.symbol}0`;
  return `${meta.symbol}${value.toLocaleString(meta.locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: 2,
  })}`;
};

/**
 * Totals a set of amounts per currency, biggest first.
 *
 * Returns one entry per currency present, never a single mixed number — a
 * pipeline holding $12,000 and ₹4,50,000 is two facts, not one.
 */
export const sumByCurrency = (
  items: ReadonlyArray<{ amount?: number | string | null; currency?: string | null }>,
) => {
  const totals = new Map<string, number>();
  for (const item of items) {
    const value = Number(item.amount ?? 0);
    if (!Number.isFinite(value) || value === 0) continue;
    const code = normaliseCurrency(item.currency);
    totals.set(code, (totals.get(code) ?? 0) + value);
  }
  return [...totals.entries()]
    .map(([code, total]) => ({ code, total }))
    .sort((a, b) => b.total - a.total);
};

/** "₹4,50,000 + $12,000", or a dash when there is nothing to show. */
export const formatTotals = (
  groups: ReadonlyArray<{ code: string; total: number }>,
  { decimals = 0 }: { decimals?: number } = {},
) =>
  groups.length
    ? groups.map((group) => formatMoney(group.total, group.code, { decimals })).join(" + ")
    : formatMoney(0, DEFAULT_CURRENCY, { decimals });

/** Scales each currency's total, for weighted pipeline figures. */
export const scaleTotals = (
  groups: ReadonlyArray<{ code: string; total: number }>,
  factor: number,
) => groups.map((group) => ({ code: group.code, total: group.total * factor }));
