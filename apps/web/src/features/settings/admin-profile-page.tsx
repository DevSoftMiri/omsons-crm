"use client";

import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/features/auth/auth-provider";
import { createHeaders, createIdempotencyKey } from "@/lib/idempotency";
import { useEffect, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export function AdminProfilePage() {
  const { user } = useAuth();
  const [profileVersion, setProfileVersion] = useState(0);
  const [signatureVersion, setSignatureVersion] = useState(0);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const isAdmin = user?.roles?.some(
    (role) => role.trim().toLowerCase() === "admin",
  );

  useEffect(() => {
    if (!user?.id) return;
    setProfileVersion(Date.now());
    setSignatureVersion(Date.now());
  }, [user?.id]);

  const upload = async (
    kind: "profile" | "signature",
    file: File | undefined,
  ) => {
    if (!file || !user?.id) return;
    setBusy(kind);
    setError("");
    setMessage("");
    try {
      const form = new FormData();
      form.append("file", file);
      const {
        "Content-Type": _contentType,
        ...uploadHeaders
      } = createHeaders(createIdempotencyKey());
      const response = await fetch(
        `${API_URL}/users/admin/${kind}-image`,
        {
          method: "POST",
          credentials: "include",
          headers: uploadHeaders,
          body: form,
        },
      );
      const payload = await response.json().catch(() => null) as
        | { message?: string | string[] }
        | null;
      if (!response.ok)
        throw new Error(
          Array.isArray(payload?.message)
            ? payload.message.join(", ")
            : payload?.message || "Unable to upload image",
        );
      if (kind === "profile") setProfileVersion(Date.now());
      else setSignatureVersion(Date.now());
      setMessage(
        kind === "profile"
          ? "Profile image updated."
          : "Signature image updated.",
      );
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Upload failed");
    } finally {
      setBusy("");
    }
  };

  if (!isAdmin)
    return (
      <AppShell>
        <div className="p-8 text-sm text-[#b42318]">Admin access required.</div>
      </AppShell>
    );

  const profileUrl = `${API_URL}/users/admin/${user?.id}/profile-image?v=${profileVersion}`;
  const signatureUrl = `${API_URL}/users/admin/${user?.id}/signature-image?v=${signatureVersion}`;

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl p-6">
        <h1 className="text-2xl font-bold text-[#213343]">Admin profile</h1>
        <p className="mt-1 text-sm text-[#516f90]">
          Upload your profile image and approval signature. The signature is
          automatically used by the approving admin on approved documents.
        </p>
        {error ? (
          <p className="mt-4 rounded-md bg-[#fff1f0] px-3 py-2 text-sm text-[#b42318]">
            {error}
          </p>
        ) : null}
        {message ? (
          <p className="mt-4 rounded-md bg-[#e7f7ed] px-3 py-2 text-sm text-[#027a48]">
            {message}
          </p>
        ) : null}
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <section className="rounded-xl border border-[#dbe4ed] bg-white p-5">
            <h2 className="font-bold text-[#213343]">Profile image</h2>
            <div className="mt-4 grid h-40 place-items-center overflow-hidden rounded-xl bg-[#f7f9fb]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="h-full w-full object-cover"
                src={profileUrl}
                alt="Admin profile"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            </div>
            <label className="mt-4 inline-flex cursor-pointer rounded-md bg-[#006b70] px-4 py-2 text-sm font-semibold text-white">
              {busy === "profile" ? "Uploading…" : "Upload profile image"}
              <input
                className="hidden"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={busy === "profile"}
                onChange={(event) =>
                  void upload("profile", event.target.files?.[0])
                }
              />
            </label>
          </section>
          <section className="rounded-xl border border-[#dbe4ed] bg-white p-5">
            <h2 className="font-bold text-[#213343]">Approval signature</h2>
            <div className="mt-4 grid h-40 place-items-center overflow-hidden rounded-xl bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="max-h-full max-w-full object-contain"
                src={signatureUrl}
                alt="Admin signature"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            </div>
            <label className="mt-4 inline-flex cursor-pointer rounded-md bg-[#006b70] px-4 py-2 text-sm font-semibold text-white">
              {busy === "signature" ? "Uploading…" : "Upload signature"}
              <input
                className="hidden"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={busy === "signature"}
                onChange={(event) =>
                  void upload("signature", event.target.files?.[0])
                }
              />
            </label>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
