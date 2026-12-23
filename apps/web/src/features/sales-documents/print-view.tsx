"use client";

/**
 * The printable page: the stored revision and nothing else.
 *
 * Because it reads a locked revision, re-printing an old one reproduces exactly
 * what the buyer received. Print -> Save as PDF gives the PDF.
 */
import { useEffect, useState } from "react";
import { getRevision } from "./api";
import { DocumentTemplate } from "./document-template";
import type { DocType } from "./document-math";
import type { DocumentRevision, SalesDocument } from "./types";

export function DocumentPrintView({ id, revisionId }: { id: string; revisionId: string }) {
  const [data, setData] = useState<(DocumentRevision & { document: SalesDocument }) | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    void getRevision(id, revisionId)
      .then(setData)
      .catch((loadError) =>
        setError(loadError instanceof Error ? loadError.message : "Unable to load the document"),
      );
  }, [id, revisionId]);

  useEffect(() => {
    if (!data) return;
    // Let the letterhead and layout settle before the print dialog opens.
    const timer = window.setTimeout(() => window.print(), 400);
    return () => window.clearTimeout(timer);
  }, [data]);

  if (error)
    return (
      <p style={{ fontFamily: "Arial, sans-serif", padding: 24, color: "#b42318" }}>{error}</p>
    );
  if (!data)
    return <p style={{ fontFamily: "Arial, sans-serif", padding: 24 }}>Preparing document…</p>;

  return (
    <DocumentTemplate
      docType={data.document.docType as DocType}
      docNumber={data.document.docNumber}
      revision={data}
    />
  );
}
