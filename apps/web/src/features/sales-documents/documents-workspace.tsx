"use client";

/**
 * The Documents tab on an account: every quotation and proforma raised for it,
 * with the editor opening in place so a seller never leaves the account.
 */
import { useCallback, useEffect, useState } from "react";
import { FileText, Plus, RefreshCw } from "lucide-react";
import { getDocument, listDocuments } from "./api";
import { DocumentCreator } from "./document-creator";
import { ApprovalPill, DocTypePill, DocumentEditor, StatusPill, TYPE_STYLES } from "./document-editor";
import { currencySign, money, printDate, type DocType } from "./document-math";
import type { SalesDocument } from "./types";

export function DocumentsWorkspace({ companyId }: { companyId: string }) {
  const [documents, setDocuments] = useState<SalesDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [open, setOpen] = useState<SalesDocument | null>(null);

  const [creating, setCreating] = useState<DocType | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const payload = await listDocuments({ companyId });
      setDocuments(payload.data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load documents");
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!openId) {
      setOpen(null);
      return;
    }
    void getDocument(openId)
      .then(setOpen)
      .catch((openError) =>
        setError(openError instanceof Error ? openError.message : "Unable to open the document"),
      );
  }, [openId]);

  if (creating) {
    return (
      <DocumentCreator
        companyId={companyId}
        docType={creating}
        onCancel={() => setCreating(null)}
        onCreated={(created) => {
          setCreating(null);
          void load();
          setOpenId(created.id);
        }}
      />
    );
  }

  if (openId && open) {
    return (
      <DocumentEditor
        document={open}
        onChange={(updated) => {
          setOpen(updated);
          void load();
        }}
        onBack={() => setOpenId(null)}
      />
    );
  }

  return (
    <section className="rounded-xl border border-[#dbe4ed] bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dbe4ed] p-4">
        <h2 className="text-xl font-bold text-[#213343]">Quotations &amp; proforma invoices</h2>
        <div className="flex flex-wrap gap-2">
          <button
            className="inline-flex items-center gap-1.5 rounded-md border border-[#cbd6e2] px-3 py-2 text-sm font-semibold hover:bg-[#f7f9fb]"
            type="button"
            onClick={() => void load()}
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
          <button
            className="inline-flex items-center gap-1.5 rounded-md border border-[#ffd7c7] bg-[#fff1eb] px-3 py-2 text-sm font-semibold text-[#d6441c] transition-colors hover:bg-[#ffe6dc]"
            type="button"
            onClick={() => { setOpenId(null); setCreating("PROFORMA"); }}
          >
            <Plus className="h-4 w-4" /> Proforma invoice
          </button>
          <button
            className="inline-flex items-center gap-1.5 rounded-md bg-[#006b70] px-3 py-2 text-sm font-semibold text-white"
            type="button"
            onClick={() => { setOpenId(null); setCreating("QUOTATION"); }}
          >
            <Plus className="h-4 w-4" /> Export quotation
          </button>
        </div>
      </div>

      {error ? (
        <p className="m-4 rounded-md bg-[#fff1f0] px-3 py-2 text-sm text-[#b42318]">{error}</p>
      ) : null}

      {loading ? (
        <p className="p-8 text-center text-sm text-[#516f90]">Loading documents…</p>
      ) : documents.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="bg-[#f7f9fb] text-xs font-bold uppercase text-[#516f90]">
              <tr>
                <th className="px-4 py-3">Number</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Rev</th>
                <th className="px-4 py-3">Buyer</th>
                <th className="px-4 py-3 text-right">Grand total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Approval</th>
                <th className="px-4 py-3">Last edited</th>
                <th className="px-4 py-3">Last sent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e7edf3]">
              {documents.map((document) => {
                const lastSend = document.currentRevision?.sends?.[0];
                const lastEdited =
                  document.currentRevision &&
                  document.currentRevision.updatedAt > document.updatedAt
                    ? document.currentRevision.updatedAt
                    : document.updatedAt;
                return (
                  <tr
                    className="cursor-pointer hover:bg-[#f7f9fb]"
                    key={document.id}
                    onClick={() => setOpenId(document.id)}
                  >
                    <td
                      className="border-l-[3px] px-4 py-3 font-semibold"
                      style={{
                        borderLeftColor: (TYPE_STYLES[document.docType] ?? TYPE_STYLES.QUOTATION)
                          .accent,
                        color: (TYPE_STYLES[document.docType] ?? TYPE_STYLES.QUOTATION).accent,
                      }}
                    >
                      {document.docNumber}
                    </td>
                    <td className="px-4 py-3">
                      <DocTypePill docType={document.docType} />
                    </td>
                    <td className="px-4 py-3">{document.currentRevision?.revisionNo ?? 0}</td>
                    <td className="px-4 py-3">{document.currentRevision?.buyer?.companyName || "—"}</td>
                    <td className="px-4 py-3 text-right">
                      {currencySign(document.currentRevision?.currency ?? "")} {money(document.currentRevision?.grandTotal ?? 0)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill status={document.status} />
                    </td>
                    <td className="px-4 py-3">
                      <ApprovalPill status={document.approvalStatus ?? "DRAFT"} />
                    </td>
                    <td
                      className="px-4 py-3 text-xs text-[#516f90]"
                      title={new Date(lastEdited).toLocaleString()}
                    >
                      {printDate(lastEdited)}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#516f90]">
                      {lastSend ? printDate(lastSend.sentAt) : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid place-items-center gap-2 p-10 text-center">
          <FileText className="h-8 w-8 text-[#9fb3c8]" />
          <p className="text-sm text-[#516f90]">
            No quotation or proforma invoice for this account yet.
          </p>
        </div>
      )}
    </section>
  );
}
