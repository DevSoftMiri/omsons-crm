import { createHeaders, createIdempotencyKey } from "@/lib/idempotency";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

/**
 * The API caps one page of accounts at 100 rows, whatever `limit` asks for, so
 * anything that needs every account has to page through at that size.
 */
export const COMPANY_PAGE_LIMIT = 100;

type CompanyPage<T> = { data?: T[]; totalPages?: number; total?: number };

/**
 * Every account the signed-in user may see, not just the first page.
 *
 * Company pickers used to ask for `?limit=200` and silently receive 100, which
 * made accounts past that point impossible to select. Here the first page
 * reports how many there are and the rest are fetched alongside it.
 */
export async function fetchAllCompanies<T extends { id: string }>(options?: {
  signal?: AbortSignal;
  /** Extra query parameters, e.g. `{ archived: "true" }`. */
  params?: Record<string, string>;
}): Promise<T[]> {
  const requestPage = async (page: number) => {
    const params = new URLSearchParams({
      ...(options?.params ?? {}),
      page: String(page),
      limit: String(COMPANY_PAGE_LIMIT),
    });
    const response = await fetch(`${API_URL}/companies?${params.toString()}`, {
      headers: createHeaders(createIdempotencyKey()),
      cache: "no-store",
      signal: options?.signal,
    });
    if (!response.ok) throw new Error("Unable to load companies");
    return (await response.json()) as CompanyPage<T> | T[];
  };

  const first = await requestPage(1);
  const records = Array.isArray(first) ? [...first] : [...(first.data ?? [])];
  const totalPages = Array.isArray(first) ? 1 : Math.max(first.totalPages ?? 1, 1);
  if (totalPages > 1) {
    const rest = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, index) => requestPage(index + 2)),
    );
    rest.forEach((page) => {
      records.push(...(Array.isArray(page) ? page : (page.data ?? [])));
    });
  }
  // Pages can repeat a row: the list endpoint appends hierarchy relatives that
  // may also arrive as results of their own page.
  const seen = new Set<string>();
  return records.filter((company) => {
    if (!company?.id || seen.has(company.id)) return false;
    seen.add(company.id);
    return true;
  });
}
