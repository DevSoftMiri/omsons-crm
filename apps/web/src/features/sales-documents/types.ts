import type {
  BankField,
  DocStatus,
  DocType,
  DocumentsProvidedField,
  LineItem,
  Party,
} from "./document-math";

export type DocumentSend = {
  id: string;
  channel: "EMAIL" | "MANUAL";
  sentAt: string;
  toRecipients: string[];
  ccRecipients: string[];
  subject: string | null;
  method: string | null;
  note: string | null;
  emailId: string | null;
  sentBy: { id: string; name: string; email: string } | null;
};

export type DocumentRevision = {
  id: string;
  documentId: string;
  revisionNo: number;
  documentDate: string;
  validityDays: number | null;
  validUntil: string | null;
  preparedByName: string | null;
  preparedByEmail: string | null;
  preparedByPhone: string | null;
  customerCode: string | null;
  customerRfq: string | null;
  againstQuoteNo: string | null;
  customerPo: string | null;
  customerPoDate: string | null;
  buyer: Party;
  consignee: Party;
  notifyParty: Party;
  incoterm: string | null;
  namedPlace: string | null;
  currency: string;
  modeOfShipment: string | null;
  portOfLoading: string | null;
  portOfDischarge: string | null;
  finalDestination: string | null;
  countryOfOrigin: string | null;
  leadTimeWeeks: number | null;
  paymentTerms: string | null;
  partialTranshipment: string | null;
  lineItems: LineItem[];
  productValue: string | number;
  additionalDiscountPct: string | number;
  additionalDiscountAmount: string | number;
  packingCharges: string | number;
  documentationCharges: string | number;
  inlandFreight: string | number;
  oceanAirFreight: string | number;
  insurance: string | number;
  grandTotal: string | number;
  amountInWords: string | null;
  documentsProvided: Record<DocumentsProvidedField, string>;
  bankDetails: Record<BankField, string>;
  lcTerms: string | null;
  declarationNotes: string[];
  signatoryName: string | null;
  signatoryDesignation: string | null;
  notes: string | null;
  isLocked: boolean;
  lockedAt: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy: { id: string; name: string; email: string } | null;
  sends: DocumentSend[];
};

export type SalesDocument = {
  id: string;
  docType: DocType;
  docNumber: string;
  status: DocStatus;
  approvalStatus: "DRAFT" | "PENDING_APPROVAL" | "APPROVED" | "REJECTED";
  approvalSubmittedAt: string | null;
  approvalUpdatedAt: string | null;
  approvalComment: string | null;
  approver?: { id: string; name: string; email?: string } | null;
  companyId: string;
  dealId: string | null;
  contactId: string | null;
  createdAt: string;
  updatedAt: string;
  company: { id: string; name: string; accountNumber?: number } | null;
  deal: { id: string; name: string } | null;
  contact: { id: string; firstName: string; lastName: string | null; email: string | null; phone: string | null } | null;
  owner: { id: string; name: string } | null;
  createdBy?: { id: string; name: string; email?: string } | null;
  currentRevision: DocumentRevision | null;
  revisions?: DocumentRevision[];
};

/** What GET /sales-documents/defaults returns. */
export type DocumentDefaults = {
  buyer: Party;
  consignee: Party;
  notifyParty: Party;
  contactId: string | null;
  preparedByName: string | null;
  preparedByEmail: string | null;
  preparedByPhone: string | null;
  signatoryName: string | null;
  signatoryDesignation: string | null;
  bankDetails: Record<BankField, string>;
  lcTerms: string;
  declarationNotes: string[];
  countryOfOrigin: string;
  currency: string;
  validityDays: number;
};
