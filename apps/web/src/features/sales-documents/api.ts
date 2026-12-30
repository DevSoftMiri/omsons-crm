/** Calls against /sales-documents, using the same auth headers as the rest of the CRM. */
import { createHeaders, createIdempotencyKey } from "@/lib/idempotency";
import type { DocumentDefaults, DocumentRevision, SalesDocument } from "./types";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

const headers = () => createHeaders(createIdempotencyKey());

/** Strips the JSON Content-Type so the browser can set the multipart boundary. */
const multipartHeaders = () => {
  const { "Content-Type": _contentType, ...rest } = headers();
  return rest;
};

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    cache: "no-store",
    headers: headers(),
    ...init,
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = (payload as { message?: string | string[] } | null)?.message;
    throw new Error(
      Array.isArray(message) ? message.join(", ") : message || "Something went wrong",
    );
  }
  return payload as T;
}

export const listDocuments = (params: Record<string, string | undefined>) => {
  const query = new URLSearchParams(
    Object.entries(params).filter((entry): entry is [string, string] => Boolean(entry[1])),
  );
  return request<{ data: SalesDocument[]; nextCursor: string | null }>(
    `/sales-documents?${query.toString()}`,
  );
};

export const getDocument = (id: string) =>
  request<SalesDocument>(`/sales-documents/${encodeURIComponent(id)}`);

/** One stored revision, with the document header it belongs to — for the print view. */
export const getRevision = (id: string, revisionId: string) =>
  request<DocumentRevision & { document: SalesDocument }>(
    `/sales-documents/${encodeURIComponent(id)}/revisions/${encodeURIComponent(revisionId)}`,
  );

export const getDefaults = (companyId?: string) =>
  request<DocumentDefaults & { options: Record<string, string[]> }>(
    `/sales-documents/defaults${companyId ? `?companyId=${encodeURIComponent(companyId)}` : ""}`,
  );

export const createDocument = (body: Record<string, unknown>) =>
  request<SalesDocument>("/sales-documents", { method: "POST", body: JSON.stringify(body) });

export const updateRevision = (id: string, revisionId: string, body: Record<string, unknown>) =>
  request<SalesDocument>(
    `/sales-documents/${encodeURIComponent(id)}/revisions/${encodeURIComponent(revisionId)}`,
    { method: "PATCH", body: JSON.stringify(body) },
  );

export const createRevision = (id: string) =>
  request<SalesDocument>(`/sales-documents/${encodeURIComponent(id)}/revisions`, { method: "POST" });

export const setDocumentStatus = (id: string, status: string, note?: string) =>
  request<SalesDocument>(`/sales-documents/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status, note }),
  });

export const submitForApproval = (id: string) =>
  request<SalesDocument>(
    `/sales-documents/${encodeURIComponent(id)}/submit-approval`,
    { method: "POST" },
  );

export const approveDocument = (id: string) =>
  request<SalesDocument>(
    `/sales-documents/${encodeURIComponent(id)}/approve`,
    { method: "POST" },
  );

export const rejectDocument = (id: string, comment: string) =>
  request<SalesDocument>(
    `/sales-documents/${encodeURIComponent(id)}/reject`,
    {
      method: "POST",
      body: JSON.stringify({ comment }),
    },
  );

export const convertToProforma = (id: string, body: Record<string, unknown> = {}) =>
  request<SalesDocument>(`/sales-documents/${encodeURIComponent(id)}/convert`, {
    method: "POST",
    body: JSON.stringify(body),
  });

export const logSend = (id: string, revisionId: string, body: Record<string, unknown>) =>
  request<SalesDocument>(
    `/sales-documents/${encodeURIComponent(id)}/revisions/${encodeURIComponent(revisionId)}/log-send`,
    { method: "POST", body: JSON.stringify(body) },
  );

/** Emails a revision with the printed document attached. */
export async function sendDocument(
  id: string,
  revisionId: string,
  fields: { to: string; cc?: string; bcc?: string; subject: string; html: string },
  attachment: { filename: string; blob: Blob } | null,
) {
  const form = new FormData();
  form.append("to", fields.to);
  if (fields.cc) form.append("cc", fields.cc);
  if (fields.bcc) form.append("bcc", fields.bcc);
  form.append("subject", fields.subject);
  form.append("html", fields.html);
  if (attachment) form.append("attachments", attachment.blob, attachment.filename);

  const response = await fetch(
    `${API_URL}/sales-documents/${encodeURIComponent(id)}/revisions/${encodeURIComponent(revisionId)}/send`,
    { method: "POST", headers: multipartHeaders(), body: form },
  );
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = (payload as { message?: string | string[] } | null)?.message;
    throw new Error(
      Array.isArray(message) ? message.join(", ") : message || "Unable to send the document",
    );
  }
  return payload as SalesDocument;
}

export type AccountOption = { id: string; name: string; city?: string | null; country?: string | null };

/** Accounts the seller can raise a document against. */
export const listAccounts = async (search: string) => {
  const payload = await request<{ data?: AccountOption[] }>(
    `/companies?limit=50${search ? `&search=${encodeURIComponent(search)}` : ""}`,
  );
  return Array.isArray(payload) ? (payload as AccountOption[]) : payload.data ?? [];
};

export type CompanyContact = {
  id: string;
  firstName: string;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  title: string | null;
};

/** The account's contacts, for the customer-details picker. */
export const listCompanyContacts = async (companyId: string) => {
  const payload = await request<{ data?: CompanyContact[] }>(
    `/contacts?companyId=${encodeURIComponent(companyId)}&limit=100`,
  );
  return Array.isArray(payload) ? (payload as CompanyContact[]) : payload.data ?? [];
};

export type CatalogueVariant = {
  id: string;
  sku: string;
  name: string;
  specsText: string | null;
  specs?: { hsCode?: string } | null;
  pack: number | null;
  price: string | number | null;
  inStock?: boolean;
  images?: string[];
};

export type CatalogueProduct = {
  id: string;
  sku: string;
  name: string;
  category: string | null;
  subcategory?: string | null;
  // The export catalogue states capacity, material and standard on the listing
  // rather than on each catalogue number, so the picker builds the row's
  // specification from these.
  capacity?: string | null;
  material?: string | null;
  standards?: string | null;
  specCards?: Array<{ label: string; value: string }>;
  images?: string[];
  variants: CatalogueVariant[];
};

/** The product catalogue, for the line-item picker. */
export const listCatalogue = () => request<{ data?: CatalogueProduct[] } | CatalogueProduct[]>("/products");
