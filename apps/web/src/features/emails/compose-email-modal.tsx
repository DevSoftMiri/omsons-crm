"use client";
import { createHeaders, createIdempotencyKey } from "@/lib/idempotency";
import { ExternalLink, Paperclip, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { EmailContactOption } from "./log-email-modal";

type ConnectedMailbox = { id: string; address: string; provider: string };
const MAX_ATTACHMENT_BYTES = 20 * 1024 * 1024;
const readableSize = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
const PROVIDER_KEY = "omsons-crm:mail-provider";

type ProviderId = "gmail" | "outlook" | "outlookLive" | "yahoo" | "default";

const providers: Array<{ id: ProviderId; label: string; hint: string }> = [
  { id: "gmail", label: "Gmail", hint: "mail.google.com — opens the account you are signed in to" },
  { id: "outlook", label: "Outlook (work or school)", hint: "outlook.office.com" },
  { id: "outlookLive", label: "Outlook.com", hint: "outlook.live.com" },
  { id: "yahoo", label: "Yahoo Mail", hint: "mail.yahoo.com" },
  { id: "default", label: "Default mail app", hint: "Opens Outlook, Mail or whatever handles mailto: on this device" },
];

export function composeUrl(provider: ProviderId, to: string, cc: string, subject: string, body: string) {
  const encode = encodeURIComponent;
  switch (provider) {
    case "gmail":
      return `https://mail.google.com/mail/?view=cm&fs=1&to=${encode(to)}${cc ? `&cc=${encode(cc)}` : ""}&su=${encode(subject)}&body=${encode(body)}`;
    case "outlook":
      return `https://outlook.office.com/mail/deeplink/compose?to=${encode(to)}${cc ? `&cc=${encode(cc)}` : ""}&subject=${encode(subject)}&body=${encode(body)}`;
    case "outlookLive":
      return `https://outlook.live.com/mail/0/deeplink/compose?to=${encode(to)}${cc ? `&cc=${encode(cc)}` : ""}&subject=${encode(subject)}&body=${encode(body)}`;
    case "yahoo":
      return `https://compose.mail.yahoo.com/?to=${encode(to)}${cc ? `&cc=${encode(cc)}` : ""}&subject=${encode(subject)}&body=${encode(body)}`;
    default:
      return `mailto:${encode(to)}?${cc ? `cc=${encode(cc)}&` : ""}subject=${encode(subject)}&body=${encode(body)}`;
  }
}

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
// Marks the "To" choice that means the account's own email rather than a contact.
const COMPANY_OPTION = "company";
const nameOf = (contact: EmailContactOption) => `${contact.firstName} ${contact.lastName ?? ""}`.trim();

export function ComposeEmailModal({
  company,
  contacts,
  onClose,
  onOpened,
  onLogged,
}: {
  company: { id: string; name: string; email?: string | null };
  contacts: EmailContactOption[];
  onClose: () => void;
  onOpened: (providerLabel: string, to: string) => void;
  onLogged: () => Promise<void>;
}) {
  const reachable = contacts.filter((contact) => contact.email && isEmail(contact.email));
  // The account's own address, offered alongside the contacts so mail to a
  // company inbox does not have to be typed in by hand every time.
  const companyAddress = company.email && isEmail(company.email) ? company.email.trim() : "";
  // A named contact is the better default; the company inbox only stands in
  // when nobody on the account has an address.
  const [contactId, setContactId] = useState(reachable[0]?.id ?? (companyAddress ? COMPANY_OPTION : "custom"));
  const [customTo, setCustomTo] = useState("");
  const [cc, setCc] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [provider, setProvider] = useState<ProviderId>("gmail");
  const [logIt, setLogIt] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showErrors, setShowErrors] = useState(false);
  // Set when the browser refuses window.open. The draft is not lost: the URL is
  // offered as a real link, which a click opens without hitting the blocker.
  const [blockedUrl, setBlockedUrl] = useState("");
  const [copied, setCopied] = useState(false);
  // Null while we are still asking the API; undefined-ish states would make the
  // modal flash the wrong mode on open.
  const [mailbox, setMailbox] = useState<ConnectedMailbox | null>(null);
  const [mailboxChecked, setMailboxChecked] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem(PROVIDER_KEY) as ProviderId | null;
    if (stored && providers.some((item) => item.id === stored)) setProvider(stored);
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const response = await fetch(`${API_URL}/mail/accounts`, {
          cache: "no-store",
          headers: createHeaders(createIdempotencyKey()),
        });
        const payload = await response.json().catch(() => null);
        const connected = (payload?.accounts ?? []).find(
          (item: { status?: string }) => item.status === "CONNECTED",
        );
        if (active) setMailbox(connected ?? null);
      } catch {
        // No mailbox endpoint or no connection: fall back to the hand-off.
      } finally {
        if (active) setMailboxChecked(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  const selectedContact = reachable.find((contact) => contact.id === contactId) ?? null;
  const to = contactId === "custom"
    ? customTo.trim()
    : contactId === COMPANY_OPTION
      ? companyAddress
      : (selectedContact?.email ?? "").trim();
  const ccList = cc.split(/[,;]/).map((item) => item.trim()).filter(Boolean);
  const fieldErrors = {
    to: !to ? "Choose who the email goes to" : !isEmail(to) ? "That does not look like an email address" : "",
    cc: ccList.some((item) => !isEmail(item)) ? "One of the Cc addresses is not valid" : "",
    subject: !subject.trim() ? "Add a subject so the email is easy to find later" : "",
  };
  const invalid = Object.values(fieldErrors).some(Boolean);
  const errorFor = (field: keyof typeof fieldErrors) => (showErrors ? fieldErrors[field] : "");
  const inputClass = (field: keyof typeof fieldErrors) =>
    `mt-2 w-full rounded border px-3 py-2 text-sm text-[#213343] focus:border-[#006b70] focus:outline-none ${errorFor(field) ? "border-[#dc2626]" : "border-[#cbd6e2]"}`;
  const required = <span className="text-[#dc2626]"> *</span>;
  const providerLabel = providers.find((item) => item.id === provider)?.label ?? "your mail app";

  // `status` tells the truth about what happened: "Sent" once the draft is
  // actually open in a mailbox, "Scheduled" when it was only recorded here.
  const logEmail = async (status: "Sent" | "Scheduled") => {
    setBusy(true);
    try {
      const response = await fetch(`${API_URL}/emails`, {
        method: "POST",
        headers: createHeaders(createIdempotencyKey()),
        body: JSON.stringify({
          companyId: company.id,
          contactId: selectedContact?.id ?? null,
          subject: subject.trim(),
          direction: "OUTBOUND",
          status,
          activityAt: new Date().toISOString(),
          toAddress: to,
          body: message
            ? message.split(/\n{2,}/).map((block) => `<p>${block.replace(/\n/g, "<br />").replace(/</g, "&lt;")}</p>`).join("")
            : status === "Sent"
              ? `<p><em>Composed in ${providerLabel}. No body was drafted in the CRM.</em></p>`
              : `<p><em>Drafted in the CRM. The ${providerLabel} tab was blocked, so it was not opened from here.</em></p>`,
        }),
      });
      const payload = (await response.json().catch(() => null)) as { message?: string } | null;
      if (!response.ok) throw new Error(payload?.message || "The email could not be logged");
      await onLogged();
      return true;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The email could not be logged");
      return false;
    } finally {
      setBusy(false);
    }
  };

  /**
   * Sends through the user's own connected mailbox. Multipart, because the
   * attachments ride along in the same request.
   */
  const sendFromCrm = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setShowErrors(true);
    if (invalid) {
      setError("Fill in the required fields highlighted below");
      return;
    }
    const total = files.reduce((sum, file) => sum + file.size, 0);
    if (total > MAX_ATTACHMENT_BYTES) {
      setError(`Attachments total ${readableSize(total)}; the limit is 20 MB`);
      return;
    }
    setError("");
    setBusy(true);
    try {
      const form = new FormData();
      form.append("companyId", company.id);
      if (selectedContact?.id) form.append("contactId", selectedContact.id);
      form.append("to", to);
      if (ccList.length) form.append("cc", ccList.join(","));
      form.append("subject", subject.trim());
      form.append("text", message);
      if (message.trim())
        form.append(
          "html",
          message
            .split(/\n{2,}/)
            .map(
              (block) =>
                `<p>${block.replace(/</g, "&lt;").replace(/\n/g, "<br />")}</p>`,
            )
            .join(""),
        );
      for (const file of files) form.append("attachments", file, file.name);

      // Let the browser set the multipart boundary: only the auth header here.
      const headers = createHeaders(createIdempotencyKey()) as Record<string, string>;
      delete headers["Content-Type"];

      const response = await fetch(`${API_URL}/emails/send`, {
        method: "POST",
        headers,
        body: form,
      });
      const payload = (await response.json().catch(() => null)) as
        | { message?: string }
        | null;
      if (!response.ok)
        throw new Error(payload?.message || "The email could not be sent");
      await onLogged();
      onClose();
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "The email could not be sent",
      );
    } finally {
      setBusy(false);
    }
  };

  const open = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setShowErrors(true);
    if (invalid) {
      setError("Fill in the required fields highlighted below");
      return;
    }
    setError("");
    window.localStorage.setItem(PROVIDER_KEY, provider);
    const url = composeUrl(provider, to, ccList.join(","), subject.trim(), message);
    // Open first: browsers block popups opened after an await.
    // Do NOT pass "noopener" here: window.open() returns null whenever that
    // feature is set, even when the tab opened fine, which made every send look
    // blocked. Clearing .opener afterwards gives the same protection.
    const opened = window.open(url, "_blank");
    if (opened) {
      try {
        opened.opener = null;
      } catch {
        // Cross-origin targets may refuse the write; the tab still opened.
      }
    }
    if (!opened && provider !== "default") {
      // The draft is kept and offered as a link rather than thrown away. The
      // email is not logged yet, because nothing has been sent.
      setBlockedUrl(url);
      return;
    }
    onOpened(providerLabel, to);
    if (!logIt) {
      onClose();
      return;
    }
    if (await logEmail("Sent")) onClose();
  };

  // Used by the blocked-popup fallback: the anchor itself opens the tab, so
  // only the logging is left to do here.
  const afterFallbackOpen = async () => {
    setBlockedUrl("");
    onOpened(providerLabel, to);
    if (!logIt) {
      onClose();
      return;
    }
    if (await logEmail("Sent")) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex h-dvh items-center justify-center bg-black/30 p-3"
      role="dialog"
      aria-modal="true"
      aria-label="Create an email"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <form
        onSubmit={mailbox ? sendFromCrm : open}
        onMouseDown={(event) => event.stopPropagation()}
        className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
      >
        <div className="flex shrink-0 items-center justify-between border-b px-5 py-3">
          <h2 className="text-xl font-bold text-[#213343]">Create an email</h2>
          <button type="button" aria-label="Close email composer" onClick={onClose} className="rounded p-1 text-[#516f90] hover:bg-[#f1f5f9]">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {mailbox ? (
            <p className="rounded-lg border border-[#cfe7e7] bg-[#f1fafa] px-3 py-2 text-sm text-[#005b5d]">
              Sending as <strong>{mailbox.address}</strong>. The email goes out
              from your own mailbox and the reply is filed against this account
              automatically.
            </p>
          ) : mailboxChecked ? (
            <p className="rounded-lg border border-[#dbe4ed] bg-[#f7f9fb] px-3 py-2 text-sm text-[#516f90]">
              No mailbox is connected, so the CRM will hand this draft to your
              browser mailbox in a new tab instead of sending it.{" "}
              <Link
                className="font-semibold text-[#005b5d] underline"
                href="/settings/email"
              >
                Connect your mailbox
              </Link>{" "}
              to send directly from here.
            </p>
          ) : (
            <p className="text-sm text-[#8293a6]">Checking your mailbox…</p>
          )}

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <label className="text-sm text-[#666]">
              To{required}
              <select
                className={inputClass("to")}
                value={contactId}
                onChange={(event) => setContactId(event.target.value)}
              >
                {reachable.length || companyAddress ? null : <option value="" disabled>No contact on this account has an email address</option>}
                {reachable.map((contact) => (
                  <option key={contact.id} value={contact.id}>
                    {nameOf(contact)} — {contact.email}
                  </option>
                ))}
                {companyAddress ? (
                  <option value={COMPANY_OPTION}>
                    {company.name} (company email) — {companyAddress}
                  </option>
                ) : null}
                <option value="custom">Another address…</option>
              </select>
              {contactId === "custom" ? (
                <input
                  className={inputClass("to")}
                  type="email"
                  placeholder="name@company.com"
                  value={customTo}
                  onChange={(event) => setCustomTo(event.target.value)}
                />
              ) : null}
              {errorFor("to") ? <span className="mt-1 block text-xs font-semibold text-[#dc2626]">{errorFor("to")}</span> : null}
            </label>
            <label className="text-sm text-[#666]">
              Cc
              <input
                className={inputClass("cc")}
                placeholder="Separate addresses with commas"
                value={cc}
                onChange={(event) => setCc(event.target.value)}
              />
              {errorFor("cc") ? <span className="mt-1 block text-xs font-semibold text-[#dc2626]">{errorFor("cc")}</span> : null}
            </label>
            <label className="text-sm text-[#666] sm:col-span-2">
              Subject{required}
              <input
                className={inputClass("subject")}
                placeholder={`${company.name} — following up`}
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
              />
              {errorFor("subject") ? <span className="mt-1 block text-xs font-semibold text-[#dc2626]">{errorFor("subject")}</span> : null}
            </label>
          </div>

          <label className="mt-5 block text-sm text-[#666]">
            Message
            <textarea
              className="mt-2 min-h-36 w-full rounded border border-[#cbd6e2] p-3 text-sm text-[#213343] focus:border-[#006b70] focus:outline-none"
              placeholder={`Hi ${selectedContact ? selectedContact.firstName : "there"},`}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />
            <span className="mt-1 block text-xs text-[#8293a6]">Plain text only — your mailbox is where you format and send it.</span>
          </label>

          {mailbox ? (
            <div className="mt-5 border-y py-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#213343]">
                  Attachments
                </span>
                <button
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#cbd6e2] px-3 py-1.5 text-xs font-semibold text-[#213343] hover:bg-[#f7f9fb]"
                  onClick={() => fileInputRef.current?.click()}
                  type="button"
                >
                  <Paperclip className="h-3.5 w-3.5" />
                  Add files
                </button>
              </div>
              <input
                className="hidden"
                multiple
                ref={fileInputRef}
                type="file"
                onChange={(event) => {
                  setFiles((current) => [
                    ...current,
                    ...Array.from(event.target.files ?? []),
                  ]);
                  event.target.value = "";
                }}
              />
              {files.length ? (
                <ul className="mt-3 space-y-1.5">
                  {files.map((file, index) => (
                    <li
                      className="flex items-center justify-between gap-3 rounded-lg border border-[#e4e9ee] px-3 py-2 text-sm"
                      key={`${file.name}-${index}`}
                    >
                      <span className="min-w-0 truncate text-[#213343]">
                        {file.name}
                        <span className="ml-2 text-xs text-[#8293a6]">
                          {readableSize(file.size)}
                        </span>
                      </span>
                      <button
                        aria-label={`Remove ${file.name}`}
                        className="shrink-0 rounded p-1 text-[#8293a6] hover:bg-[#f1f5f9] hover:text-[#b23c17]"
                        onClick={() =>
                          setFiles((current) =>
                            current.filter((_, position) => position !== index),
                          )
                        }
                        type="button"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-[#8293a6]">
                  Up to 20 MB in total.
                </p>
              )}
            </div>
          ) : (
          <fieldset className="mt-5 border-y py-4">
            <legend className="text-sm font-semibold text-[#213343]">Open the draft in</legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {providers.map((item) => (
                <label
                  key={item.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 ${provider === item.id ? "border-[#006b70] bg-[#f1fafa]" : "border-[#dbe4ed] hover:bg-[#f7f9fb]"}`}
                >
                  <input
                    className="mt-1"
                    type="radio"
                    name="mail-provider"
                    checked={provider === item.id}
                    onChange={() => setProvider(item.id)}
                  />
                  <span>
                    <span className="block text-sm font-semibold text-[#213343]">{item.label}</span>
                    <span className="block text-xs text-[#8293a6]">{item.hint}</span>
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-3 text-xs text-[#8293a6]">Your choice is remembered on this device.</p>
          </fieldset>
          )}

          <label
            className={`mt-4 flex items-start gap-3 text-sm text-[#213343] ${mailbox ? "hidden" : ""}`}
          >
            <input className="mt-1" type="checkbox" checked={logIt} onChange={(event) => setLogIt(event.target.checked)} />
            <span>
              Log this email on the account timeline
              <span className="block text-xs text-[#8293a6]">Recorded as sent from the CRM. Untick if you are only drafting.</span>
            </span>
          </label>

          <p className="mt-4 border-t pt-4 text-sm font-semibold text-[#213343]">Associated with {company.name}</p>
          {blockedUrl ? (
            <div className="mt-3 rounded-lg border border-[#f3c9bb] bg-[#fff6f3] p-4">
              <p className="text-sm font-semibold text-[#b23c17]">
                Your browser blocked the new tab
              </p>
              <p className="mt-1 text-sm text-[#7a5243]">
                Nothing is lost — your draft is still here. Use the button below
                to open it in {providerLabel}, or allow pop-ups for this site to
                skip this step next time.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <a
                  className="inline-flex items-center gap-2 rounded-full bg-[#005b5d] px-4 py-2 text-sm font-bold text-white hover:bg-[#00494b]"
                  href={blockedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => void afterFallbackOpen()}
                >
                  <ExternalLink className="h-4 w-4" />
                  Open in {providerLabel}
                </a>
                <button
                  className="rounded-full border border-[#cbd6e2] bg-white px-4 py-2 text-sm font-semibold text-[#213343] hover:bg-[#f7f9fb]"
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(blockedUrl);
                      setCopied(true);
                      window.setTimeout(() => setCopied(false), 2000);
                    } catch {
                      setError("Could not copy the link. Select and copy it manually.");
                    }
                  }}
                >
                  {copied ? "Link copied" : "Copy link"}
                </button>
                {logIt ? (
                  <button
                    className="rounded-full border border-[#cbd6e2] bg-white px-4 py-2 text-sm font-semibold text-[#213343] hover:bg-[#f7f9fb] disabled:opacity-60"
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      // Recorded as Scheduled, not Sent: the mailbox never opened.
                      if (await logEmail("Scheduled")) onClose();
                    }}
                  >
                    {busy ? "Logging..." : "Log without opening"}
                  </button>
                ) : null}
              </div>
              <p className="mt-2 break-all text-xs text-[#8293a6]">
                Sending to {to}
              </p>
            </div>
          ) : null}
          {error ? <p className="mt-3 rounded bg-red-50 p-2 text-sm text-red-700">{error}</p> : null}
        </div>

        <div className="flex shrink-0 justify-end gap-2 border-t px-5 py-4">
          <button type="button" className="rounded-full border border-[#cbd6e2] px-6 py-3 font-semibold text-[#213343] hover:bg-[#f7f9fb]" onClick={onClose}>
            Cancel
          </button>
          <button disabled={busy || (showErrors && invalid)} className="inline-flex items-center gap-2 rounded-full bg-[#005b5d] px-6 py-3 font-bold text-white disabled:opacity-60" type="submit">
            {mailbox ? (
              <>
                <Send className="h-4 w-4" />
                {busy ? "Sending..." : "Send email"}
              </>
            ) : (
              <>
                <ExternalLink className="h-4 w-4" />
                {busy ? "Opening..." : `Open in ${providerLabel}`}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
