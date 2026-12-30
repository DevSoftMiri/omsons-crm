"use client";

/**
 * Sends a revision, or records a send made elsewhere.
 *
 * The attachment is the printed document itself: the template is rendered into a
 * hidden node here and its markup wrapped as a standalone HTML file, which opens
 * and prints the same as the print view. Sending locks the revision, so the
 * dialog says so before it goes.
 */
import { useMemo, useRef, useState } from "react";
import { Paperclip, Send, X } from "lucide-react";
import { DocumentTemplate } from "./document-template";
import { API_URL, logSend, sendDocument } from "./api";
import type { DocType } from "./document-math";
import type { DocumentRevision, SalesDocument } from "./types";

const inputClass =
  "w-full rounded-md border border-[#cbd6e2] px-3 py-2 text-sm text-[#213343] focus:border-[#007a8a] focus:outline-none";

/** Wraps rendered template markup as a file the buyer can open and print. */
export const buildStandaloneHtml = (markup: string, title: string) =>
  `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${title}</title></head><body>${markup}</body></html>`;

export const documentFilename = (document: SalesDocument, revision: DocumentRevision) =>
  `${document.docNumber.replace(/[^A-Za-z0-9]+/g, "-")}${revision.revisionNo ? `-Rev${revision.revisionNo}` : ""}.html`;

export function SendDialog({
  document: salesDocument,
  revision,
  onClose,
  onSent,
}: {
  document: SalesDocument;
  revision: DocumentRevision;
  onClose: () => void;
  onSent: (updated: SalesDocument) => void;
}) {
  const label = salesDocument.docType === "QUOTATION" ? "Export Quotation" : "Proforma Invoice";
  const revSuffix = revision.revisionNo ? ` (Rev ${revision.revisionNo})` : "";
  const printRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<"email" | "manual">("email");
  const [to, setTo] = useState(revision.buyer?.email || salesDocument.contact?.email || "");
  const [cc, setCc] = useState("");
  const [subject, setSubject] = useState(`${label} ${salesDocument.docNumber}${revSuffix}`);
  const [message, setMessage] = useState(
    `Dear ${revision.buyer?.contactPerson || "Sir / Madam"},\n\n` +
      `Please find attached our ${label.toLowerCase()} ${salesDocument.docNumber}${revSuffix}.\n\n` +
      `Kind regards,\n${revision.preparedByName ?? "OMSONS Glassware Pvt. Ltd."}`,
  );
  const [attach, setAttach] = useState(true);
  const [method, setMethod] = useState("");
  const [sentAt, setSentAt] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const filename = useMemo(() => documentFilename(salesDocument, revision), [salesDocument, revision]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "email") {
        const markup = printRef.current?.innerHTML ?? "";
        const blob = attach
          ? new Blob([buildStandaloneHtml(markup, `${label} ${salesDocument.docNumber}`)], {
              type: "text/html",
            })
          : null;
        const updated = await sendDocument(
          salesDocument.id,
          revision.id,
          {
            to,
            cc,
            subject,
            html: `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;white-space:pre-wrap">${message
              .replace(/&/g, "&amp;")
              .replace(/</g, "&lt;")}</div>`,
          },
          blob ? { filename, blob } : null,
        );
        onSent(updated);
      } else {
        const updated = await logSend(salesDocument.id, revision.id, {
          to,
          method,
          sentAt,
          subject,
          note,
        });
        onSent(updated);
      }
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "Unable to send the document");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-[#111827]/45 p-4">
      <div className="max-h-[90vh] w-full max-w-[640px] overflow-auto rounded-xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#dbe4ed] px-6 py-4">
          <h2 className="text-lg font-bold text-[#213343]">
            Send {label} {salesDocument.docNumber}
            {revSuffix}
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

        <div className="grid grid-cols-2 border-b border-[#dbe4ed] text-center text-sm font-semibold">
          <button
            className={`border-b-4 px-4 py-3 ${mode === "email" ? "border-[#ff5c35] text-[#ff5c35]" : "border-transparent text-[#516f90]"}`}
            type="button"
            onClick={() => setMode("email")}
          >
            Email from the CRM
          </button>
          <button
            className={`border-b-4 px-4 py-3 ${mode === "manual" ? "border-[#ff5c35] text-[#ff5c35]" : "border-transparent text-[#516f90]"}`}
            type="button"
            onClick={() => setMode("manual")}
          >
            Log a send made elsewhere
          </button>
        </div>

        {!revision.isLocked ? (
          <p className="mx-6 mt-4 rounded-md bg-[#fff8e6] px-3 py-2 text-sm text-[#8a6100]">
            Revision {revision.revisionNo} locks once this is recorded. To change it afterwards, create a
            new revision.
          </p>
        ) : null}
        {error ? (
          <p className="mx-6 mt-4 rounded-md bg-[#fff1f0] px-3 py-2 text-sm text-[#b42318]">{error}</p>
        ) : null}

        <form className="grid gap-3 p-6" onSubmit={submit}>
          <label className="grid gap-1 text-xs font-semibold text-[#516f90]">
            {mode === "email" ? "To" : "Sent to"}
            <input
              className={inputClass}
              required={mode === "email"}
              value={to}
              placeholder="buyer@example.com"
              onChange={(event) => setTo(event.target.value)}
            />
          </label>

          {mode === "email" ? (
            <>
              <label className="grid gap-1 text-xs font-semibold text-[#516f90]">
                Cc
                <input className={inputClass} value={cc} onChange={(event) => setCc(event.target.value)} />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-[#516f90]">
                Subject
                <input
                  className={inputClass}
                  required
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-[#516f90]">
                Message
                <textarea
                  className={`${inputClass} min-h-[140px]`}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                />
              </label>
              <label className="flex items-center gap-2 text-sm text-[#213343]">
                <input type="checkbox" checked={attach} onChange={(event) => setAttach(event.target.checked)} />
                <Paperclip className="h-4 w-4 text-[#516f90]" />
                Attach {filename}
              </label>
            </>
          ) : (
            <>
              <label className="grid gap-1 text-xs font-semibold text-[#516f90]">
                How it was sent
                <input
                  className={inputClass}
                  required
                  value={method}
                  placeholder="WhatsApp, courier, personal mailbox…"
                  onChange={(event) => setMethod(event.target.value)}
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-[#516f90]">
                Date sent
                <input
                  className={inputClass}
                  type="date"
                  value={sentAt}
                  onChange={(event) => setSentAt(event.target.value)}
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-[#516f90]">
                Note
                <textarea
                  className={`${inputClass} min-h-[90px]`}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                />
              </label>
            </>
          )}

          <div className="mt-2 flex justify-end gap-2">
            <button className="rounded-md border border-[#cbd6e2] px-4 py-2 text-sm font-semibold" type="button" onClick={onClose}>
              Cancel
            </button>
            <button
              className="inline-flex items-center gap-1.5 rounded-md bg-[#006b70] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              disabled={busy}
              type="submit"
            >
              <Send className="h-4 w-4" />
              {busy ? "Working…" : mode === "email" ? "Send email" : "Record send"}
            </button>
          </div>
        </form>

        {/* Rendered out of sight purely so its markup can be attached. */}
        <div aria-hidden className="hidden" ref={printRef}>
          <DocumentTemplate
            docType={salesDocument.docType as DocType}
            docNumber={salesDocument.docNumber}
            revision={revision}
            approvalSignatureUrl={
              salesDocument.approvalStatus === "APPROVED"
                ? `${API_URL}/sales-documents/${salesDocument.id}/approval-signature`
                : undefined
            }
          />
        </div>
      </div>
    </div>
  );
}
