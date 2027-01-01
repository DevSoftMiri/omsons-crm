"use client";

/**
 * One quotation or proforma invoice: its revisions, its sends, and the editor.
 *
 * Only the newest revision is editable, and only until it is sent. Older
 * revisions are shown read-only and can still be printed exactly as they went
 * out, which is the point of keeping them.
 */
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/features/auth/auth-provider";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  Check,
  CircleSlash,
  FilePlus2,
  Lock,
  Printer,
  ShieldCheck,
  Save,
  Send,
} from "lucide-react";
import {
  convertToProforma,
  createRevision,
  listCatalogue,
  setDocumentStatus,
  submitForApproval,
  approveDocument,
  rejectDocument,
  updateRevision,
  type CatalogueProduct,
} from "./api";
import { DocumentForm, formFromRevision, formToBody, type FormState } from "./document-form";
import { currencySign, money, printDate, type DocType } from "./document-math";
import { SendDialog } from "./send-dialog";
import { Toast, type ToastMessage } from "@/components/ui/toast";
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

/**
 * Quotation and proforma must never be mistaken for one another, so each type
 * carries one colour everywhere it appears: blue for a quotation, violet for a
 * proforma invoice.
 */
export const TYPE_STYLES: Record<
  string,
  { label: string; short: string; accent: string; pill: string; text: string; soft: string }
> = {
  QUOTATION: {
    label: "Export Quotation",
    short: "Quotation",
    accent: "#006b70",
    pill: "bg-[#eef6f6] text-[#006b70] ring-1 ring-inset ring-[#cfe4e4]",
    text: "text-[#006b70]",
    soft: "bg-[#eef6f6]",
  },
  PROFORMA: {
    label: "Proforma Invoice",
    short: "Proforma",
    accent: "#ff5c35",
    pill: "bg-[#fff1eb] text-[#d6441c] ring-1 ring-inset ring-[#ffd7c7]",
    text: "text-[#d6441c]",
    soft: "bg-[#fff1eb]",
  },
};

export function DocTypePill({ docType }: { docType: string }) {
  const style = TYPE_STYLES[docType] ?? TYPE_STYLES.QUOTATION;
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${style.pill}`}
    >
      {style.label}
    </span>
  );
}

export function StatusPill({ status }: { status: string }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_STYLES[status] ?? STATUS_STYLES.DRAFT}`}>
      {status}
    </span>
  );
}

export function ApprovalPill({ status }: { status: string }) {
  const styles: Record<string, string> = {
    DRAFT: "bg-[#eef2f6] text-[#516f90]",
    PENDING_APPROVAL: "bg-[#fff4e6] text-[#b06000]",
    APPROVED: "bg-[#e7f7ed] text-[#027a48]",
    REJECTED: "bg-[#fff1f0] text-[#b42318]",
  };
  const label =
    status === "PENDING_APPROVAL"
      ? "Pending approval"
      : status.charAt(0) + status.slice(1).toLowerCase();
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${styles[status] ?? styles.DRAFT}`}>
      {label}
    </span>
  );
}

/** The three button shapes the header uses, so nothing drifts out of palette. */
const BTN = {
  base: "inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed",
  quiet:
    "border border-[#cbd6e2] bg-white text-[#213343] hover:bg-[#f7f9fb] disabled:bg-[#f7f9fb] disabled:text-[#9fb3c8] disabled:border-[#e7edf3]",
  solid: "bg-[#006b70] text-white hover:bg-[#005b5d] disabled:bg-[#eef2f6] disabled:text-[#9fb3c8]",
  outline:
    "border border-[#006b70] bg-white text-[#006b70] hover:bg-[#eef6f6] disabled:opacity-60",
};

export function DocumentEditor({
  document: salesDocument,
  onChange,
  onBack,
}: {
  document: SalesDocument;
  onChange: (updated: SalesDocument) => void;
  onBack?: () => void;
}) {
  const { user } = useAuth();
  const isAdmin = user?.roles?.some(
    (role) => role.trim().toLowerCase() === "admin",
  );
  const revisions = useMemo(
    () => [...(salesDocument.revisions ?? [])].sort((a, b) => b.revisionNo - a.revisionNo),
    [salesDocument.revisions],
  );
  const [activeId, setActiveId] = useState(revisions[0]?.id ?? "");
  const active = revisions.find((item) => item.id === activeId) ?? revisions[0] ?? null;
  const isNewest = active?.id === revisions[0]?.id;
  // Approval covers the words on the page, so a document that is with the admin
  // or already signed off cannot be edited — a new revision is the way back in.
  const frozen =
    salesDocument.approvalStatus === "PENDING_APPROVAL" ||
    salesDocument.approvalStatus === "APPROVED";
  const readOnly = !active || active.isLocked || !isNewest || frozen;

  const [form, setForm] = useState<FormState | null>(active ? formFromRevision(active, salesDocument.contactId) : null);
  const [catalogue, setCatalogue] = useState<CatalogueProduct[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectComment, setRejectComment] = useState("");
  const [toast, setToast] = useState<ToastMessage | null>(null);
  /**
   * The editor holds edits in the browser until Save is pressed, so it keeps a
   * copy of the revision as it was loaded. Anything that differs from it has
   * not reached the server yet, and the page says so rather than letting a
   * changed bank account or price look stored when it is not.
   */
  const [savedSnapshot, setSavedSnapshot] = useState("");

  useEffect(() => {
    setActiveId((current) => (revisions.some((item) => item.id === current) ? current : revisions[0]?.id ?? ""));
  }, [revisions]);

  useEffect(() => {
    if (!active) return;
    const loaded = formFromRevision(active, salesDocument.contactId);
    setForm(loaded);
    setSavedSnapshot(JSON.stringify(loaded));
  }, [active?.id, active?.updatedAt]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    void listCatalogue()
      .then((payload) => setCatalogue(Array.isArray(payload) ? payload : payload.data ?? []))
      .catch(() => setCatalogue([]));
  }, []);

  // Unsaved edits must survive neither a closed tab nor a wrong click, so the
  // browser asks before the page goes.
  const hasUnsavedEdits = Boolean(form) && !readOnly && JSON.stringify(form) !== savedSnapshot;
  useEffect(() => {
    if (!hasUnsavedEdits) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasUnsavedEdits]);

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

  const save = async () => {
    setError("");
    setBusy("save");
    try {
      const updated = await updateRevision(salesDocument.id, active.id, formToBody(form, salesDocument.docType));
      // The snapshot moves forward here rather than waiting for the reload
      // below, so the "unsaved" warning clears the moment the server has it.
      setSavedSnapshot(JSON.stringify(form));
      onChange(updated);
      setToast({ id: Date.now(), text: "Saved to this revision.", tone: "success" });
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : "Something went wrong";
      setError(message);
      setToast({ id: Date.now(), text: `Not saved — ${message}`, tone: "error" });
    } finally {
      setBusy("");
    }
  };

  const printHref = `/sales-documents/${salesDocument.id}/revisions/${active.id}/print`;
  const sends = revisions.flatMap((revision) =>
    revision.sends.map((send) => ({ ...send, revisionNo: revision.revisionNo })),
  );
  const approvalStatus = salesDocument.approvalStatus ?? "DRAFT";
  const typeStyle = TYPE_STYLES[salesDocument.docType] ?? TYPE_STYLES.QUOTATION;
  const approved = approvalStatus === "APPROVED";
  // The printed page is the thing that goes to the buyer, so it stays shut until
  // an admin has signed off. An admin reviewing a pending document may open it,
  // because that is how the document under review is read.
  const canPrint = approved || (Boolean(isAdmin) && approvalStatus === "PENDING_APPROVAL");
  const lockNote = approved
    ? undefined
    : approvalStatus === "PENDING_APPROVAL"
      ? "Waiting for admin approval"
      : approvalStatus === "REJECTED"
        ? "Rejected — fix it and resubmit for approval"
        : "Submit for approval first";
  // Where the document stands in the flow, for the strip at the foot of the card.
  const decided = ["ACCEPTED", "REJECTED"].includes(salesDocument.status);
  const step = decided ? 4 : approved ? 3 : approvalStatus === "PENDING_APPROVAL" ? 1 : 0;
  const approvalLabel =
    approvalStatus === "PENDING_APPROVAL"
      ? "Pending approval"
      : approvalStatus.charAt(0) + approvalStatus.slice(1).toLowerCase();
  const approvalStyles: Record<string, string> = {
    DRAFT: "bg-[#eef2f6] text-[#516f90]",
    PENDING_APPROVAL: "bg-[#fff4e6] text-[#b06000]",
    APPROVED: "bg-[#e7f7ed] text-[#027a48]",
    REJECTED: "bg-[#fff1f0] text-[#b42318]",
  };

  return (
    <div className="grid gap-4">
      <header
        className="overflow-hidden rounded-xl border border-[#dbe4ed] bg-white shadow-sm"
        style={{ borderTop: `3px solid ${typeStyle.accent}` }}
      >
        <div className="p-4">
        <div className="flex flex-wrap items-start gap-3">
          <div className="min-w-0 flex-1">
            {onBack ? (
              <button
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#007a8a] hover:underline"
                type="button"
                onClick={onBack}
              >
                <ArrowLeft className="h-3.5 w-3.5" /> All documents
              </button>
            ) : (
              <Link
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#007a8a] hover:underline"
                href="/sales-documents"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> All documents
              </Link>
            )}
            {/* Two different decisions live here — the admin's and the buyer's —
                so each pill says whose it is. */}
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
              <DocTypePill docType={salesDocument.docType} />
              <span className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wide text-[#8ca0b3]">
                  Approval
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-bold ${approvalStyles[approvalStatus]}`}
                >
                  {approvalLabel}
                </span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wide text-[#8ca0b3]">
                  Buyer
                </span>
                <StatusPill status={salesDocument.status} />
              </span>
            </div>
            <h2 className="mt-1.5 text-xl font-bold text-[#213343]">{salesDocument.docNumber}</h2>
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

          <div className="flex w-full flex-wrap items-center gap-2 border-t border-[#e7edf3] pt-3">
            {!readOnly ? (
              <>
                <button
                  className={`${BTN.base} ${hasUnsavedEdits ? BTN.solid : BTN.quiet}`}
                  type="button"
                  disabled={Boolean(busy)}
                  onClick={() => void save()}
                >
                  <Save className="h-4 w-4" />{" "}
                  {busy === "save" ? "Saving…" : hasUnsavedEdits ? "Save changes" : "Saved"}
                </button>
                {/* Picking a bank account, a price or a port only changes what
                    is on screen; this says plainly that the server has not got
                    it yet. */}
                {hasUnsavedEdits ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff4e6] px-2.5 py-1 text-xs font-bold text-[#b06000]">
                    <AlertTriangle className="h-3.5 w-3.5" /> Unsaved changes
                  </span>
                ) : null}
              </>
            ) : null}

            {canPrint ? (
              <Link className={`${BTN.base} ${BTN.quiet}`} href={printHref} target="_blank">
                <Printer className="h-4 w-4" /> {approved ? "Print / PDF" : "Preview for review"}
              </Link>
            ) : (
              <button className={`${BTN.base} ${BTN.quiet}`} type="button" disabled title={lockNote}>
                <Lock className="h-4 w-4" /> Print / PDF
              </button>
            )}

            <button
              className={`${BTN.base} ${BTN.solid}`}
              type="button"
              disabled={!approved}
              title={approved ? undefined : lockNote}
              onClick={() => setSending(true)}
            >
              {approved ? <Send className="h-4 w-4" /> : <Lock className="h-4 w-4" />} Send
            </button>

            {/* The one step that moves the document on sits right after Send. */}
            {approvalStatus === "DRAFT" || approvalStatus === "REJECTED" ? (
              <button
                className={`${BTN.base} ${BTN.outline}`}
                type="button"
                disabled={Boolean(busy)}
                onClick={() => void run("approval", () => submitForApproval(salesDocument.id))}
              >
                <ShieldCheck className="h-4 w-4" />
                {busy === "approval"
                  ? "Sending…"
                  : approvalStatus === "REJECTED"
                    ? "Resubmit for approval"
                    : "Submit for approval"}
              </button>
            ) : null}

            <span className="mx-1 h-6 w-px bg-[#e7edf3]" />

            {isNewest ? (
              <button
                className={`${BTN.base} ${BTN.quiet}`}
                type="button"
                disabled={Boolean(busy) || approvalStatus === "PENDING_APPROVAL"}
                title={
                  approvalStatus === "PENDING_APPROVAL"
                    ? "Wait for the approval decision before revising"
                    : "A new revision starts from this one and needs admin approval again"
                }
                onClick={() => run("revise", () => createRevision(salesDocument.id))}
              >
                <FilePlus2 className="h-4 w-4" /> {busy === "revise" ? "Working…" : "New revision"}
              </button>
            ) : null}

            {salesDocument.docType === "QUOTATION" ? (
              <button
                className={`${BTN.base} ${BTN.quiet}`}
                type="button"
                disabled={Boolean(busy) || !approved}
                title={approved ? undefined : "The quotation must be approved first"}
                onClick={() => run("convert", () => convertToProforma(salesDocument.id))}
              >
                <ArrowLeftRight className="h-4 w-4" /> {busy === "convert" ? "Working…" : "Raise proforma"}
              </button>
            ) : null}

            {/* The buyer's answer. It is a second, later decision, and there is
                nothing to answer until the admin has signed the document off,
                so it stays shut until then — for the admin too. */}
            <button
              className={`${BTN.base} border border-[#cbd6e2] bg-white text-[#027a48] hover:bg-[#f0fdf4] disabled:cursor-not-allowed disabled:border-[#e7edf3] disabled:bg-[#f7f9fb] disabled:text-[#9fb3c8]`}
              type="button"
              disabled={Boolean(busy) || !approved}
              title={approved ? "The buyer accepted this document" : lockNote}
              onClick={() => run("accept", () => setDocumentStatus(salesDocument.id, "ACCEPTED"))}
            >
              {approved ? <Check className="h-4 w-4" /> : <Lock className="h-4 w-4" />} Accepted
            </button>
            <button
              className={`${BTN.base} border border-[#cbd6e2] bg-white text-[#b42318] hover:bg-[#fff1f0] disabled:cursor-not-allowed disabled:border-[#e7edf3] disabled:bg-[#f7f9fb] disabled:text-[#9fb3c8]`}
              type="button"
              disabled={Boolean(busy) || !approved}
              title={approved ? "The buyer turned this document down" : lockNote}
              onClick={() => run("reject", () => setDocumentStatus(salesDocument.id, "REJECTED"))}
            >
              {approved ? <CircleSlash className="h-4 w-4" /> : <Lock className="h-4 w-4" />} Rejected
            </button>

            {/* The admin's own decision sits apart, at the right end of the row,
                so it is never mistaken for the buyer's. */}
            {isAdmin && (approvalStatus === "PENDING_APPROVAL" || approved) ? (
              <div className="ml-auto flex flex-wrap items-center gap-2 rounded-md border border-[#dbe4ed] bg-[#f7f9fb] px-2 py-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wide text-[#8ca0b3]">
                  Admin
                </span>
                {approvalStatus === "PENDING_APPROVAL" ? (
                  <button
                    className={`${BTN.base} bg-[#027a48] text-white hover:bg-[#026a3e] disabled:opacity-60`}
                    type="button"
                    disabled={Boolean(busy)}
                    onClick={() => void run("approve", () => approveDocument(salesDocument.id))}
                  >
                    <ShieldCheck className="h-4 w-4" />{" "}
                    {busy === "approve" ? "Approving…" : "Approve"}
                  </button>
                ) : null}
                <button
                  className={`${BTN.base} border border-[#f0c4c0] bg-white text-[#b42318] hover:bg-[#fff1f0] disabled:opacity-60`}
                  type="button"
                  disabled={Boolean(busy)}
                  title={
                    approved
                      ? "Withdraw this approval — Send, Print and the buyer's answer shut again and the signature comes off"
                      : undefined
                  }
                  onClick={() => setRejectOpen(true)}
                >
                  <CircleSlash className="h-4 w-4" /> {approved ? "Withdraw approval" : "Reject"}
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {revisions.length > 1 || active.isLocked ? (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#e7edf3] pt-3 text-sm">
            <span className="text-xs font-bold uppercase tracking-wide text-[#516f90]">Revisions</span>
            {revisions.map((revision) => (
              <button
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  revision.id === active.id
                    ? "bg-[#213343] text-white"
                    : "border border-[#cbd6e2] text-[#516f90] hover:bg-[#f7f9fb]"
                }`}
                key={revision.id}
                type="button"
                onClick={() => setActiveId(revision.id)}
              >
                Rev {revision.revisionNo}
                {revision.isLocked ? " · locked" : ""}
              </button>
            ))}
          </div>
        ) : null}

        {readOnly ? (
          <p className="mt-3 rounded-md border border-[#e7edf3] bg-[#f7f9fb] px-3 py-2 text-sm text-[#516f90]">
            {!isNewest
              ? `Revision ${active.revisionNo} is superseded and read-only.`
              : active.isLocked && active.lockedAt
                ? `Revision ${active.revisionNo} was sent on ${printDate(active.lockedAt)} and is read-only. Create a new revision to change anything.`
                : approved
                  ? `Revision ${active.revisionNo} is approved and read-only, so what was signed off cannot change. Create a new revision to edit it — the new one needs approval again.`
                  : approvalStatus === "PENDING_APPROVAL"
                    ? `Revision ${active.revisionNo} is with the admin for approval and is read-only until the decision comes back.`
                    : `Revision ${active.revisionNo} is read-only.`}
          </p>
        ) : null}

        {error ? (
          <p className="mt-3 rounded-md border border-[#f3cfcb] bg-[#fff1f0] px-3 py-2 text-sm text-[#b42318]">
            {error}
          </p>
        ) : null}
        {approvalStatus === "REJECTED" && salesDocument.approvalComment ? (
          <p className="mt-3 rounded-md border border-[#f3cfcb] bg-[#fff1f0] px-3 py-2 text-sm text-[#b42318]">
            <b>Rejected:</b> {salesDocument.approvalComment}
          </p>
        ) : null}
        {approved ? (
          <p className="mt-3 rounded-md border border-[#c7ead6] bg-[#e7f7ed] px-3 py-2 text-sm text-[#027a48]">
            Approved by {salesDocument.approver?.name ?? "an admin"}
            {salesDocument.approvalUpdatedAt
              ? ` on ${new Date(salesDocument.approvalUpdatedAt).toLocaleString()}`
              : ""}
            {" · "}Rev {active.revisionNo} may be sent and printed.
          </p>
        ) : null}
        </div>

        {/* The flow across the foot of the card, so nobody wonders why Send and
            Print are shut. Steps already behind the document are filled in. */}
        <ol className="flex flex-wrap items-center gap-2 border-t border-[#e7edf3] bg-[#f7f9fb] px-4 py-2.5 text-xs font-semibold">
          {["Draft", "Submitted", "Admin approved", "Send / print", "Buyer's answer"].map((label, index) => {
            const done = index < step;
            const here = index === step;
            return (
              <li className="flex items-center gap-2" key={label}>
                {index ? <span className="text-[#cbd6e2]">›</span> : null}
                <span
                  className="rounded-full px-2.5 py-1"
                  style={
                    here
                      ? { background: typeStyle.accent, color: "#fff" }
                      : done
                        ? { background: "#fff", color: typeStyle.accent, boxShadow: `inset 0 0 0 1px ${typeStyle.accent}40` }
                        : { background: "#eef2f6", color: "#8ca0b3" }
                  }
                >
                  {done ? "✓ " : ""}
                  {label}
                </span>
              </li>
            );
          })}
        </ol>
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
      <Toast toast={toast} onDismiss={() => setToast(null)} position="top" />
      {rejectOpen ? (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-black/30 p-4">
          <form
            className="w-full max-w-md rounded-xl bg-white p-5 shadow-2xl"
            onSubmit={(event) => {
              event.preventDefault();
              if (!rejectComment.trim()) return;
              void run("reject", () =>
                rejectDocument(salesDocument.id, rejectComment.trim()),
              ).finally(() => setRejectOpen(false));
            }}
          >
            <h2 className="text-lg font-bold">
              {approved ? "Withdraw this approval" : "Reject document"}
            </h2>
            <p className="mt-1 text-sm text-[#516f90]">
              {approved
                ? "The document goes back to the seller, the signature comes off the printed page, and Send and Print shut until it is approved again."
                : "The document goes back to the seller to be fixed and resubmitted."}
            </p>
            <label className="mt-4 block text-sm font-semibold">
              Reason
              <textarea
                className="mt-1 h-28 w-full rounded-md border border-[#cbd6e2] p-3 font-normal"
                required
                value={rejectComment}
                onChange={(event) => setRejectComment(event.target.value)}
              />
            </label>
            <div className="mt-4 flex justify-end gap-2">
              <button
                className="rounded-md border px-4 py-2"
                type="button"
                onClick={() => setRejectOpen(false)}
              >
                Cancel
              </button>
              <button
                className="rounded-md bg-[#b42318] px-4 py-2 font-semibold text-white"
                type="submit"
              >
                {approved ? "Withdraw approval" : "Reject"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
