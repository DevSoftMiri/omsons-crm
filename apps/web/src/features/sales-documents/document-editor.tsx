"use client";

/**
 * One quotation or proforma invoice: its revisions, its sends, and the editor.
 *
 * Only the newest revision is editable, and only until it is sent. Older
 * revisions are shown read-only and can still be printed exactly as they went
 * out, which is the point of keeping them.
 */
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeftRight,
  Check,
  CircleSlash,
  FilePlus2,
  Printer,
  Save,
  Send,
} from "lucide-react";
import {
  convertToProforma,
  createRevision,
  listCatalogue,
  setDocumentStatus,
  updateRevision,
  type CatalogueProduct,
} from "./api";
import { DocumentForm, formFromRevision, formToBody, type FormState } from "./document-form";
import { currencySign, money, printDate, type DocType } from "./document-math";
import { SendDialog } from "./send-dialog";
import type { DocumentRevision, SalesDocument } from "./types";

const STATUS_STYLES: Record<string, string> = {
  DRAFT: "bg-[#eef2f6] text-[#516f90]",
  SENT: "bg-[#e6f4ff] text-[#0066b3]",
  REVISED: "bg-[#fff4e6] text-[#b06000]",
  ACCEPTED: "bg-[#e7f7ed] text-[#027a48]",
  REJECTED: "bg-[#fff1f0] text-[#b42318]",
  EXPIRED: "bg-[#f5f5f5] text-[#667085]",
  CANCELLED: "bg-[#f5f5f5] text-[#667085]",
};

export function StatusPill({ status }: { status: string }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_STYLES[status] ?? STATUS_STYLES.DRAFT}`}>
      {status}
    </span>
  );
}

export function DocumentEditor({
  document: salesDocument,
  onChange,
  onBack,
}: {
  document: SalesDocument;
  onChange: (updated: SalesDocument) => void;
  onBack?: () => void;
}) {
  const revisions = useMemo(
    () => [...(salesDocument.revisions ?? [])].sort((a, b) => b.revisionNo - a.revisionNo),
    [salesDocument.revisions],
  );
  const [activeId, setActiveId] = useState(revisions[0]?.id ?? "");
  const active = revisions.find((item) => item.id === activeId) ?? revisions[0] ?? null;
  const isNewest = active?.id === revisions[0]?.id;
  const readOnly = !active || active.isLocked || !isNewest;

  const [form, setForm] = useState<FormState | null>(active ? formFromRevision(active, salesDocument.contactId) : null);
  const [catalogue, setCatalogue] = useState<CatalogueProduct[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    setActiveId((current) => (revisions.some((item) => item.id === current) ? current : revisions[0]?.id ?? ""));
  }, [revisions]);

  useEffect(() => {
    if (active) setForm(formFromRevision(active, salesDocument.contactId));
  }, [active?.id, active?.updatedAt]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    void listCatalogue()
      .then((payload) => setCatalogue(Array.isArray(payload) ? payload : payload.data ?? []))
      .catch(() => setCatalogue([]));
  }, []);

  if (!active || !form) return <p className="p-6 text-sm text-[#516f90]">This document has no revisions.</p>;

  const run = async (label: string, work: () => Promise<SalesDocument>) => {
    setError("");
    setBusy(label);
    try {
      onChange(await work());
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "Something went wrong");
    } finally {
      setBusy("");
    }
  };

  const save = () => run("save", () => updateRevision(salesDocument.id, active.id, formToBody(form, salesDocument.docType)));

  const printHref = `/sales-documents/${salesDocument.id}/revisions/${active.id}/print`;
  const sends = revisions.flatMap((revision) =>
    revision.sends.map((send) => ({ ...send, revisionNo: revision.revisionNo })),
  );

  return (
    <div className="grid gap-4">
      <header className="rounded-xl border border-[#dbe4ed] bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            {onBack ? (
              <button className="text-xs font-semibold text-[#007a8a]" type="button" onClick={onBack}>
                ← All documents
              </button>
            ) : null}
            <h2 className="flex flex-wrap items-center gap-2 text-xl font-bold text-[#213343]">
              {salesDocument.docType === "QUOTATION" ? "Export Quotation" : "Proforma Invoice"}{" "}
              {salesDocument.docNumber}
              <StatusPill status={salesDocument.status} />
            </h2>
            <p className="text-sm text-[#516f90]">
              {salesDocument.company?.name}
              {salesDocument.deal ? ` · ${salesDocument.deal.name}` : ""} · {currencySign(active.currency)}{" "}
              {money(active.grandTotal)} · {printDate(active.documentDate)}
              {active.validUntil ? ` · valid until ${printDate(active.validUntil)}` : ""}
            </p>
            <p className="text-xs text-[#516f90]">
              Raised by {salesDocument.createdBy?.name ?? "—"} on {printDate(salesDocument.createdAt)}
              {" · "}
              Rev {active.revisionNo} last edited {printDate(active.updatedAt)}
              {active.createdBy?.name ? ` by ${active.createdBy.name}` : ""}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!readOnly ? (
              <button
                className="inline-flex items-center gap-1.5 rounded-md border border-[#cbd6e2] px-3 py-2 text-sm font-semibold hover:bg-[#f7f9fb] disabled:opacity-60"
                type="button"
                disabled={Boolean(busy)}
                onClick={save}
              >
                <Save className="h-4 w-4" /> {busy === "save" ? "Saving…" : "Save"}
              </button>
            ) : null}
            <Link
              className="inline-flex items-center gap-1.5 rounded-md border border-[#cbd6e2] px-3 py-2 text-sm font-semibold hover:bg-[#f7f9fb]"
              href={printHref}
              target="_blank"
            >
              <Printer className="h-4 w-4" /> Print / PDF
            </Link>
            <button
              className="inline-flex items-center gap-1.5 rounded-md bg-[#006b70] px-3 py-2 text-sm font-semibold text-white"
              type="button"
              onClick={() => setSending(true)}
            >
              <Send className="h-4 w-4" /> Send
            </button>
            {isNewest ? (
              <button
                className="inline-flex items-center gap-1.5 rounded-md border border-[#cbd6e2] px-3 py-2 text-sm font-semibold hover:bg-[#f7f9fb] disabled:opacity-60"
                type="button"
                disabled={Boolean(busy)}
                onClick={() => run("revise", () => createRevision(salesDocument.id))}
              >
                <FilePlus2 className="h-4 w-4" /> {busy === "revise" ? "Working…" : "New revision"}
              </button>
            ) : null}
            {salesDocument.docType === "QUOTATION" ? (
              <button
                className="inline-flex items-center gap-1.5 rounded-md border border-[#cbd6e2] px-3 py-2 text-sm font-semibold hover:bg-[#f7f9fb] disabled:opacity-60"
                type="button"
                disabled={Boolean(busy)}
                onClick={() => run("convert", () => convertToProforma(salesDocument.id))}
              >
                <ArrowLeftRight className="h-4 w-4" /> {busy === "convert" ? "Working…" : "Raise proforma"}
              </button>
            ) : null}
            <button
              className="inline-flex items-center gap-1.5 rounded-md border border-[#cbd6e2] px-3 py-2 text-sm font-semibold text-[#027a48] hover:bg-[#f0fdf4] disabled:opacity-60"
              type="button"
              disabled={Boolean(busy)}
              onClick={() => run("accept", () => setDocumentStatus(salesDocument.id, "ACCEPTED"))}
            >
              <Check className="h-4 w-4" /> Accepted
            </button>
            <button
              className="inline-flex items-center gap-1.5 rounded-md border border-[#cbd6e2] px-3 py-2 text-sm font-semibold text-[#b42318] hover:bg-[#fff1f0] disabled:opacity-60"
              type="button"
              disabled={Boolean(busy)}
              onClick={() => run("reject", () => setDocumentStatus(salesDocument.id, "REJECTED"))}
            >
              <CircleSlash className="h-4 w-4" /> Rejected
            </button>
          </div>
        </div>

        {revisions.length > 1 || active.isLocked ? (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#e7edf3] pt-3 text-sm">
            <span className="text-xs font-bold uppercase text-[#516f90]">Revisions</span>
            {revisions.map((revision) => (
              <button
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  revision.id === active.id
                    ? "bg-[#213343] text-white"
                    : "border border-[#cbd6e2] text-[#516f90] hover:bg-[#f7f9fb]"
                }`}
                key={revision.id}
                type="button"
                onClick={() => setActiveId(revision.id)}
              >
                Rev {revision.revisionNo}
                {revision.isLocked ? " · sent" : ""}
              </button>
            ))}
          </div>
        ) : null}

        {readOnly ? (
          <p className="mt-3 rounded-md bg-[#f7f9fb] px-3 py-2 text-sm text-[#516f90]">
            {active.isLocked
              ? `Revision ${active.revisionNo} was sent on ${printDate(active.lockedAt)} and is read-only. Create a new revision to change anything.`
              : `Revision ${active.revisionNo} is superseded and read-only.`}
          </p>
        ) : null}
        {error ? (
          <p className="mt-3 rounded-md bg-[#fff1f0] px-3 py-2 text-sm text-[#b42318]">{error}</p>
        ) : null}
      </header>

      <DocumentForm
        docType={salesDocument.docType as DocType}
        form={form}
        onChange={setForm}
        readOnly={readOnly}
        catalogue={catalogue}
        companyId={salesDocument.companyId}
      />

      <section className="rounded-xl border border-[#dbe4ed] bg-white p-4 shadow-sm">
        <h3 className="text-sm font-bold uppercase tracking-wide text-[#0066b3]">Send history</h3>
        {sends.length ? (
          <ul className="mt-3 divide-y divide-[#e7edf3] text-sm">
            {sends.map((send) => (
              <li className="flex flex-wrap items-baseline justify-between gap-2 py-2" key={send.id}>
                <span>
                  <b>Rev {send.revisionNo}</b> {send.channel === "EMAIL" ? "emailed to" : `sent via ${send.method} to`}{" "}
                  {send.toRecipients.join(", ") || "—"}
                  {send.note ? <span className="text-[#516f90]"> · {send.note}</span> : null}
                </span>
                <span className="text-xs text-[#516f90]">
                  {new Date(send.sentAt).toLocaleString()} · {send.sentBy?.name ?? "—"}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-[#516f90]">Not sent yet.</p>
        )}
      </section>

      {sending ? (
        <SendDialog
          document={salesDocument}
          revision={active as DocumentRevision}
          onClose={() => setSending(false)}
          onSent={(updated) => {
            setSending(false);
            onChange(updated);
          }}
        />
      ) : null}
    </div>
  );
}
