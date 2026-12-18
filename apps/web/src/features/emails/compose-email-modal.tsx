"use client";
import { createHeaders, createIdempotencyKey } from "@/lib/idempotency";
import { ExternalLink, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { EmailContactOption } from "./log-email-modal";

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
const nameOf = (contact: EmailContactOption) => `${contact.firstName} ${contact.lastName ?? ""}`.trim();

export function ComposeEmailModal({
  company,
  contacts,
  onClose,
  onOpened,
  onLogged,
}: {
  company: { id: string; name: string };
  contacts: EmailContactOption[];
  onClose: () => void;
  onOpened: (providerLabel: string, to: string) => void;
  onLogged: () => Promise<void>;
}) {
  const reachable = contacts.filter((contact) => contact.email && isEmail(contact.email));
  const [contactId, setContactId] = useState(reachable[0]?.id ?? "custom");
  const [customTo, setCustomTo] = useState("");
  const [cc, setCc] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [provider, setProvider] = useState<ProviderId>("gmail");
  const [logIt, setLogIt] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showErrors, setShowErrors] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(PROVIDER_KEY) as ProviderId | null;
    if (stored && providers.some((item) => item.id === stored)) setProvider(stored);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  const selectedContact = reachable.find((contact) => contact.id === contactId) ?? null;
  const to = contactId === "custom" ? customTo.trim() : (selectedContact?.email ?? "").trim();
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
    // Open first: browsers block popups opened after an await.
    const opened = window.open(composeUrl(provider, to, ccList.join(","), subject.trim(), message), "_blank", "noopener,noreferrer");
    if (!opened && provider !== "default") {
      setError(`Your browser blocked the new tab. Allow pop-ups for this site, or copy the address ${to} into ${providerLabel} yourself.`);
      return;
    }
    onOpened(providerLabel, to);
    if (!logIt) {
      onClose();
      return;
    }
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
          status: "Sent",
          activityAt: new Date().toISOString(),
          toAddress: to,
          body: message
            ? message.split(/\n{2,}/).map((block) => `<p>${block.replace(/\n/g, "<br />").replace(/</g, "&lt;")}</p>`).join("")
            : `<p><em>Composed in ${providerLabel}. No body was drafted in the CRM.</em></p>`,
        }),
      });
      const payload = (await response.json().catch(() => null)) as { message?: string } | null;
      if (!response.ok) throw new Error(payload?.message || "The email opened, but it could not be logged");
      await onLogged();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The email opened, but it could not be logged");
    } finally {
      setBusy(false);
    }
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
        onSubmit={open}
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
          <p className="text-sm text-[#516f90]">
            The CRM does not send mail itself. It hands the draft to whichever mailbox you are signed in to in this browser, in a new tab.
          </p>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <label className="text-sm text-[#666]">
              To{required}
              <select
                className={inputClass("to")}
                value={contactId}
                onChange={(event) => setContactId(event.target.value)}
              >
                {reachable.length ? null : <option value="" disabled>No contact on this account has an email address</option>}
                {reachable.map((contact) => (
                  <option key={contact.id} value={contact.id}>
                    {nameOf(contact)} — {contact.email}
                  </option>
                ))}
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

          <label className="mt-4 flex items-start gap-3 text-sm text-[#213343]">
            <input className="mt-1" type="checkbox" checked={logIt} onChange={(event) => setLogIt(event.target.checked)} />
            <span>
              Log this email on the account timeline
              <span className="block text-xs text-[#8293a6]">Recorded as sent from the CRM. Untick if you are only drafting.</span>
            </span>
          </label>

          <p className="mt-4 border-t pt-4 text-sm font-semibold text-[#213343]">Associated with {company.name}</p>
          {error ? <p className="mt-3 rounded bg-red-50 p-2 text-sm text-red-700">{error}</p> : null}
        </div>

        <div className="flex shrink-0 justify-end gap-2 border-t px-5 py-4">
          <button type="button" className="rounded-full border border-[#cbd6e2] px-6 py-3 font-semibold text-[#213343] hover:bg-[#f7f9fb]" onClick={onClose}>
            Cancel
          </button>
          <button disabled={busy || (showErrors && invalid)} className="inline-flex items-center gap-2 rounded-full bg-[#005b5d] px-6 py-3 font-bold text-white disabled:opacity-60" type="submit">
            <ExternalLink className="h-4 w-4" />
            {busy ? "Opening..." : `Open in ${providerLabel}`}
          </button>
        </div>
      </form>
    </div>
  );
}
