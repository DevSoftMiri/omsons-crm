"use client";

/**
 * The printable page: the stored revision and nothing else.
 *
 * Because it reads a locked revision, re-printing an old one reproduces exactly
 * what the buyer received. Print -> Save as PDF gives the PDF.
 */
import { useEffect, useState } from "react";
import { useAuth } from "@/features/auth/auth-provider";
import { getRevision } from "./api";
import { DocumentTemplate } from "./document-template";
import type { DocType } from "./document-math";
import type { DocumentRevision, SalesDocument } from "./types";
const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export function DocumentPrintView({ id, revisionId }: { id: string; revisionId: string }) {
  const { user } = useAuth();
  const isAdmin = user?.roles?.some((role) => role.trim().toLowerCase() === "admin");
  const [data, setData] = useState<(DocumentRevision & { document: SalesDocument }) | null>(null);
  const [error, setError] = useState("");

  const approvalStatus = data?.document.approvalStatus ?? "DRAFT";
  const approved = approvalStatus === "APPROVED";
  // Only an approved revision may be printed. An admin may open a pending one,
  // because reading it is part of deciding on it; it is watermarked as a draft.
  const allowed = approved || (Boolean(isAdmin) && approvalStatus === "PENDING_APPROVAL");

  useEffect(() => {
    void getRevision(id, revisionId)
      .then(setData)
      .catch((loadError) =>
        setError(loadError instanceof Error ? loadError.message : "Unable to load the document"),
      );
  }, [id, revisionId]);

  useEffect(() => {
    if (!data || !approved) return;
    let cancelled = false;
    // The dialog must not open before every image has arrived: the letterhead
    // is a data URL and is there at once, but the approved signature comes
    // from the API over the network, and printing early drops it from the PDF.
    const timer = window.setTimeout(async () => {
      const images = Array.from(window.document.images);
      await Promise.all(
        images.map((image) =>
          image.complete
            ? Promise.resolve()
            : new Promise<void>((done) => {
                // A signature that fails to load must not hang the print
                // dialog for ever, so an error resolves too.
                image.addEventListener("load", () => done(), { once: true });
                image.addEventListener("error", () => done(), { once: true });
              }),
        ),
      );
      if (!cancelled) window.print();
    }, 300);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [data, approved]);

  if (error)
    return (
      <p style={{ fontFamily: "Arial, sans-serif", padding: 24, color: "#b42318" }}>{error}</p>
    );
  if (!data)
    return <p style={{ fontFamily: "Arial, sans-serif", padding: 24 }}>Preparing document…</p>;

  if (!allowed)
    return (
      <div style={{ fontFamily: "Arial, sans-serif", padding: 32, maxWidth: 560 }}>
        <h1 style={{ fontSize: 18, color: "#213343" }}>Not approved yet</h1>
        <p style={{ marginTop: 8, fontSize: 14, color: "#516f90", lineHeight: 1.6 }}>
          {data.document.docType === "QUOTATION" ? "This quotation" : "This proforma invoice"} can be
          printed or saved as a PDF once an admin has approved revision {data.revisionNo}.
          {approvalStatus === "PENDING_APPROVAL"
            ? " It is with the admin now."
            : approvalStatus === "REJECTED"
              ? " It was rejected — fix it and resubmit for approval."
              : " Submit it for approval from the document page."}
        </p>
      </div>
    );

  return (
    <>
      {approved ? null : (
        <div
          style={{
            background: "#fff4e6",
            color: "#b06000",
            fontFamily: "Arial, sans-serif",
            fontSize: 12,
            fontWeight: 700,
            padding: "8px 16px",
            textAlign: "center",
          }}
        >
          Review copy — pending approval. Not for sending.
        </div>
      )}
    <DocumentTemplate
      docType={data.document.docType as DocType}
      docNumber={data.document.docNumber}
      revision={data}
      approvalSignatureUrl={
        data.document.approvalStatus === "APPROVED"
          ? `${API_URL}/sales-documents/${data.document.id}/approval-signature`
          : undefined
      }
    />
    </>
  );
}
