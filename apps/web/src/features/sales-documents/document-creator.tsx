"use client";

/**
 * Raising a new quotation or proforma invoice against an account.
 *
 * Shared by the account's Documents tab and the global Quotations page, so a
 * document is created the same way whichever end a seller starts from. The
 * number is assigned by the server when the draft is created.
 */
import { useEffect, useState } from "react";
import {
  createDocument,
  getDefaults,
  listCatalogue,
  type CatalogueProduct,
} from "./api";
import { DocumentForm, emptyForm, formToBody, type FormState } from "./document-form";
import type { DocType } from "./document-math";
import type { SalesDocument } from "./types";

const TYPE_LABEL: Record<DocType, string> = {
  QUOTATION: "Export Quotation",
  PROFORMA: "Proforma Invoice",
};

export function DocumentCreator({
  companyId,
  companyName,
  docType,
  onCancel,
  onCreated,
}: {
  companyId: string;
  companyName?: string;
  docType: DocType;
  onCancel: () => void;
  onCreated: (created: SalesDocument) => void;
}) {
  const [form, setForm] = useState<FormState | null>(null);
  const [catalogue, setCatalogue] = useState<CatalogueProduct[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    void getDefaults(companyId)
      .then((defaults) => setForm(emptyForm(defaults)))
      .catch((prefillError) =>
        setError(prefillError instanceof Error ? prefillError.message : "Unable to start a document"),
      );
  }, [companyId]);

  useEffect(() => {
    void listCatalogue()
      .then((payload) => setCatalogue(Array.isArray(payload) ? payload : payload.data ?? []))
      .catch(() => setCatalogue([]));
  }, []);

  const create = async () => {
    if (!form) return;
    setSaving(true);
    setError("");
    try {
      onCreated(await createDocument(formToBody(form, docType, companyId)));
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Unable to create the document");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-4">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dbe4ed] bg-white p-4 shadow-sm">
        <div>
          <button className="text-xs font-semibold text-[#007a8a]" type="button" onClick={onCancel}>
            ← Back
          </button>
          <h2 className="text-xl font-bold text-[#213343]">New {TYPE_LABEL[docType]}</h2>
          <p className="text-sm text-[#516f90]">
            {companyName ? `For ${companyName}. ` : ""}The document number is assigned when you create it.
          </p>
        </div>
        <button
          className="rounded-md bg-[#006b70] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          type="button"
          disabled={saving || !form}
          onClick={create}
        >
          {saving ? "Creating…" : "Create draft"}
        </button>
      </header>

      {error ? (
        <p className="rounded-md bg-[#fff1f0] px-3 py-2 text-sm text-[#b42318]">{error}</p>
      ) : null}

      {form ? (
        <DocumentForm
          docType={docType}
          form={form}
          onChange={setForm}
          catalogue={catalogue}
          companyId={companyId}
        />
      ) : (
        <p className="p-8 text-center text-sm text-[#516f90]">Preparing the form…</p>
      )}
    </div>
  );
}
