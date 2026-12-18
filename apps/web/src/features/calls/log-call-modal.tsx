"use client";
import { createHeaders, createIdempotencyKey } from "@/lib/idempotency";
import { X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export const callOutcomes = [
  "Connected",
  "Left live message",
  "Left voicemail",
  "Meeting booked",
  "No answer",
  "Wrong number",
] as const;

export type CallContactOption = {
  id: string;
  firstName: string;
  lastName?: string | null;
  email?: string | null;
};

export type CallUserOption = { id: string; name: string; designation?: string | null };

type FollowUpMode = "" | "1440" | "2880" | "10080" | "custom";

const pad = (value: number) => String(value).padStart(2, "0");
const localValue = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
const formatDate = (date: Date | null) =>
  date && !Number.isNaN(date.getTime())
    ? date.toLocaleString([], { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })
    : "Set a call date first";
const contactLabel = (contact: CallContactOption) =>
  `${contact.firstName} ${contact.lastName ?? ""}`.trim() + (contact.email ? ` — ${contact.email}` : "");

export function LogCallModal({
  company,
  contacts,
  users = [],
  currentUserId,
  onClose,
  onSaved,
}: {
  company: { id: string; name: string };
  contacts: CallContactOption[];
  users?: CallUserOption[];
  currentUserId?: string;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [contactId, setContactId] = useState("");
  const [outcome, setOutcome] = useState("");
  const [direction, setDirection] = useState("");
  const [activityAt, setActivityAt] = useState(() => localValue(new Date()));
  const [followUpMode, setFollowUpMode] = useState<FollowUpMode>("");
  const [customFollowUp, setCustomFollowUp] = useState("");
  const [followUpTitle, setFollowUpTitle] = useState("");
  const [followUpAssignee, setFollowUpAssignee] = useState(currentUserId || "");
  const [notes, setNotes] = useState("");
  const editorRef = useRef<HTMLDivElement>(null);
  const selectionRef = useRef<Range | null>(null);
  const [activeFormat, setActiveFormat] = useState({ bold: false, italic: false, underline: false });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showErrors, setShowErrors] = useState(false);

  const callDate = useMemo(() => (activityAt ? new Date(activityAt) : null), [activityAt]);
  const followUpDate = useMemo(() => {
    if (followUpMode === "custom") return customFollowUp ? new Date(customFollowUp) : null;
    if (!followUpMode) return null;
    return new Date(Date.now() + Number(followUpMode) * 60000);
  }, [customFollowUp, followUpMode]);
  const preview = (minutes: number) => formatDate(new Date(Date.now() + minutes * 60000));
  const selectedContact = contacts.find((contact) => contact.id === contactId) ?? null;
  const defaultFollowUpTitle = `Follow up on ${outcome ? `${outcome.toLowerCase()} ` : ""}call with ${selectedContact ? `${selectedContact.firstName} ${selectedContact.lastName ?? ""}`.trim() : company.name}`;
  const noteText = notes.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").trim();
  const fieldErrors = {
    contactId: contacts.length && !contactId ? "Select who was contacted" : "",
    outcome: !outcome ? "Select the call outcome" : "",
    direction: !direction ? "Select the call direction" : "",
    activityAt: !callDate || Number.isNaN(callDate.getTime()) ? "Set when the call happened" : callDate.getTime() > Date.now() + 60000 ? "A logged call cannot be in the future" : "",
    notes: !noteText ? "Describe what happened on the call" : "",
    followUp: followUpMode && (!followUpDate || Number.isNaN(followUpDate.getTime())) ? "Pick a follow-up date and time" : followUpDate && followUpDate.getTime() < Date.now() ? "The follow-up must be in the future" : "",
    followUpAssignee: followUpMode && !followUpAssignee && !currentUserId ? "Choose a follow-up owner" : "",
  };
  const invalid = Object.values(fieldErrors).some(Boolean);
  const errorFor = (field: keyof typeof fieldErrors) => (showErrors ? fieldErrors[field] : "");
  const fieldClass = (field: keyof typeof fieldErrors, base: string) => `${base} ${errorFor(field) ? "border-[#dc2626]" : "border-[#cbd6e2]"}`;
  const required = <span className="text-[#dc2626]"> *</span>;
  const maxDateTime = localValue(new Date());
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
    if (editorRef.current) setNotes(editorRef.current.innerHTML);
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
      const response = await fetch(`${API_URL}/calls`, {
        method: "POST",
        headers: createHeaders(createIdempotencyKey()),
        body: JSON.stringify({
          companyId: company.id,
          contactId: contactId || null,
          outcome,
          direction,
          activityAt: new Date(activityAt).toISOString(),
          notes,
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
      if (!response.ok) throw new Error(payload?.message || "Unable to log call");
      await onSaved();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to log call");
    } finally {
      setSaving(false);
    }
  };

  const strip: Array<[keyof typeof fieldErrors, string, string, (value: string) => void, string[]]> = [
    ["contactId", "Contacted", contactId, setContactId, ["", ...contacts.map((contact) => contact.id)]],
    ["outcome", "Call outcome", outcome, setOutcome, ["", ...callOutcomes]],
    ["direction", "Call direction", direction, setDirection, ["", "OUTBOUND", "INBOUND"]],
  ];
  const optionLabel = (label: string, option: string) => {
    if (label === "Contacted") {
      if (!option) return contacts.length ? "Select a contact" : "No contact on this account";
      const contact = contacts.find((item) => item.id === option);
      return contact ? contactLabel(contact) : "Select a contact";
    }
    if (label === "Call direction") return option === "INBOUND" ? "Inbound" : option === "OUTBOUND" ? "Outbound" : "Select direction";
    return option || "Select outcome";
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex h-dvh items-center justify-center bg-black/30 p-3"
      role="dialog"
      aria-modal="true"
      aria-label="Log call"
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
          <h2 className="text-xl font-bold text-[#213343]">Log call</h2>
          <button type="button" aria-label="Close call form" onClick={onClose} className="rounded p-1 text-[#516f90] hover:bg-[#f1f5f9]">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          <p className="text-base font-semibold text-[#213343]">
            {selectedContact
              ? `Call with ${selectedContact.firstName} ${selectedContact.lastName ?? ""}`.trim()
              : `Call with ${company.name}`}
          </p>

          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <label className="text-sm text-[#666]">
              Call date and time{required}
              <input
                className={fieldClass("activityAt", "mt-2 w-full rounded border px-2 py-2 text-sm text-[#213343] focus:border-[#006b70] focus:outline-none")}
                type="datetime-local"
                max={maxDateTime}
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
            <p className="mb-2 text-sm text-[#666]">What happened on the call?{required}</p>
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              role="textbox"
              aria-label="Call notes"
              data-placeholder="Start typing to log the call..."
              className={fieldClass("notes", "min-h-36 overflow-auto rounded border p-3 text-sm text-[#213343] outline-none focus:border-[#006b70] empty:before:text-[#aaa] empty:before:content-[attr(data-placeholder)]")}
              onInput={(event) => setNotes(event.currentTarget.innerHTML)}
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
            {errorFor("notes") ? <p className="mt-2 text-xs font-semibold text-[#dc2626]">{errorFor("notes")}</p> : null}
          </div>

          <p className="mt-4 border-t pt-4 text-sm font-semibold text-[#213343]">Associated with {company.name}</p>
          {error ? <p className="mt-3 rounded bg-red-50 p-2 text-sm text-red-700">{error}</p> : null}
        </div>

        <div className="flex shrink-0 justify-end gap-2 border-t px-5 py-4">
          <button type="button" className="rounded-full border border-[#cbd6e2] px-6 py-3 font-semibold text-[#213343] hover:bg-[#f7f9fb]" onClick={onClose}>
            Cancel
          </button>
          <button disabled={saving || (showErrors && invalid)} className="rounded-full bg-[#005b5d] px-6 py-3 font-bold text-white disabled:opacity-60" type="submit">
            {saving ? "Logging..." : "Log call"}
          </button>
        </div>
      </form>
    </div>
  );
}
