"use client";

/**
 * Every quotation and proforma invoice the signed-in seller can see — their own
 * and, for a manager, their reports' as well.
 *
 * Documents can be raised from here: pick the account and the editor opens, the
 * same form the account's Documents tab uses.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Building2, FileText, Plus, RefreshCw, Search, ShieldCheck, X } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/features/auth/auth-provider";
import { CrmPageFrame } from "@/components/ui/crm-page-template";
import { listAccounts, listDocuments, type AccountOption } from "./api";
import { DocumentCreator } from "./document-creator";
import { ApprovalPill, DocumentEditor, StatusPill } from "./document-editor";
import { currencySign, DOC_STATUSES, money, printDate, type DocType } from "./document-math";
import type { SalesDocument } from "./types";

const TYPE_LABEL: Record<string, string> = {
  QUOTATION: "Export Quotation",
  PROFORMA: "Proforma Invoice",
};

const TABS: Array<[string, string]> = [
  ["", "All documents"],
  ["QUOTATION", "Export quotations"],
  ["PROFORMA", "Proforma invoices"],
];

/** Picks the account a new document is raised against. */
function AccountPicker({
  docType,
  onClose,
  onPick,
}: {
  docType: DocType;
  onClose: () => void;
  onPick: (account: AccountOption) => void;
}) {
  const [search, setSearch] = useState("");
  const [accounts, setAccounts] = useState<AccountOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    const timer = window.setTimeout(() => {
      void listAccounts(search)
        .then(setAccounts)
        .catch((loadError) =>
          setError(loadError instanceof Error ? loadError.message : "Unable to load accounts"),
        )
        .finally(() => setLoading(false));
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-[#111827]/45 p-4">
      <div className="flex max-h-[80vh] w-full max-w-[560px] flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#dbe4ed] px-6 py-4">
          <h2 className="text-lg font-bold text-[#213343]">
            New {TYPE_LABEL[docType]} — choose the account
          </h2>
          <button
            className="grid h-9 w-9 place-items-center rounded-md text-[#516f90] hover:bg-[#f1f5f9]"
            type="button"
            onClick={onClose}
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="border-b border-[#dbe4ed] p-4">
          <div className="flex items-center gap-2 rounded-md border border-[#cbd6e2] px-3 py-2">
            <Search className="h-4 w-4 text-[#516f90]" />
            <input
              autoFocus
              className="w-full text-sm outline-none"
              placeholder="Search accounts"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {error ? (
            <p className="m-4 rounded-md bg-[#fff1f0] px-3 py-2 text-sm text-[#b42318]">{error}</p>
          ) : loading ? (
            <p className="p-8 text-center text-sm text-[#516f90]">Loading accounts…</p>
          ) : accounts.length ? (
            <ul className="divide-y divide-[#e7edf3]">
              {accounts.map((account) => (
                <li key={account.id}>
                  <button
                    className="flex w-full items-center gap-3 px-6 py-3 text-left hover:bg-[#f7f9fb]"
                    type="button"
                    onClick={() => onPick(account)}
                  >
                    <Building2 className="h-4 w-4 shrink-0 text-[#9fb3c8]" />
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-[#213343]">
                        {account.name}
                      </span>
                      {account.city || account.country ? (
                        <span className="block truncate text-xs text-[#516f90]">
                          {[account.city, account.country].filter(Boolean).join(", ")}
                        </span>
                      ) : null}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-8 text-center text-sm text-[#516f90]">No accounts match that search.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export function SalesDocumentsPage() {
  const { user } = useAuth();
  const isAdmin = user?.roles?.some(
    (role) => role.trim().toLowerCase() === "admin",
  );
  const [documents, setDocuments] = useState<SalesDocument[]>([]);
  const [search, setSearch] = useState("");
  const [docType, setDocType] = useState("");
  const [status, setStatus] = useState("");
  const [approvalStatus, setApprovalStatus] = useState("");
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Raising a document from here: pick a type, then an account, then the form.
  const [picking, setPicking] = useState<DocType | null>(null);
  const [creatingFor, setCreatingFor] = useState<{ account: AccountOption; docType: DocType } | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [open, setOpen] = useState<SalesDocument | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const payload = await listDocuments({
        q: search || undefined,
        docType: docType || undefined,
        status: status || undefined,
        approvalStatus: approvalStatus || undefined,
      });
      setDocuments(payload.data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load documents");
    } finally {
      setLoading(false);
    }
  }, [search, docType, status, approvalStatus]);

  useEffect(() => {
    void load();
  }, [docType, status, approvalStatus]); // eslint-disable-line react-hooks/exhaustive-deps

  // The review queue badge counts every pending document, not just the ones the
  // current filters happen to show, so admins can see work waiting from any view.
  const loadPendingCount = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const payload = await listDocuments({ approvalStatus: "PENDING_APPROVAL" });
      setPendingCount(payload.data.length);
    } catch {
      // A failed badge must never block the list itself.
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadPendingCount();
  }, [loadPendingCount, documents]);

  const counts = useMemo(
    () => ({
      QUOTATION: documents.filter((item) => item.docType === "QUOTATION").length,
      PROFORMA: documents.filter((item) => item.docType === "PROFORMA").length,
    }),
    [documents],
  );

  if (creatingFor)
    return (
      <AppShell>
        <CrmPageFrame>
          <div className="px-3 py-2">
            <DocumentCreator
              companyId={creatingFor.account.id}
              companyName={creatingFor.account.name}
              docType={creatingFor.docType}
              onCancel={() => setCreatingFor(null)}
              onCreated={(created) => {
                setCreatingFor(null);
                void load();
                setOpenId(created.id);
                setOpen(created);
              }}
            />
          </div>
        </CrmPageFrame>
      </AppShell>
    );

  if (openId && open)
    return (
      <AppShell>
        <CrmPageFrame>
          <div className="px-3 py-2">
            <DocumentEditor
              document={open}
              onChange={(updated) => {
                setOpen(updated);
                void load();
              }}
              onBack={() => {
                setOpenId(null);
                setOpen(null);
              }}
            />
          </div>
        </CrmPageFrame>
      </AppShell>
    );

  return (
    <AppShell>
      <CrmPageFrame>
        <header className="mb-3 px-4 pt-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-[#213343]">Quotations &amp; proforma invoices</h1>
              <p className="text-sm text-[#516f90]">
                Yours and your team&apos;s. Every revision and every send is kept.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                className="inline-flex items-center gap-1.5 rounded-md border border-[#cbd6e2] px-3 py-2 text-sm font-semibold hover:bg-[#f7f9fb]"
                type="button"
                onClick={() => setPicking("PROFORMA")}
              >
                <Plus className="h-4 w-4" /> Proforma invoice
              </button>
              <button
                className="inline-flex items-center gap-1.5 rounded-md bg-[#006b70] px-3 py-2 text-sm font-semibold text-white"
                type="button"
                onClick={() => setPicking("QUOTATION")}
              >
                <Plus className="h-4 w-4" /> Export quotation
              </button>
            </div>
          </div>

          <div className="mt-4 flex gap-6 overflow-x-auto border-b border-[#dbe4ed] text-sm font-semibold text-[#516f90]">
            {TABS.map(([value, label]) => (
              <button
                className={`shrink-0 border-b-2 px-1 pb-3 pt-2 ${
                  docType === value ? "border-[#ff5c35] text-[#ff5c35]" : "border-transparent hover:text-[#213343]"
                }`}
                key={value || "all"}
                type="button"
                onClick={() => setDocType(value)}
              >
                {label}
                {value && !docType ? (
                  <span className="ml-1.5 rounded-full bg-[#fff0e9] px-1.5 text-xs text-[#ff5c35]">
                    {counts[value as "QUOTATION" | "PROFORMA"]}
                  </span>
                ) : null}
              </button>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-md border border-[#cbd6e2] px-3 py-2">
              <Search className="h-4 w-4 text-[#516f90]" />
              <input
                className="w-56 text-sm outline-none"
                placeholder="Number or account"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") void load();
                }}
              />
            </div>
            <select
              className="rounded-md border border-[#cbd6e2] px-3 py-2 text-sm"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="">All statuses</option>
              {DOC_STATUSES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <select
              className="rounded-md border border-[#cbd6e2] px-3 py-2 text-sm"
              value={approvalStatus}
              onChange={(event) => setApprovalStatus(event.target.value)}
            >
              <option value="">All approval statuses</option>
              <option value="DRAFT">Draft</option>
              <option value="PENDING_APPROVAL">Pending approval</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
            {isAdmin ? (
              <button
                className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-sm font-semibold ${
                  approvalStatus === "PENDING_APPROVAL"
                    ? "border-[#ff5c35] bg-[#fff0e9] text-[#ff5c35]"
                    : "border-[#cbd6e2] hover:bg-[#f7f9fb]"
                }`}
                type="button"
                title="Documents waiting for your approval"
                onClick={() =>
                  setApprovalStatus(
                    approvalStatus === "PENDING_APPROVAL" ? "" : "PENDING_APPROVAL",
                  )
                }
              >
                <ShieldCheck className="h-4 w-4" />
                Review queue
                {pendingCount ? (
                  <span className="rounded-full bg-[#ff5c35] px-1.5 text-xs font-bold text-white">
                    {pendingCount}
                  </span>
                ) : null}
              </button>
            ) : null}
            <button
              className="inline-flex items-center gap-1.5 rounded-md border border-[#cbd6e2] px-3 py-2 text-sm font-semibold hover:bg-[#f7f9fb]"
              type="button"
              onClick={() => void load()}
            >
              <RefreshCw className="h-4 w-4" /> Refresh
            </button>
          </div>
        </header>

        {error ? (
          <p className="mx-4 rounded-md bg-[#fff1f0] px-3 py-2 text-sm text-[#b42318]">{error}</p>
        ) : null}

        {loading ? (
          <p className="p-10 text-center text-sm text-[#516f90]">Loading documents…</p>
        ) : documents.length ? (
          <div className="overflow-x-auto px-2">
            <table className="w-full min-w-[1120px] text-left text-sm">
              <thead className="bg-[#f7f9fb] text-xs font-bold uppercase text-[#516f90]">
                <tr>
                  <th className="px-4 py-3">Number</th>
                  {docType ? null : <th className="px-4 py-3">Type</th>}
                  <th className="px-4 py-3">Account</th>
                  <th className="px-4 py-3">Rev</th>
                  <th className="px-4 py-3 text-right">Grand total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Approval</th>
                  <th className="px-4 py-3">Created by</th>
                  <th className="px-4 py-3">Owner</th>
                  <th className="px-4 py-3">Last edited</th>
                  <th className="px-4 py-3">Last sent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e7edf3]">
                {documents.map((document) => {
                  const lastSend = document.currentRevision?.sends?.[0];
                  // The document's own timestamp moves on a revision save, but
                  // take the later of the two so an older API cannot look stale.
                  const lastEdited =
                    document.currentRevision &&
                    document.currentRevision.updatedAt > document.updatedAt
                      ? document.currentRevision.updatedAt
                      : document.updatedAt;
                  return (
                    <tr className="hover:bg-[#f7f9fb]" key={document.id}>
                      <td className="px-4 py-3 font-semibold">
                        <Link className="text-[#007a8a] hover:underline" href={`/sales-documents/${document.id}`}>
                          {document.docNumber}
                        </Link>
                      </td>
                      {docType ? null : <td className="px-4 py-3">{TYPE_LABEL[document.docType]}</td>}
                      <td className="px-4 py-3">
                        {document.company ? (
                          <Link className="hover:underline" href={`/companies/${document.company.id}`}>
                            {document.company.name}
                          </Link>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-3">{document.currentRevision?.revisionNo ?? 0}</td>
                      <td className="px-4 py-3 text-right">
                        {currencySign(document.currentRevision?.currency ?? "")} {money(document.currentRevision?.grandTotal ?? 0)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusPill status={document.status} />
                      </td>
                      <td className="px-4 py-3">
                        <ApprovalPill status={document.approvalStatus ?? "DRAFT"} />
                      </td>
                      <td className="px-4 py-3 text-xs text-[#516f90]">
                        <span className="block">{document.createdBy?.name ?? "—"}</span>
                        <span className="block" title={new Date(document.createdAt).toLocaleString()}>
                          {printDate(document.createdAt)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#516f90]">{document.owner?.name ?? "—"}</td>
                      <td
                        className="px-4 py-3 text-xs text-[#516f90]"
                        title={new Date(lastEdited).toLocaleString()}
                      >
                        {printDate(lastEdited)}
                      </td>
                      <td
                        className="px-4 py-3 text-xs text-[#516f90]"
                        title={lastSend ? new Date(lastSend.sentAt).toLocaleString() : undefined}
                      >
                        {lastSend ? printDate(lastSend.sentAt) : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid place-items-center gap-2 p-16 text-center">
            <FileText className="h-8 w-8 text-[#9fb3c8]" />
            <p className="text-sm text-[#516f90]">
              Nothing here yet. Use the buttons above, or an account&apos;s Documents tab, to raise one.
            </p>
          </div>
        )}

        {picking ? (
          <AccountPicker
            docType={picking}
            onClose={() => setPicking(null)}
            onPick={(account) => {
              setPicking(null);
              setCreatingFor({ account, docType: picking });
            }}
          />
        ) : null}
      </CrmPageFrame>
    </AppShell>
  );
}
