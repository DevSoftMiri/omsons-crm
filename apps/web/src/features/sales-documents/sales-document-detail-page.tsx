"use client";

/** One document, opened from the global list. */
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { CrmPageFrame } from "@/components/ui/crm-page-template";
import { getDocument } from "./api";
import { DocumentEditor } from "./document-editor";
import type { SalesDocument } from "./types";

export function SalesDocumentDetailPage({ id }: { id: string }) {
  const [document, setDocument] = useState<SalesDocument | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    void getDocument(id)
      .then(setDocument)
      .catch((loadError) =>
        setError(loadError instanceof Error ? loadError.message : "Unable to load the document"),
      );
  }, [id]);

  return (
    <AppShell>
      <CrmPageFrame>
        <div className="px-3 py-2">
          {error ? (
            <p className="rounded-md bg-[#fff1f0] px-3 py-2 text-sm text-[#b42318]">{error}</p>
          ) : document ? (
            <DocumentEditor document={document} onChange={setDocument} />
          ) : (
            <p className="p-10 text-center text-sm text-[#516f90]">Loading document…</p>
          )}
        </div>
      </CrmPageFrame>
    </AppShell>
  );
}
