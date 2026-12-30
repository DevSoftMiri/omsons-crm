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
import { useRouter } from "next/navigation";
import { Building2, FileText, Plus, RefreshCw, Search, X } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/features/auth/auth-provider";
import { CrmPageFrame } from "@/components/ui/crm-page-template";
import { listAccounts, listDocuments, type AccountOption } from "./api";
import { DocumentCreator } from "./document-creator";
import { ApprovalPill, DocTypePill, DocumentEditor, StatusPill, TYPE_STYLES } from "./document-editor";
import { currencySign, DOC_STATUSES, money, printDate, type DocType } from "./document-math";
import type { SalesDocument } from "./types";

const TYPE_LABEL: Record<string, string> = {
  QUOTATION: "Export Quotation",
  PROFORMA: "Proforma Invoice",
};

/**
 * The tabs are a filter pair, not just a type: the two admin-only tabs are the
 * review queue and everything already signed off, across both types.
 */
type Tab = {
  key: string;
  label: string;
  docType: string;
  approvalStatus: string;
  adminOnly?: boolean;
};

const TABS: Tab[] = [
  { key: "all", label: "All documents", docType: "", approvalStatus: "" },
  { key: "QUOTATION", label: "Export quotations", docType: "QUOTATION", approvalStatus: "" },
  { key: "PROFORMA", label: "Proforma invoices", docType: "PROFORMA", approvalStatus: "" },
  {
    key: "PENDING_APPROVAL",
    label: "Pending approval",
    docType: "",
    approvalStatus: "PENDING_APPROVAL",
    adminOnly: true,
  },
  {
    key: "APPROVED",
    label: "Approved",
    docType: "",
    approvalStatus: "APPROVED",
    adminOnly: true,
  },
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
  const router = useRouter();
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
  const [approvedCount, setApprovedCount] = useState(0);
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
      const [pending, approvedDocs] = await Promise.all([
        listDocuments({ approvalStatus: "PENDING_APPROVAL" }),
        listDocuments({ approvalStatus: "APPROVED" }),
      ]);
      setPendingCount(pending.data.length);
      setApprovedCount(approvedDocs.data.length);
    } catch {
      // A failed badge must never block the list itself.
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadPendingCount();
  }, [loadPendingCount, documents]);

  // The tab is read back from the filters rather than held twice, so the
  // approval drop-down and the tabs can never disagree.
  const tab =
    TABS.find((item) => item.docType === docType && item.approvalStatus === approvalStatus)?.key ??
    "";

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
                className="inline-flex items-center gap-1.5 rounded-md border border-[#ffd7c7] bg-[#fff1eb] px-3 py-2 text-sm font-semibold text-[#d6441c] transition-colors hover:bg-[#ffe6dc]"
                type="button"
                onClick={() => setPicking("PROFORMA")}
              >
                <Plus className="h-4 w-4" /> Proforma invoice
              </button>
              <button
                className="inline-flex items-center gap-1.5 rounded-md bg-[#006b70] px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#005b5d]"
                type="button"
                onClick={() => setPicking("QUOTATION")}
              >
                <Plus className="h-4 w-4" /> Export quotation
              </button>
            </div>
          </div>

          <div className="mt-4 flex gap-6 overflow-x-auto border-b border-[#dbe4ed] text-sm font-semibold text-[#516f90]">
            {TABS.filter((item) => !item.adminOnly || isAdmin).map((item) => {
              const active = tab === item.key;
              // Each tab wears its own colour: the type tabs take the type's,
              // the review tabs amber for waiting and green for signed off.
              const accent =
                TYPE_STYLES[item.key]?.accent ??
                (item.key === "PENDING_APPROVAL"
                  ? "#b06000"
                  : item.key === "APPROVED"
                    ? "#027a48"
                    : "#213343");
              const badge =
                item.key === "QUOTATION" || item.key === "PROFORMA"
                  ? tab === "all"
                    ? counts[item.key as "QUOTATION" | "PROFORMA"]
                    : null
                  : item.key === "PENDING_APPROVAL"
                    ? pendingCount
                    : item.key === "APPROVED"
                      ? approvedCount
                      : null;
              return (
                <button
                  className="shrink-0 border-b-2 px-1 pb-3 pt-2"
                  key={item.key}
                  type="button"
                  style={{
                    borderColor: active ? accent : "transparent",
                    color: active ? accent : undefined,
                  }}
                  onClick={() => {
                    setDocType(item.docType);
                    setApprovalStatus(item.approvalStatus);
                  }}
                >
                  {item.label}
                  {badge ? (
                    <span
                      className="ml-1.5 rounded-full px-1.5 text-xs"
                      style={{ background: `${accent}1a`, color: accent }}
                    >
                      {badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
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
            <table className="w-full min-w-[1020px] text-left text-sm">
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
                    // The whole row opens the document; the account link inside
                    // still wins, because it stops the click from reaching here.
                    <tr
                      className="cursor-pointer hover:bg-[#f7f9fb]"
                      key={document.id}
                      onClick={() => router.push(`/sales-documents/${document.id}`)}
                    >
                      <td
                        className="border-l-[3px] px-4 py-3 font-semibold"
                        style={{
                          borderLeftColor: (TYPE_STYLES[document.docType] ?? TYPE_STYLES.QUOTATION)
                            .accent,
                        }}
                      >
                        <span className={(TYPE_STYLES[document.docType] ?? TYPE_STYLES.QUOTATION).text}>
                          {document.docNumber}
                        </span>
                      </td>
                      {docType ? null : (
                        <td className="px-4 py-3">
                          <DocTypePill docType={document.docType} />
                        </td>
                      )}
                      <td className="px-4 py-3">
                        {document.company ? (
                          <Link
                            className="hover:underline"
                            href={`/companies/${document.company.id}`}
                            onClick={(event) => event.stopPropagation()}
                          >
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
