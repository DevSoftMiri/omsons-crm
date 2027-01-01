import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CompanyActivityService } from "../company-activity/company-activity.service";
import { MailSendService } from "../mail/mail-send.service";
import { AccessUser, canAccessOwner, canViewCompany, visibleOwnerIds } from "../common/access-scope";
import { AttachmentStorageService } from "../attachments/attachment-storage.service";
import { randomUUID } from "node:crypto";
import { extname } from "node:path";
import type { OutgoingAttachment } from "../mail/mail.types";
import {
  amountInWords,
  BANK_FIELDS,
  computeTotals,
  CURRENCIES,
  DOC_TYPES,
  DOCUMENTS_PROVIDED_FIELDS,
  FREIGHT_INCOTERMS,
  INCOTERMS,
  INSURANCE_INCOTERMS,
  MODES_OF_SHIPMENT,
  PARTIAL_TRANSHIPMENT,
  PARTY_FIELDS,
  PAYMENT_TERMS,
  PORTS_OF_LOADING,
  type DocType,
  type Party,
} from "./document-math";

/** Boilerplate carried on every document, straight from the printed template. */
const DEFAULT_LC_TERMS =
  "Irrevocable LC at sight in favour of Omsons Glassware Pvt. Ltd., advised through the bank above. " +
  "Latest shipment date [DD-MMM-YYYY]; documents to be presented within 21 days of shipment; " +
  "partial shipment and transhipment as stated; all charges outside India to applicant's account. " +
  "Draft LC to be shared with OMSONS for approval before issue.";

const DEFAULT_DECLARATION_NOTES = [
  "We declare that this Document shows the actual price of the goods described and that all particulars are true and correct.",
  "This is not a tax invoice; a Commercial Invoice and Packing List will be issued at shipment.",
  "Production starts on receipt of the advance or an operative LC.",
  "Subject to OMSONS Export Terms and Conditions of Sale.",
  "Terms in the buyer's purchase order that differ from or add to them are rejected unless accepted by OMSONS in writing.",
];

const NUMBERING_SETTING_KEY = "sales_documents.numbering";
const DEFAULTS_SETTING_KEY = "sales_documents.defaults";

const DOC_LABEL: Record<DocType, string> = {
  QUOTATION: "Export Quotation",
  PROFORMA: "Proforma Invoice",
};

const revisionInclude = {
  createdBy: { select: { id: true, name: true, email: true } },
  sends: {
    orderBy: { sentAt: "desc" as const },
    include: { sentBy: { select: { id: true, name: true, email: true } } },
  },
};

const documentInclude = {
  company: { select: { id: true, name: true, accountNumber: true } },
  deal: { select: { id: true, name: true } },
  contact: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
  owner: { select: { id: true, name: true, email: true } },
  createdBy: { select: { id: true, name: true, email: true } },
  approver: { select: { id: true, name: true, email: true } },
  currentRevision: { include: revisionInclude },
  revisions: { orderBy: { revisionNo: "desc" as const }, include: revisionInclude },
};

/**
 * Prisma closes an interactive transaction after 5s by default, which a hosted
 * database on the far side of a network hop can exceed on a write as small as
 * creating a document and its first revision. These writes are a handful of
 * statements, so a longer budget costs nothing and stops a slow round trip from
 * failing a save outright; maxWait covers waiting for a free pooled connection.
 */
const TX_OPTIONS = { maxWait: 15_000, timeout: 30_000 };

type RevisionWrite = Prisma.SalesDocumentRevisionUncheckedCreateInput;

const text = (value: unknown): string | null => {
  if (value === null || value === undefined) return null;
  const trimmed = String(value).trim();
  return trimmed || null;
};

const intOrNull = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number.parseInt(String(value), 10);
  return Number.isFinite(parsed) ? parsed : null;
};

const dateOrNull = (value: unknown): Date | null => {
  if (!value) return null;
  const parsed = new Date(String(value));
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const pickFrom = <T extends string>(value: unknown, allowed: readonly T[], field: string): T | null => {
  const candidate = text(value);
  if (!candidate) return null;
  const match = allowed.find((option) => option.toLowerCase() === candidate.toLowerCase());
  if (!match) throw new BadRequestException(`${field} must be one of: ${allowed.join(", ")}`);
  return match;
};

const party = (value: unknown): Party => {
  const raw = (value ?? {}) as Record<string, unknown>;
  return PARTY_FIELDS.reduce((acc, field) => {
    acc[field] = text(raw[field]) ?? "";
    return acc;
  }, {} as Party);
};

const flags = (value: unknown) => {
  const raw = (value ?? {}) as Record<string, unknown>;
  return DOCUMENTS_PROVIDED_FIELDS.reduce<Record<string, string>>((acc, field) => {
    acc[field] = text(raw[field]) ?? "";
    return acc;
  }, {});
};

const bank = (value: unknown) => {
  const raw = (value ?? {}) as Record<string, unknown>;
  return BANK_FIELDS.reduce<Record<string, string>>((acc, field) => {
    acc[field] = text(raw[field]) ?? "";
    return acc;
  }, {});
};

const notesList = (value: unknown): string[] => {
  if (!Array.isArray(value)) return DEFAULT_DECLARATION_NOTES;
  const cleaned = value.map((item) => text(item)).filter((item): item is string => Boolean(item));
  return cleaned.length ? cleaned : DEFAULT_DECLARATION_NOTES;
};

const decimal = (value: number) => new Prisma.Decimal(value.toFixed(3));

@Injectable()
export class SalesDocumentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly companyActivity: CompanyActivityService,
    private readonly mail: MailSendService,
    private readonly storage: AttachmentStorageService,
  ) {}

  // -------------------------------------------------------------------------
  // Access
  // -------------------------------------------------------------------------

  /** Accounts a document may be attached to follow the same rule as notes and emails. */
  private async company(companyId: string, user: AccessUser) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      select: { id: true, name: true, ownerId: true, createdById: true },
    });
    if (!company) throw new NotFoundException("Account not found");
    if (!canViewCompany(user, company))
      throw new NotFoundException("Account not found");
    return company;
  }

  /**
   * A document is reachable either through its account, or because the seller
   * who owns or raised it reports to the caller — a manager sees their team's
   * paperwork even on accounts that are not theirs.
   */
  private async document(id: string, user: AccessUser) {
    const document = await this.prisma.salesDocument.findUnique({
      where: { id },
      include: documentInclude,
    });
    if (!document) throw new NotFoundException("Document not found");
    const owners = visibleOwnerIds(user);
    const mine =
      (document.ownerId && owners.includes(document.ownerId)) ||
      (document.createdById && owners.includes(document.createdById));
    if (!mine) await this.company(document.companyId, user);
    return document;
  }

  private requireAdmin(user: AccessUser) {
    if (!user.roles?.some((role) => role.trim().toLowerCase() === "admin"))
      throw new BadRequestException("Admin access required");
  }

  async submitApproval(id: string, user: AccessUser) {
    const document = await this.document(id, user);
    if (!["DRAFT", "REJECTED"].includes(document.approvalStatus))
      throw new BadRequestException("This document cannot be submitted for approval");
    // A resubmit starts a fresh cycle, so the snapshot copied on the previous
    // approval is no longer referenced by anything and would otherwise be orphaned.
    await this.storage.remove(document.approvalSignatureKey);
    return this.prisma.$transaction(async (tx) => {
      if (document.currentRevisionId)
        await tx.salesDocumentRevision.update({
          where: { id: document.currentRevisionId },
          data: { isLocked: true, lockedAt: null },
        });
      return tx.salesDocument.update({
        where: { id: document.id },
        data: {
          approvalStatus: "PENDING_APPROVAL",
          approvalSubmittedAt: new Date(),
          approvalUpdatedAt: new Date(),
          approverId: null,
          approvalComment: null,
          approvalSignatureKey: null,
          approvalSignatureMime: null,
        },
        include: documentInclude,
      });
    }, TX_OPTIONS);
  }

  async approve(id: string, user: AccessUser) {
    this.requireAdmin(user);
    const document = await this.document(id, user);
    if (document.approvalStatus !== "PENDING_APPROVAL")
      throw new BadRequestException("Only a pending document can be approved");
    const approver = await this.prisma.user.findUnique({
      where: { id: user.sub },
      select: { signatureImageKey: true, signatureImageMime: true },
    });
    if (!approver?.signatureImageKey)
      throw new BadRequestException("Upload your signature in Admin settings before approving");
    const snapshotKey = `approval/${document.id}/${randomUUID()}${extname(approver.signatureImageKey)}`;
    await this.storage.copy(approver.signatureImageKey, snapshotKey);
    return this.prisma.salesDocument.update({
      where: { id: document.id },
      data: {
        approvalStatus: "APPROVED",
        approvalUpdatedAt: new Date(),
        approverId: user.sub,
        approvalComment: null,
        approvalSignatureKey: snapshotKey,
        approvalSignatureMime: approver.signatureImageMime ?? "application/octet-stream",
      },
      include: documentInclude,
    });
  }

  /**
   * Turns a document down, or withdraws an approval already given — an admin who
   * spots a mistake after signing must be able to pull it back, which also takes
   * the signature off the printed page and shuts Send and Print again.
   */
  async reject(id: string, body: Record<string, unknown>, user: AccessUser) {
    this.requireAdmin(user);
    const document = await this.document(id, user);
    if (!["PENDING_APPROVAL", "APPROVED"].includes(document.approvalStatus))
      throw new BadRequestException(
        "Only a document that is pending or already approved can be rejected",
      );
    const comment = text(body.comment);
    if (!comment)
      throw new BadRequestException("A rejection comment is required");
    await this.storage.remove(document.approvalSignatureKey);
    return this.prisma.$transaction(async (tx) => {
      if (document.currentRevisionId)
        await tx.salesDocumentRevision.update({
          where: { id: document.currentRevisionId },
          data: { isLocked: false, lockedAt: null },
        });
      return tx.salesDocument.update({
        where: { id: document.id },
        data: {
          approvalStatus: "REJECTED",
          approvalUpdatedAt: new Date(),
          approverId: user.sub,
          approvalComment: comment,
          approvalSignatureKey: null,
          approvalSignatureMime: null,
        },
        include: documentInclude,
      });
    }, TX_OPTIONS);
  }

  async approvedSignature(id: string) {
    const document = await this.prisma.salesDocument.findUnique({
      where: { id },
      select: {
        approvalStatus: true,
        approvalSignatureKey: true,
        approvalSignatureMime: true,
      },
    });
    if (
      !document ||
      document.approvalStatus !== "APPROVED" ||
      !document.approvalSignatureKey
    )
      throw new NotFoundException("Approved signature not found");
    return {
      mime: document.approvalSignatureMime ?? "application/octet-stream",
      stream: await this.storage.openRead(document.approvalSignatureKey),
    };
  }

  // -------------------------------------------------------------------------
  // Numbering
  // -------------------------------------------------------------------------

  /** Indian financial year label for a date, e.g. 2026-05-04 -> "2026-27". */
  private financialYear(date: Date) {
    const year = date.getFullYear();
    const start = date.getMonth() >= 3 ? year : year - 1;
    return `${start}-${String((start + 1) % 100).padStart(2, "0")}`;
  }

  /**
   * Next document number for the type and financial year, e.g. OMS/EQ/2026-27/0007.
   * The prefix and padding can be overridden through the Setting table; the
   * unique index on (docType, docNumber) is the backstop if two sellers race.
   */
  private async nextNumber(tx: Prisma.TransactionClient, docType: DocType, on: Date) {
    const setting = await tx.setting.findUnique({ where: { key: NUMBERING_SETTING_KEY } });
    const config = (setting?.value ?? {}) as Record<string, unknown>;
    const prefix = text(config.prefix) ?? "OMS";
    const code =
      docType === "QUOTATION" ? text(config.quotationCode) ?? "EQ" : text(config.proformaCode) ?? "PI";
    const pad = intOrNull(config.pad) ?? 4;
    const stem = `${prefix}/${code}/${this.financialYear(on)}/`;
    const last = await tx.salesDocument.findFirst({
      where: { docType, docNumber: { startsWith: stem } },
      orderBy: { docNumber: "desc" },
      select: { docNumber: true },
    });
    const lastSeq = last ? Number.parseInt(last.docNumber.slice(stem.length), 10) : 0;
    const next = (Number.isFinite(lastSeq) ? lastSeq : 0) + 1;
    return `${stem}${String(next).padStart(pad, "0")}`;
  }

  // -------------------------------------------------------------------------
  // Field mapping
  // -------------------------------------------------------------------------

  /**
   * Turns a request body into the stored columns of a revision, recomputing
   * every money field. Charges the Incoterm does not allow are rejected rather
   * than silently dropped, because the printed total rows name them.
   */
  private revisionFields(body: Record<string, unknown>, docType: DocType) {
    const currency = pickFrom(body.currency, CURRENCIES, "Currency") ?? "USD";
    const incoterm = pickFrom(body.incoterm, INCOTERMS, "Incoterm");
    const totals = computeTotals(body.lineItems, {
      additionalDiscountPct: Number(body.additionalDiscountPct ?? 0),
      additionalDiscountAmount: Number(body.additionalDiscountAmount ?? 0),
      packingCharges: Number(body.packingCharges ?? 0),
      documentationCharges: Number(body.documentationCharges ?? 0),
      inlandFreight: Number(body.inlandFreight ?? 0),
      oceanAirFreight: Number(body.oceanAirFreight ?? 0),
      insurance: Number(body.insurance ?? 0),
    });

    if (totals.oceanAirFreight > 0 && !(FREIGHT_INCOTERMS as readonly string[]).includes(incoterm ?? ""))
      throw new BadRequestException(
        `Ocean / air freight may only be charged on ${FREIGHT_INCOTERMS.join(", ")}`,
      );
    if (totals.insurance > 0 && !(INSURANCE_INCOTERMS as readonly string[]).includes(incoterm ?? ""))
      throw new BadRequestException(`Insurance may only be charged on ${INSURANCE_INCOTERMS.join(", ")}`);

    const documentDate = dateOrNull(body.documentDate) ?? new Date();
    const validityDays = intOrNull(body.validityDays);
    const validUntil =
      dateOrNull(body.validUntil) ??
      (validityDays ? new Date(documentDate.getTime() + validityDays * 24 * 60 * 60 * 1000) : null);

    return {
      documentDate,
      validityDays,
      validUntil,
      preparedByName: text(body.preparedByName),
      preparedByEmail: text(body.preparedByEmail),
      preparedByPhone: text(body.preparedByPhone),
      customerCode: text(body.customerCode),
      customerRfq: docType === "QUOTATION" ? text(body.customerRfq) : null,
      againstQuoteNo: docType === "PROFORMA" ? text(body.againstQuoteNo) : null,
      customerPo: docType === "PROFORMA" ? text(body.customerPo) : null,
      customerPoDate: docType === "PROFORMA" ? dateOrNull(body.customerPoDate) : null,
      buyer: party(body.buyer) as unknown as Prisma.InputJsonValue,
      consignee: party(body.consignee) as unknown as Prisma.InputJsonValue,
      notifyParty: party(body.notifyParty) as unknown as Prisma.InputJsonValue,
      incoterm,
      namedPlace: text(body.namedPlace),
      currency,
      modeOfShipment: pickFrom(body.modeOfShipment, MODES_OF_SHIPMENT, "Mode of shipment"),
      portOfLoading: pickFrom(body.portOfLoading, PORTS_OF_LOADING, "Port of loading"),
      portOfDischarge: text(body.portOfDischarge),
      finalDestination: text(body.finalDestination),
      countryOfOrigin: text(body.countryOfOrigin) ?? "India",
      leadTimeWeeks: intOrNull(body.leadTimeWeeks),
      paymentTerms: pickFrom(body.paymentTerms, PAYMENT_TERMS, "Payment terms"),
      partialTranshipment: pickFrom(body.partialTranshipment, PARTIAL_TRANSHIPMENT, "Partial / transhipment"),
      lineItems: totals.lineItems as unknown as Prisma.InputJsonValue,
      productValue: decimal(totals.productValue),
      additionalDiscountPct: decimal(totals.additionalDiscountPct),
      additionalDiscountAmount: decimal(totals.additionalDiscountAmount),
      packingCharges: decimal(totals.packingCharges),
      documentationCharges: decimal(totals.documentationCharges),
      inlandFreight: decimal(totals.inlandFreight),
      oceanAirFreight: decimal(totals.oceanAirFreight),
      insurance: decimal(totals.insurance),
      grandTotal: decimal(totals.grandTotal),
      amountInWords: amountInWords(totals.grandTotal, currency),
      documentsProvided: flags(body.documentsProvided) as unknown as Prisma.InputJsonValue,
      bankDetails: bank(body.bankDetails) as unknown as Prisma.InputJsonValue,
      lcTerms: text(body.lcTerms) ?? DEFAULT_LC_TERMS,
      declarationNotes: notesList(body.declarationNotes) as unknown as Prisma.InputJsonValue,
      signatoryName: text(body.signatoryName),
      signatoryDesignation: text(body.signatoryDesignation),
      notes: text(body.notes),
    };
  }

  /** A revision may only go out once it says who is buying, what, and for how long. */
  private assertSendable(
    revision: { buyer: Prisma.JsonValue; lineItems: Prisma.JsonValue; validityDays: number | null },
    docType: string,
    approvalStatus: string,
  ) {
    if (approvalStatus !== "APPROVED")
      throw new BadRequestException("This document must be approved by an admin before sending");
    const buyer = (revision.buyer ?? {}) as Record<string, unknown>;
    if (!text(buyer.companyName))
      throw new BadRequestException("The buyer's company name is required before sending");
    if (!text(buyer.country))
      throw new BadRequestException("The buyer's country is required before sending");
    const lines = Array.isArray(revision.lineItems) ? revision.lineItems : [];
    if (!lines.length)
      throw new BadRequestException("At least one product line is required before sending");
    if (docType === "QUOTATION" && !revision.validityDays)
      throw new BadRequestException("A validity in days is required before sending a quotation");
  }

  // -------------------------------------------------------------------------
  // Reads
  // -------------------------------------------------------------------------

  async list(query: Record<string, string>, user: AccessUser) {
    const owners = visibleOwnerIds(user);
    const search = query.q?.trim();
    const take = Math.min(Math.max(intOrNull(query.limit) ?? 50, 1), 200);
    const docType = query.docType ? pickFrom(query.docType, DOC_TYPES, "Document type") : null;

    if (query.companyId) await this.company(query.companyId, user);

    const where: Prisma.SalesDocumentWhereInput = {
      AND: [
        query.companyId
          ? { companyId: query.companyId }
          : {
              OR: [
                { company: { OR: [{ ownerId: { in: owners } }, { createdById: { in: owners } }] } },
                { ownerId: { in: owners } },
                { createdById: { in: owners } },
              ],
            },
        ...(query.dealId ? [{ dealId: query.dealId }] : []),
        ...(docType ? [{ docType }] : []),
        ...(query.status ? [{ status: query.status }] : []),
        ...(query.approvalStatus ? [{ approvalStatus: query.approvalStatus }] : []),
        ...(search
          ? [
              {
                OR: [
                  { docNumber: { contains: search, mode: "insensitive" as const } },
                  { company: { name: { contains: search, mode: "insensitive" as const } } },
                ],
              },
            ]
          : []),
      ],
    };

    const rows = await this.prisma.salesDocument.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      take: take + 1,
      ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
      include: {
        company: { select: { id: true, name: true } },
        deal: { select: { id: true, name: true } },
        owner: { select: { id: true, name: true } },
        createdBy: { select: { id: true, name: true, email: true } },
        currentRevision: { include: revisionInclude },
      },
    });

    const data = rows.slice(0, take);
    return { data, nextCursor: rows.length > take ? data[data.length - 1]?.id ?? null : null };
  }

  find(id: string, user: AccessUser) {
    return this.document(id, user);
  }

  async revision(id: string, revisionId: string, user: AccessUser) {
    const document = await this.document(id, user);
    const revision = document.revisions.find((item) => item.id === revisionId);
    if (!revision) throw new NotFoundException("Revision not found");
    const { revisions: _revisions, ...header } = document;
    return { ...revision, document: header };
  }

  /**
   * Prefill for a new document: the account's billing and shipping addresses as
   * buyer and consignee, the signed-in user as preparer, and the saved bank and
   * signatory defaults.
   */
  async defaults(query: Record<string, string>, user: AccessUser) {
    const setting = await this.prisma.setting.findUnique({ where: { key: DEFAULTS_SETTING_KEY } });
    const saved = (setting?.value ?? {}) as Record<string, unknown>;
    const me = await this.prisma.user.findUnique({
      where: { id: user.sub },
      select: { name: true, email: true, phone: true, designation: true },
    });

    let buyer = party({});
    let consignee = party({});
    let contactId: string | null = null;

    if (query.companyId) {
      const company = await this.company(query.companyId, user);
      const full = await this.prisma.company.findUnique({
        where: { id: company.id },
        select: {
          name: true,
          phone: true,
          country: true,
          billingStreet: true,
          billingCity: true,
          billingState: true,
          billingPostalCode: true,
          billingCountry: true,
          shippingStreet: true,
          shippingCity: true,
          shippingState: true,
          shippingPostalCode: true,
          shippingCountry: true,
          shippingSameAsBilling: true,
          contacts: {
            orderBy: { createdAt: "asc" },
            take: 1,
            select: { id: true, firstName: true, lastName: true, email: true, phone: true },
          },
        },
      });
      if (full) {
        const contact = full.contacts[0] ?? null;
        contactId = contact?.id ?? null;
        const join = (...parts: Array<string | null>) =>
          parts.map((part) => text(part)).filter(Boolean).join(", ");
        buyer = {
          companyName: full.name,
          contactPerson: contact ? `${contact.firstName} ${contact.lastName ?? ""}`.trim() : "",
          address: join(full.billingStreet, full.billingCity, full.billingState, full.billingPostalCode),
          country: text(full.billingCountry) ?? text(full.country) ?? "",
          email: contact?.email ?? "",
          phone: contact?.phone ?? full.phone ?? "",
        };
        consignee = full.shippingSameAsBilling
          ? { ...buyer }
          : {
              ...buyer,
              address: join(
                full.shippingStreet,
                full.shippingCity,
                full.shippingState,
                full.shippingPostalCode,
              ),
              country: text(full.shippingCountry) ?? buyer.country,
            };
      }
    }

    return {
      buyer,
      consignee,
      notifyParty: party({}),
      contactId,
      preparedByName: me?.name ?? null,
      preparedByEmail: me?.email ?? null,
      preparedByPhone: me?.phone ?? null,
      signatoryName: text(saved.signatoryName) ?? me?.name ?? null,
      signatoryDesignation: text(saved.signatoryDesignation) ?? me?.designation ?? null,
      bankDetails: bank(saved.bankDetails),
      lcTerms: text(saved.lcTerms) ?? DEFAULT_LC_TERMS,
      declarationNotes: notesList(saved.declarationNotes),
      countryOfOrigin: text(saved.countryOfOrigin) ?? "India",
      currency: pickFrom(saved.currency, CURRENCIES, "Currency") ?? "USD",
      validityDays: intOrNull(saved.validityDays) ?? 30,
      options: {
        docTypes: DOC_TYPES,
        incoterms: INCOTERMS,
        freightIncoterms: FREIGHT_INCOTERMS,
        insuranceIncoterms: INSURANCE_INCOTERMS,
        modesOfShipment: MODES_OF_SHIPMENT,
        portsOfLoading: PORTS_OF_LOADING,
        paymentTerms: PAYMENT_TERMS,
        partialTranshipment: PARTIAL_TRANSHIPMENT,
        currencies: CURRENCIES,
      },
    };
  }

  // -------------------------------------------------------------------------
  // Writes
  // -------------------------------------------------------------------------

  async create(body: Record<string, unknown>, user: AccessUser) {
    const companyId = text(body.companyId);
    if (!companyId) throw new BadRequestException("An account is required");
    await this.company(companyId, user);
    const docType = pickFrom(body.docType, DOC_TYPES, "Document type") ?? "QUOTATION";
    const dealId = text(body.dealId);
    const contactId = text(body.contactId);

    if (dealId) {
      const deal = await this.prisma.deal.findFirst({
        where: { id: dealId, companyId },
        select: { id: true },
      });
      if (!deal) throw new BadRequestException("That deal does not belong to this account");
    }
    if (contactId) {
      const contact = await this.prisma.contact.findFirst({
        where: { id: contactId, companyId },
        select: { id: true },
      });
      if (!contact) throw new BadRequestException("That contact does not belong to this account");
    }

    const fields = this.revisionFields(body, docType);
    if (docType === "PROFORMA" && fields.againstQuoteNo)
      await this.assertQuoteExists(fields.againstQuoteNo);

    const documentId = await this.prisma.$transaction(async (tx) => {
      const docNumber = await this.nextNumber(tx, docType, fields.documentDate);
      const created = await tx.salesDocument.create({
        data: {
          docType,
          docNumber,
          companyId,
          dealId: dealId ?? null,
          contactId: contactId ?? null,
          status: "DRAFT",
          ownerId: user.sub,
          createdById: user.sub,
        },
      });
      const revision = await tx.salesDocumentRevision.create({
        data: { ...fields, documentId: created.id, revisionNo: 0, createdById: user.sub },
      });
      await tx.salesDocument.update({
        where: { id: created.id },
        data: { currentRevisionId: revision.id },
      });
      return created.id;
    }, TX_OPTIONS);

    const document = await this.document(documentId, user);
    await this.recordActivity(document, user, "created", "Draft created", `created:0`);
    return document;
  }

  async updateRevision(
    id: string,
    revisionId: string,
    body: Record<string, unknown>,
    user: AccessUser,
  ) {
    const document = await this.document(id, user);
    const revision = document.revisions.find((item) => item.id === revisionId);
    if (!revision) throw new NotFoundException("Revision not found");
    if (revision.isLocked)
      throw new ConflictException(
        `Revision ${revision.revisionNo} has been sent and can no longer be edited. Create a new revision instead.`,
      );
    // Approval is given to the words on the page, so the page cannot change
    // underneath it. Older rows approved before this rule are covered too,
    // because the check is on the document, not on the revision's lock.
    if (["PENDING_APPROVAL", "APPROVED"].includes(document.approvalStatus))
      throw new ConflictException(
        document.approvalStatus === "APPROVED"
          ? `Revision ${revision.revisionNo} is approved and can no longer be edited. Create a new revision instead.`
          : `Revision ${revision.revisionNo} is with the admin for approval and cannot be edited.`,
      );

    const fields = this.revisionFields(body, document.docType as DocType);
    if (document.docType === "PROFORMA" && fields.againstQuoteNo)
      await this.assertQuoteExists(fields.againstQuoteNo);

    // The buyer's contact is a property of the document, not of one revision, so
    // picking a different one in the editor re-points the whole document.
    const contactId = body.contactId === undefined ? undefined : text(body.contactId);
    if (contactId) {
      const contact = await this.prisma.contact.findFirst({
        where: { id: contactId, companyId: document.companyId },
        select: { id: true },
      });
      if (!contact) throw new BadRequestException("That contact does not belong to this account");
    }

    await this.prisma.salesDocumentRevision.update({ where: { id: revisionId }, data: fields });
    // Editing a revision is an edit of the document, so its timestamp moves too
    // — otherwise "last edited" and the list's ordering would both go stale.
    await this.prisma.salesDocument.update({
      where: { id: document.id },
      data: {
        updatedAt: new Date(),
        ...(contactId !== undefined && contactId !== document.contactId
          ? { contactId: contactId ?? null }
          : {}),
      },
    });
    return this.document(id, user);
  }

  /**
   * Clones the current revision into the next revision number and locks the one
   * it came from, so what was already sent stays exactly as the buyer saw it.
   */
  async createRevision(id: string, user: AccessUser) {
    const document = await this.document(id, user);
    const source = document.revisions[0];
    if (!source) throw new NotFoundException("Revision not found");
    if (document.approvalStatus === "PENDING_APPROVAL")
      throw new BadRequestException(
        "This document is waiting for admin approval. Wait for the decision before revising it.",
      );

    // Approval is granted to one revision, never to the document for good: the
    // snapshot signed for the old revision must not travel onto the new one.
    await this.storage.remove(document.approvalSignatureKey);

    await this.prisma.$transaction(async (tx) => {
      const {
        id: _id,
        documentId: _documentId,
        revisionNo: _revisionNo,
        isLocked: _isLocked,
        lockedAt: _lockedAt,
        createdAt: _createdAt,
        updatedAt: _updatedAt,
        createdById: _createdById,
        createdBy: _createdBy,
        sends: _sends,
        ...carried
      } = source;

      await tx.salesDocumentRevision.update({
        where: { id: source.id },
        data: { isLocked: true, lockedAt: source.lockedAt ?? new Date() },
      });
      const revision = await tx.salesDocumentRevision.create({
        data: {
          ...(carried as unknown as Omit<RevisionWrite, "documentId">),
          documentId: document.id,
          revisionNo: source.revisionNo + 1,
          isLocked: false,
          lockedAt: null,
          createdById: user.sub,
        },
      });
      await tx.salesDocument.update({
        where: { id: document.id },
        data: {
          currentRevisionId: revision.id,
          status: "REVISED",
          // Every revision is approved on its own merits.
          approvalStatus: "DRAFT",
          approvalSubmittedAt: null,
          approvalUpdatedAt: new Date(),
          approverId: null,
          approvalComment: null,
          approvalSignatureKey: null,
          approvalSignatureMime: null,
        },
      });
    }, TX_OPTIONS);

    const updated = await this.document(id, user);
    const revisionNo = updated.currentRevision?.revisionNo ?? 0;
    await this.recordActivity(
      updated,
      user,
      "revised",
      `Revision ${revisionNo} opened for editing and needs approval again`,
      `revised:${revisionNo}`,
    );
    return updated;
  }

  /** Sends a revision through the caller's connected mailbox and logs the send. */
  async send(
    id: string,
    revisionId: string,
    payload: {
      to: string[];
      cc?: string[];
      bcc?: string[];
      subject?: string;
      html?: string;
      text?: string;
      attachments?: OutgoingAttachment[];
    },
    user: AccessUser,
  ) {
    const document = await this.document(id, user);
    const revision = document.revisions.find((item) => item.id === revisionId);
    if (!revision) throw new NotFoundException("Revision not found");
    this.assertSendable(revision, document.docType, document.approvalStatus);

    const subject =
      payload.subject?.trim() ||
      `${DOC_LABEL[document.docType as DocType]} ${document.docNumber}` +
        (revision.revisionNo ? ` (Rev ${revision.revisionNo})` : "");

    const email = await this.mail.send(
      {
        companyId: document.companyId,
        contactId: document.contactId,
        to: payload.to,
        cc: payload.cc ?? [],
        bcc: payload.bcc ?? [],
        subject,
        html: payload.html,
        text: payload.text,
        attachments: payload.attachments,
      },
      user,
    );

    const emailId = (email as { id?: string } | null)?.id ?? null;
    const send = await this.prisma.$transaction(async (tx) => {
      const created = await tx.salesDocumentSend.create({
        data: {
          revisionId,
          channel: "EMAIL",
          sentById: user.sub,
          toRecipients: payload.to,
          ccRecipients: payload.cc ?? [],
          subject,
          emailId,
        },
      });
      await tx.salesDocumentRevision.update({
        where: { id: revisionId },
        data: { isLocked: true, lockedAt: revision.lockedAt ?? new Date() },
      });
      await tx.salesDocument.update({ where: { id: document.id }, data: { status: "SENT" } });
      return created;
    }, TX_OPTIONS);

    const fresh = await this.document(id, user);
    await this.recordActivity(
      fresh,
      user,
      "sent",
      `Rev ${revision.revisionNo} emailed to ${payload.to.join(", ")}`,
      `sent:${send.id}`,
      { revisionNo: revision.revisionNo, recipients: payload.to.join(", "), channel: "Email" },
    );
    return fresh;
  }

  /** Records a send made outside the CRM — courier, WhatsApp, a personal mailbox. */
  async logSend(id: string, revisionId: string, body: Record<string, unknown>, user: AccessUser) {
    const document = await this.document(id, user);
    const revision = document.revisions.find((item) => item.id === revisionId);
    if (!revision) throw new NotFoundException("Revision not found");
    this.assertSendable(revision, document.docType, document.approvalStatus);

    const recipients = String(body.to ?? "")
      .split(/[,;]/)
      .map((item) => item.trim())
      .filter(Boolean);
    const method = text(body.method);
    if (!method) throw new BadRequestException("How the document was sent is required");
    const sentAt = dateOrNull(body.sentAt) ?? new Date();

    const send = await this.prisma.$transaction(async (tx) => {
      const created = await tx.salesDocumentSend.create({
        data: {
          revisionId,
          channel: "MANUAL",
          sentAt,
          sentById: user.sub,
          toRecipients: recipients,
          subject: text(body.subject),
          method,
          note: text(body.note),
        },
      });
      await tx.salesDocumentRevision.update({
        where: { id: revisionId },
        data: { isLocked: true, lockedAt: revision.lockedAt ?? sentAt },
      });
      await tx.salesDocument.update({ where: { id: document.id }, data: { status: "SENT" } });
      return created;
    }, TX_OPTIONS);

    const fresh = await this.document(id, user);
    await this.recordActivity(
      fresh,
      user,
      "sent",
      `Rev ${revision.revisionNo} sent via ${method}`,
      `sent:${send.id}`,
      {
        revisionNo: revision.revisionNo,
        recipients: recipients.join(", "),
        channel: "Logged manually",
        method,
      },
    );
    return fresh;
  }

  async setStatus(id: string, body: Record<string, unknown>, user: AccessUser) {
    const allowed = ["ACCEPTED", "REJECTED", "CANCELLED", "EXPIRED"] as const;
    const status = pickFrom(body.status, allowed, "Status");
    if (!status) throw new BadRequestException("A status is required");
    const document = await this.document(id, user);
    // The buyer's answer is the second decision and comes after the admin's:
    // nothing has gone out to be accepted or turned down until the document is
    // approved. Cancelling or expiring an unapproved draft is still fine.
    if (
      ["ACCEPTED", "REJECTED"].includes(status) &&
      document.approvalStatus !== "APPROVED"
    )
      throw new BadRequestException(
        "This document must be approved by an admin before the buyer's answer is recorded",
      );
    const updated = await this.prisma.salesDocument.update({
      where: { id: document.id },
      data: { status },
      include: documentInclude,
    });
    const note = text(body.note);
    await this.recordActivity(
      updated,
      user,
      status.toLowerCase(),
      note ?? `Marked ${status.toLowerCase()}`,
      `${status.toLowerCase()}:${updated.currentRevision?.revisionNo ?? 0}`,
    );
    return updated;
  }

  /**
   * Raises a proforma invoice from a quotation, carrying the lines and terms
   * across. The two stay linked through "Against Quote No.".
   */
  async convert(id: string, body: Record<string, unknown>, user: AccessUser) {
    const document = await this.document(id, user);
    if (document.docType !== "QUOTATION")
      throw new BadRequestException("Only a quotation can be converted to a proforma invoice");
    if (document.approvalStatus !== "APPROVED")
      throw new BadRequestException(
        "This quotation must be approved by an admin before a proforma invoice is raised from it",
      );
    const source = document.currentRevision ?? document.revisions[0];
    if (!source) throw new NotFoundException("Revision not found");

    return this.create(
      {
        ...(source as unknown as Record<string, unknown>),
        companyId: document.companyId,
        dealId: document.dealId,
        contactId: document.contactId,
        docType: "PROFORMA",
        documentDate: new Date().toISOString(),
        againstQuoteNo: document.docNumber,
        customerPo: text(body.customerPo),
        customerPoDate: body.customerPoDate,
        validityDays: intOrNull(body.validityDays) ?? source.validityDays,
        validUntil: null,
      },
      user,
    );
  }

  private async assertQuoteExists(docNumber: string) {
    const quote = await this.prisma.salesDocument.findFirst({
      where: { docType: "QUOTATION", docNumber },
      select: { id: true },
    });
    if (!quote) throw new BadRequestException(`No quotation found with number ${docNumber}`);
  }

  private async recordActivity(
    document: { id: string; companyId: string; docType: string; docNumber: string },
    user: AccessUser,
    action: string,
    summary: string,
    keySuffix: string,
    extra: Record<string, string | number> = {},
  ) {
    await this.companyActivity.record(this.prisma, {
      companyId: document.companyId,
      actorId: user.sub,
      actorLabel: user.email ?? user.sub,
      eventType: "DOCUMENT",
      action,
      sourceType: "SALES_DOCUMENT",
      sourceId: document.id,
      sourceLabel: `${DOC_LABEL[document.docType as DocType]} ${document.docNumber}`,
      afterValues: { summary, ...extra },
      dedupeKey: `sales-document:${document.id}:${keySuffix}`,
    });
  }
}
