"use client";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/features/auth/auth-provider";
import { createHeaders, createIdempotencyKey } from "@/lib/idempotency";
import {
  AlertTriangle,
  CheckCircle2,
  Mail,
  RefreshCw,
  ShieldCheck,
  Unplug,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

type ProviderId = "GMAIL" | "MICROSOFT";
type MailAccount = {
  id: string;
  provider: ProviderId;
  address: string;
  status: "CONNECTED" | "NEEDS_RECONSENT" | "REVOKED";
  scopes: string[];
  lastSyncedAt?: string | null;
  lastSyncError?: string | null;
  initialSyncDoneAt?: string | null;
  createdAt?: string;
};
type AccountsPayload = {
  accounts: MailAccount[];
  availableProviders: ProviderId[];
  encryptionReady: boolean;
};

const PROVIDER_LABEL: Record<ProviderId, string> = {
  GMAIL: "Gmail / Google Workspace",
  MICROSOFT: "Microsoft 365 / Outlook",
};

const when = (value?: string | null) =>
  value
    ? new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Never";

export function EmailSettingsPage() {
  const { user } = useAuth();
  const params = useSearchParams();
  const [data, setData] = useState<AccountsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/mail/accounts`, {
        cache: "no-store",
        headers: createHeaders(createIdempotencyKey()),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok)
        throw new Error(payload?.message || "Unable to load mailbox settings");
      setData(payload as AccountsPayload);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  // The OAuth callback redirects back here with the outcome in the query.
  useEffect(() => {
    const connected = params.get("connected");
    const failed = params.get("error");
    if (connected) setNotice(`${connected} is connected.`);
    if (failed) setError(failed);
    if (connected || failed)
      window.history.replaceState({}, "", "/settings/email");
  }, [params]);

  const connect = async (provider: ProviderId) => {
    setBusy(provider);
    setError("");
    try {
      const response = await fetch(`${API_URL}/mail/connect/${provider}`, {
        method: "POST",
        headers: createHeaders(createIdempotencyKey()),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok)
        throw new Error(payload?.message || "Unable to start the connection");
      // Full-page navigation, not a popup: providers refuse to render their
      // consent screen inside a frame, and a redirect cannot be blocked.
      window.location.href = payload.url;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to connect");
      setBusy("");
    }
  };

  const act = async (id: string, path: string, method: string, done: string) => {
    setBusy(id);
    setError("");
    try {
      const response = await fetch(`${API_URL}/mail/accounts/${id}${path}`, {
        method,
        headers: createHeaders(createIdempotencyKey()),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.message || "That did not work");
      setNotice(done);
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "That did not work");
    } finally {
      setBusy("");
    }
  };

  const accounts = data?.accounts ?? [];
  const available = data?.availableProviders ?? [];

  return (
    <AppShell>
      <main className="mx-auto max-w-[900px] px-4 py-6">
        <header className="mb-5">
          <h1 className="text-2xl font-bold tracking-tight text-[#172235]">
            Email
          </h1>
          <p className="text-sm text-[#718096]">
            Connect your mailbox so the CRM can send from your own address and
            file replies against the right account.
          </p>
        </header>

        {notice ? (
          <p className="mb-4 flex items-center gap-2 rounded-lg border border-[#b7e4c7] bg-[#edf9f2] px-4 py-3 text-sm text-[#17844b]">
            <CheckCircle2 className="h-4 w-4" />
            {notice}
          </p>
        ) : null}
        {error ? (
          <p className="mb-4 flex items-start gap-2 rounded-lg border border-[#f3c9bb] bg-[#fff6f3] px-4 py-3 text-sm text-[#b23c17]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </p>
        ) : null}

        <div className="rounded-xl border border-[#e4e9ee] bg-white p-4">
          <div className="flex items-center gap-2 border-b border-[#eef1f4] pb-3">
            <Mail className="h-4 w-4 text-[#5c7187]" />
            <h2 className="text-sm font-bold text-[#26364a]">
              Connected mailbox
            </h2>
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm text-[#718096]">Loading…</p>
          ) : accounts.length ? (
            <div className="divide-y divide-[#f1f4f7]">
              {accounts.map((account) => (
                <div
                  className="flex flex-wrap items-center justify-between gap-3 py-4"
                  key={account.id}
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 font-semibold text-[#172235]">
                      {account.address}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${account.status === "CONNECTED" ? "bg-[#edf9f2] text-[#17844b]" : "bg-[#fdeceb] text-[#b23c17]"}`}
                      >
                        {account.status === "CONNECTED"
                          ? "Connected"
                          : "Reconnect needed"}
                      </span>
                    </p>
                    <p className="text-xs text-[#718096]">
                      {PROVIDER_LABEL[account.provider]} · Last sync{" "}
                      {when(account.lastSyncedAt)}
                      {account.initialSyncDoneAt ? "" : " · first import running"}
                    </p>
                    {account.lastSyncError ? (
                      <p className="mt-1 text-xs text-[#b23c17]">
                        {account.lastSyncError}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-2">
                    {account.status === "CONNECTED" ? (
                      <button
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#dbe4ed] px-3 py-1.5 text-xs font-semibold text-[#516f90] hover:border-[#005b5d] disabled:opacity-60"
                        disabled={busy === account.id}
                        onClick={() =>
                          void act(account.id, "/sync", "POST", "Sync started.")
                        }
                        type="button"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 ${busy === account.id ? "animate-spin" : ""}`}
                        />
                        Sync now
                      </button>
                    ) : (
                      <button
                        className="rounded-lg bg-[#005b5d] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#00494b]"
                        onClick={() => void connect(account.provider)}
                        type="button"
                      >
                        Reconnect
                      </button>
                    )}
                    <button
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#dbe4ed] px-3 py-1.5 text-xs font-semibold text-[#b23c17] hover:border-[#f0b9a8] disabled:opacity-60"
                      disabled={busy === account.id}
                      onClick={() => {
                        if (
                          window.confirm(
                            `Disconnect ${account.address}? The CRM will stop sending and syncing from it.`,
                          )
                        )
                          void act(account.id, "", "DELETE", "Mailbox disconnected.");
                      }}
                      type="button"
                    >
                      <Unplug className="h-3.5 w-3.5" />
                      Disconnect
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-6">
              <p className="text-sm text-[#516f90]">
                No mailbox is connected yet. You will be asked to sign in as{" "}
                <strong>{user?.email}</strong> — the address this CRM account
                was created with. Any other mailbox is refused.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {available.length ? (
                  available.map((provider) => (
                    <button
                      className="rounded-full bg-[#005b5d] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#00494b] disabled:opacity-60"
                      disabled={busy === provider || !data?.encryptionReady}
                      key={provider}
                      onClick={() => void connect(provider)}
                      type="button"
                    >
                      {busy === provider
                        ? "Opening…"
                        : `Connect ${provider === "GMAIL" ? "Gmail" : "Outlook"}`}
                    </button>
                  ))
                ) : (
                  <p className="rounded-lg border border-[#f3c9bb] bg-[#fff6f3] px-4 py-3 text-sm text-[#b23c17]">
                    No mail provider is configured on the server yet. An
                    administrator needs to set the Google or Microsoft client id
                    and secret before mailboxes can be connected.
                  </p>
                )}
              </div>
              {data && !data.encryptionReady ? (
                <p className="mt-3 rounded-lg border border-[#f3c9bb] bg-[#fff6f3] px-4 py-3 text-sm text-[#b23c17]">
                  MAIL_TOKEN_KEY is not set on the server, so mailbox tokens
                  cannot be stored safely. Connecting is disabled until it is.
                </p>
              ) : null}
            </div>
          )}
        </div>

        <p className="mt-4 flex items-start gap-2 text-xs text-[#8293a6]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
          The CRM never sees or stores your password. Access is granted through
          your provider and can be withdrawn here or from your Google or
          Microsoft account at any time.
        </p>
      </main>
    </AppShell>
  );
}
