"use client";
import { createHeaders, createIdempotencyKey } from "@/lib/idempotency";
import { X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export const emailStatuses = ["Sent", "Received", "Replied", "Bounced", "Scheduled", "No response"] as const;

export type EmailContactOption = {
  id: string;
  firstName: string;
  lastName?: string | null;
  email?: string | null;
};

export type EmailUserOption = { id: string; name: string; designation?: string | null };

type FollowUpMode = "" | "1440" | "2880" | "10080" | "custom";

const pad = (value: number) => String(value).padStart(2, "0");
const localValue = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
const formatDate = (date: Date | null) =>
  date && !Number.isNaN(date.getTime())
    ? date.toLocaleString([], { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })
    : "Set an activity date first";
export const contactLabel = (contact: EmailContactOption) =>
  `${contact.firstName} ${contact.lastName ?? ""}`.trim() + (contact.email ? ` — ${contact.email}` : " — no email on file");

export function LogEmailModal({
  company,
  contacts,
  users = [],
  currentUserId,
  initialContactId = "",
  initialSubject = "",
  initialDirection = "",
  initialStatus = "",
  onClose,
  onSaved,
}: {
  company: { id: string; name: string; email?: string | null };
  contacts: EmailContactOption[];
  users?: EmailUserOption[];
  currentUserId?: string;
  initialContactId?: string;
  initialSubject?: string;
  initialDirection?: string;
  initialStatus?: string;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [contactId, setContactId] = useState(initialContactId);
  const [subject, setSubject] = useState(initialSubject);
  const [direction, setDirection] = useState(initialDirection);
  const [status, setStatus] = useState(initialStatus);
  const [activityAt, setActivityAt] = useState(() => localValue(new Date()));
  const [followUpMode, setFollowUpMode] = useState<FollowUpMode>("");
  const [customFollowUp, setCustomFollowUp] = useState("");
  const [followUpTitle, setFollowUpTitle] = useState("");
  const [followUpAssignee, setFollowUpAssignee] = useState(currentUserId || "");
  const [body, setBody] = useState("");
  const editorRef = useRef<HTMLDivElement>(null);
  const selectionRef = useRef<Range | null>(null);
  const [activeFormat, setActiveFormat] = useState({ bold: false, italic: false, underline: false });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showErrors, setShowErrors] = useState(false);

  const sentDate = useMemo(() => (activityAt ? new Date(activityAt) : null), [activityAt]);
  const followUpDate = useMemo(() => {
    if (followUpMode === "custom") return customFollowUp ? new Date(customFollowUp) : null;
    if (!followUpMode) return null;
    return new Date(Date.now() + Number(followUpMode) * 60000);
  }, [customFollowUp, followUpMode]);
  const preview = (minutes: number) => formatDate(new Date(Date.now() + minutes * 60000));
  const selectedContact = contacts.find((contact) => contact.id === contactId) ?? null;
  const contactName = selectedContact ? `${selectedContact.firstName} ${selectedContact.lastName ?? ""}`.trim() : company.name;
  const defaultFollowUpTitle = `Follow up on email${subject.trim() ? ` “${subject.trim()}”` : ""} with ${contactName}`;
  const bodyText = body.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").trim();
  const scheduled = status === "Scheduled";
  const fieldErrors = {
    contactId: contacts.length && !contactId ? "Select who was emailed" : "",
    subject: !subject.trim() ? "Add the email subject" : "",
    direction: !direction ? "Select the email direction" : "",
    status: !status ? "Select the email status" : "",
    activityAt:
      !sentDate || Number.isNaN(sentDate.getTime())
        ? "Set when the email was sent or received"
        : !scheduled && sentDate.getTime() > Date.now() + 60000
          ? "A logged email cannot be in the future unless it is scheduled"
          : "",
    body: !bodyText ? "Add the email body or a short summary" : "",
    followUp: followUpMode && (!followUpDate || Number.isNaN(followUpDate.getTime())) ? "Pick a follow-up date and time" : followUpDate && followUpDate.getTime() < Date.now() ? "The follow-up must be in the future" : "",
    followUpAssignee: followUpMode && !followUpAssignee && !currentUserId ? "Choose a follow-up owner" : "",
  };
  const invalid = Object.values(fieldErrors).some(Boolean);
  const errorFor = (field: keyof typeof fieldErrors) => (showErrors ? fieldErrors[field] : "");
  const fieldClass = (field: keyof typeof fieldErrors, base: string) => `${base} ${errorFor(field) ? "border-[#dc2626]" : "border-[#cbd6e2]"}`;
  const required = <span className="text-[#dc2626]"> *</span>;
  const minFollowUp = localValue(new Date());

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, saving]);

  const rememberSelection = () => {
    const selection = window.getSelection();
    if (selection?.rangeCount && editorRef.current?.contains(selection.anchorNode)) {
      selectionRef.current = selection.getRangeAt(0).cloneRange();
    }
  };
  const refreshFormat = () => {
    setActiveFormat({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
    });
    rememberSelection();
  };
  const format = (command: string, value?: string) => {
    editorRef.current?.focus();
    const selection = window.getSelection();
    if (selectionRef.current && selection) {
      selection.removeAllRanges();
      selection.addRange(selectionRef.current);
    }
    try {
      document.execCommand(command, false, value);
    } catch {
      // Unsupported browser commands are ignored.
    }
    if (editorRef.current) setBody(editorRef.current.innerHTML);
    refreshFormat();
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;
    setShowErrors(true);
    if (invalid) {
      setError("Fill in the required fields highlighted below");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/emails`, {
        method: "POST",
        headers: createHeaders(createIdempotencyKey()),
        body: JSON.stringify({
          companyId: company.id,
          contactId: contactId || null,
          subject: subject.trim(),
          direction,
          status,
          activityAt: new Date(activityAt).toISOString(),
          // An email logged against the account itself still has a recipient:
          // the company inbox, so the activity never reads "Address not recorded".
          toAddress: selectedContact?.email || company.email?.trim() || null,
          body,
          followUp: followUpDate
            ? {
                enabled: true,
                title: followUpTitle.trim() || defaultFollowUpTitle,
                dueAt: followUpDate.toISOString(),
                assigneeId: followUpAssignee || currentUserId || undefined,
              }
            : undefined,
        }),
      });
      const payload = (await response.json().catch(() => null)) as { message?: string } | null;
      if (!response.ok) throw new Error(payload?.message || "Unable to log email");
      await onSaved();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to log email");
    } finally {
      setSaving(false);
    }
  };

  const strip: Array<[keyof typeof fieldErrors, string, string, (value: string) => void, string[]]> = [
    ["contactId", "Contacted", contactId, setContactId, ["", ...contacts.map((contact) => contact.id)]],
    ["direction", "Email direction", direction, setDirection, ["", "OUTBOUND", "INBOUND"]],
    ["status", "Email status", status, setStatus, ["", ...emailStatuses]],
  ];
  const optionLabel = (label: string, option: string) => {
    if (label === "Contacted") {
      if (!option) return contacts.length ? "Select a contact" : "No contact on this account";
      const contact = contacts.find((item) => item.id === option);
      return contact ? contactLabel(contact) : "Select a contact";
    }
    if (label === "Email direction") return option === "INBOUND" ? "Received" : option === "OUTBOUND" ? "Sent by us" : "Select direction";
    return option || "Select status";
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex h-dvh items-center justify-center bg-black/30 p-3"
      role="dialog"
      aria-modal="true"
      aria-label="Log email"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <form
        onSubmit={save}
        onMouseDown={(event) => event.stopPropagation()}
        className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
      >
        <div className="flex shrink-0 items-center justify-between border-b px-5 py-3">
          <h2 className="text-xl font-bold text-[#213343]">Log email</h2>
          <button type="button" aria-label="Close email form" onClick={onClose} className="rounded p-1 text-[#516f90] hover:bg-[#f1f5f9]">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          <p className="text-base font-semibold text-[#213343]">
            {selectedContact?.email ? `Email with ${contactName} (${selectedContact.email})` : `Email with ${contactName}`}
          </p>

          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <label className="text-sm text-[#666] sm:col-span-2">
              Subject{required}
              <input
                className={fieldClass("subject", "mt-2 w-full rounded border px-2 py-2 text-sm text-[#213343] focus:border-[#006b70] focus:outline-none")}
                placeholder="What was the email about?"
                required
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
              />
              {errorFor("subject") ? <span className="mt-1 block text-xs font-semibold text-[#dc2626]">{errorFor("subject")}</span> : null}
            </label>
            <label className="text-sm text-[#666]">
              Activity date{required}
              <input
                className={fieldClass("activityAt", "mt-2 w-full rounded border px-2 py-2 text-sm text-[#213343] focus:border-[#006b70] focus:outline-none")}
                type="datetime-local"
                required
                value={activityAt}
                onChange={(event) => setActivityAt(event.target.value)}
              />
              {errorFor("activityAt") ? <span className="mt-1 block text-xs font-semibold text-[#dc2626]">{errorFor("activityAt")}</span> : null}
            </label>
            <label className="text-sm text-[#666]">
              Follow-up task
              <select
                className="mt-2 w-full rounded border border-[#cbd6e2] px-3 py-2 text-sm font-semibold text-[#213343] focus:border-[#006b70] focus:outline-none"
                value={followUpMode}
                onChange={(event) => setFollowUpMode(event.target.value as FollowUpMode)}
              >
                <option value="">No follow-up</option>
                <option value="1440">Tomorrow — {preview(1440)}</option>
                <option value="2880">In 2 days — {preview(2880)}</option>
                <option value="10080">In 1 week — {preview(10080)}</option>
                <option value="custom">Custom date</option>
              </select>
              {followUpMode === "custom" ? (
                <input
                  className={fieldClass("followUp", "mt-2 w-full rounded border px-2 py-2 text-sm text-[#213343] focus:border-[#006b70] focus:outline-none")}
                  type="datetime-local"
                  min={minFollowUp}
                  required
                  value={customFollowUp}
                  onChange={(event) => setCustomFollowUp(event.target.value)}
                />
              ) : null}
              {errorFor("followUp") ? <span className="mt-1 block text-xs font-semibold text-[#dc2626]">{errorFor("followUp")}</span> : null}
            </label>
            {followUpMode ? (
              <label className="text-sm text-[#666] sm:col-span-2">
                Follow-up task title
                <input
                  className="mt-2 w-full rounded border border-[#cbd6e2] px-2 py-2 text-sm text-[#213343] focus:border-[#006b70] focus:outline-none"
                  placeholder={defaultFollowUpTitle}
                  value={followUpTitle}
                  onChange={(event) => setFollowUpTitle(event.target.value)}
                />
              </label>
            ) : null}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 border-y py-4 sm:grid-cols-4">
            {strip.map(([field, label, value, setter, options]) => (
              <label className="text-sm text-[#666]" key={label}>
                {label}
                {field === "contactId" && !contacts.length ? null : required}
                <select
                  className={`mt-2 w-full rounded border px-2 py-1.5 font-semibold text-[#213343] outline-none focus:border-[#006b70] ${errorFor(field) ? "border-[#dc2626]" : "border-transparent"}`}
                  value={value}
                  required={field !== "contactId" || contacts.length > 0}
                  disabled={field === "contactId" && !contacts.length}
                  onChange={(event) => setter(event.target.value)}
                >
                  {options.map((option) => (
                    <option key={option || "none"} value={option} disabled={!option}>
                      {optionLabel(label, option)}
                    </option>
                  ))}
                </select>
                {errorFor(field) ? <span className="mt-1 block text-xs font-semibold text-[#dc2626]">{errorFor(field)}</span> : null}
              </label>
            ))}
            <label className="text-sm text-[#666]">
              Follow-up owner{followUpMode ? required : null}
              <select
                className={`mt-2 w-full rounded border px-2 py-1.5 font-semibold text-[#213343] outline-none focus:border-[#006b70] disabled:text-[#9aaabd] ${errorFor("followUpAssignee") ? "border-[#dc2626]" : "border-transparent"}`}
                disabled={!followUpMode}
                value={followUpAssignee}
                onChange={(event) => setFollowUpAssignee(event.target.value)}
              >
                <option value="">Unassigned</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                    {user.designation ? ` — ${user.designation}` : ""}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-5">
            <p className="mb-2 text-sm text-[#666]">What did the email say?{required}</p>
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              role="textbox"
              aria-label="Email body"
              data-placeholder="Start typing to log an email..."
              className={fieldClass("body", "min-h-36 overflow-auto rounded border p-3 text-sm text-[#213343] outline-none focus:border-[#006b70] empty:before:text-[#aaa] empty:before:content-[attr(data-placeholder)]")}
              onInput={(event) => setBody(event.currentTarget.innerHTML)}
              onFocus={rememberSelection}
              onMouseUp={refreshFormat}
              onKeyUp={refreshFormat}
            />
            <div className="mt-4 flex flex-wrap items-center gap-1 border-t pt-3">
              {[
                ["bold", "Bold", "bold", "B"],
                ["italic", "Italic", "italic", "I"],
                ["underline", "Underline", "underline", "U"],
              ].map(([key, label, command, text]) => (
                <button
                  key={key}
                  type="button"
                  aria-label={label}
                  aria-pressed={activeFormat[key as keyof typeof activeFormat]}
                  className={`rounded border px-2 py-1 text-sm font-semibold ${activeFormat[key as keyof typeof activeFormat] ? "border-[#006b70] bg-[#d8eeee] text-[#005c5f]" : "border-transparent text-[#213343] hover:border-[#cbd6e2] hover:bg-[#f7f9fb]"}`}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => format(command)}
                >
                  {key === "bold" ? <strong>{text}</strong> : key === "italic" ? <em>{text}</em> : <u>{text}</u>}
                </button>
              ))}
              <button type="button" aria-label="Remove formatting" className="rounded px-2 py-1 text-sm font-semibold text-[#213343] hover:bg-[#f7f9fb]" onMouseDown={(event) => event.preventDefault()} onClick={() => format("removeFormat")}>Tt</button>
              <button type="button" aria-label="Bulleted list" className="rounded px-2 py-1 text-sm font-semibold text-[#213343] hover:bg-[#f7f9fb]" onMouseDown={(event) => event.preventDefault()} onClick={() => format("insertUnorderedList")}>List</button>
              <button type="button" aria-label="Numbered list" className="rounded px-2 py-1 text-sm font-semibold text-[#213343] hover:bg-[#f7f9fb]" onMouseDown={(event) => event.preventDefault()} onClick={() => format("insertOrderedList")}>1. List</button>
              <button type="button" aria-label="Insert link" className="rounded px-2 py-1 text-sm font-semibold text-[#213343] hover:bg-[#f7f9fb]" onMouseDown={(event) => event.preventDefault()} onClick={() => format("createLink", window.prompt("Link URL") || "")}>Link</button>
            </div>
            {errorFor("body") ? <p className="mt-2 text-xs font-semibold text-[#dc2626]">{errorFor("body")}</p> : null}
          </div>

          <p className="mt-4 border-t pt-4 text-sm font-semibold text-[#213343]">Associated with {company.name}</p>
          {error ? <p className="mt-3 rounded bg-red-50 p-2 text-sm text-red-700">{error}</p> : null}
        </div>

        <div className="flex shrink-0 justify-end gap-2 border-t px-5 py-4">
          <button type="button" className="rounded-full border border-[#cbd6e2] px-6 py-3 font-semibold text-[#213343] hover:bg-[#f7f9fb]" onClick={onClose}>
            Cancel
          </button>
          <button disabled={saving || (showErrors && invalid)} className="rounded-full bg-[#005b5d] px-6 py-3 font-bold text-white disabled:opacity-60" type="submit">
            {saving ? "Logging..." : "Log email"}
          </button>
        </div>
      </form>
    </div>
  );
}
