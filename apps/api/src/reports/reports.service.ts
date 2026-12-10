import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AccessUser, visibleOwnerIds } from "../common/access-scope";

type ReportQuery = { from?: string; to?: string; ownerId?: string; companyId?: string; search?: string; section?: string };

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  private scope(user: AccessUser, ownerId?: string) {
    const allowed = visibleOwnerIds(user);
    return ownerId && allowed.includes(ownerId) ? [ownerId] : allowed;
  }

  private dateFilter(query: ReportQuery) {
    const createdAt: { gte?: Date; lte?: Date } = {};
    if (query.from) createdAt.gte = new Date(query.from);
    if (query.to) createdAt.lte = new Date(`${query.to}T23:59:59.999Z`);
    return Object.keys(createdAt).length ? { createdAt } : {};
  }

  private textFilter(query: ReportQuery, fields: string[]) {
    if (!query.search?.trim()) return {};
    return { OR: fields.map((field) => ({ [field]: { contains: query.search!.trim(), mode: "insensitive" } })) };
  }

  private dealReportRow(deal: any) {
    const contact = deal.contact;
    const owner = deal.owner;
    return {
      name: deal.name,
      leadName: deal.name,
      account: deal.company?.name ?? "",
      pipeline: deal.pipeline,
      leadStage: deal.stage,
      stage: deal.stage,
      amount: deal.amount,
      closeDate: deal.closeDate,
      leadOwner: owner?.name ?? "",
      leadOwnerDesignation: owner?.designation ?? "",
      leadType: deal.dealType ?? "",
      priority: deal.priority,
      contact: contact ? `${contact.firstName ?? ""} ${contact.lastName ?? ""}`.trim() : "",
      contactEmail: contact?.email ?? "",
      contactPhone: contact?.phone ?? contact?.mobile ?? "",
      products: deal.lineItems ?? [],
      owner: owner ? { name: owner.name } : null,
      createdAt: deal.createdAt,
    };
  }

  private taskReportRow(task: any) {
    return {
      title: task.title,
      taskTitle: task.title,
      dueDate: task.dueAt,
      reminder: task.reminderAt,
      taskType: task.taskType,
      priority: task.priority,
      queue: task.queue ?? "",
      assignedTo: task.assignee?.name ?? "",
      assignedToDesignation: task.assignee?.designation ?? "",
      account: task.company?.name ?? "",
      contact: task.contact ? `${task.contact.firstName ?? ""} ${task.contact.lastName ?? ""}`.trim() : "",
      contactEmail: task.contact?.email ?? "",
      status: task.status,
      notes: task.notes ?? "",
      assignee: task.assignee ? { name: task.assignee.name } : null,
    };
  }

  private meetingReportRow(meeting: any) {
    return {
      name: meeting.name,
      meetingName: meeting.name,
      account: meeting.company?.name ?? "",
      activityDate: meeting.activityAt,
      assignedTo: meeting.owner?.name ?? "",
      assignedToDesignation: meeting.owner?.designation ?? "",
      callAndMeetingType: meeting.type ?? "",
      meetingOutcome: meeting.outcome ?? "",
      meetingLocation: meeting.location ?? "",
      meetingContact: meeting.contact ? `${meeting.contact.firstName ?? ""} ${meeting.contact.lastName ?? ""}`.trim() : "",
      contactEmail: meeting.contact?.email ?? "",
      contactPhone: meeting.contact?.phone ?? meeting.contact?.mobile ?? "",
      lead: meeting.deal?.name ?? "",
      owner: meeting.owner ? { name: meeting.owner.name } : null,
    };
  }

  private contactReportRow(contact: any) {
    const owner = contact.owner;
    return {
      salutation: contact.salutation ?? "",
      firstName: contact.firstName,
      lastName: contact.lastName ?? "",
      contactOwner: owner?.name ?? "",
      contactOwnerDesignation: owner?.designation ?? "",
      account: contact.company?.name ?? "",
      jobTitle: contact.title ?? "",
      department: contact.department ?? "",
      email: contact.email ?? "",
      phoneNumber: contact.phone ?? "",
      mobileNumber: contact.mobile ?? "",
      authorityLevel: contact.authorityLevel ?? "",
      roleInPurchase: contact.roleInPurchase ?? "",
      lifecycleStage: contact.lifecycleStage ?? "",
      leadStatus: contact.leadStatus ?? "",
      description: contact.description ?? "",
      sameAsCompanyAddress: contact.sameAsCompanyAddress ? "Yes" : "No",
      mailingCountry: contact.mailingCountry ?? "",
      mailingStreet: contact.mailingStreet ?? "",
      mailingAddress2: contact.mailingAddress2 ?? "",
      mailingCity: contact.mailingCity ?? "",
      mailingState: contact.mailingState ?? "",
      mailingPostalCode: contact.mailingPostalCode ?? "",
      owner: owner ? { name: owner.name } : null,
    };
  }

  async report(query: ReportQuery, user: AccessUser) {
    const ownerIds = this.scope(user, query.ownerId);
    const date = this.dateFilter(query);
    const text = this.textFilter(query, ["name", "title", "subject"]);
    const company = query.companyId ? { companyId: query.companyId } : {};
    const db = this.prisma as any;
    const owner = { in: ownerIds };
    const [deals, leads, companies, contacts, tasks, meetings, activities] = await Promise.all([
      db.deal.findMany({ where: { ownerId: owner, ...company, ...date, ...text }, orderBy: { createdAt: "desc" }, take: 5000, include: { owner: { select: { id: true, name: true, email: true, designation: true } }, company: true, contact: true, pipelineRecord: true, stageRecord: true } }),
      db.lead.findMany({ where: { ownerId: owner, ...company, ...date, ...text }, orderBy: { createdAt: "desc" }, take: 5000, select: { id: true, title: true, status: true, priority: true, value: true, createdAt: true, owner: { select: { name: true } }, company: { select: { name: true } } } }),
      db.company.findMany({ where: { ownerId: owner, ...(query.companyId ? { id: query.companyId } : {}), isArchived: false, ...date, ...this.textFilter(query, ["name"]) }, orderBy: { createdAt: "desc" }, take: 5000, include: { owner: { select: { id: true, name: true, email: true, designation: true } } } }),
      db.contact.findMany({ where: { ownerId: owner, ...company, ...date, ...this.textFilter(query, ["firstName", "lastName", "email"]) }, orderBy: { createdAt: "desc" }, take: 5000, include: { owner: { select: { name: true, designation: true } }, company: { select: { name: true } } } }),
      db.task.findMany({ where: { assigneeId: owner, ...company, ...date, ...this.textFilter(query, ["title"]) }, orderBy: { createdAt: "desc" }, take: 5000, include: { assignee: { select: { name: true, designation: true } }, company: { select: { name: true } }, contact: { select: { firstName: true, lastName: true, email: true, phone: true, mobile: true } } } }),
      db.meeting.findMany({ where: { ownerId: owner, ...company, ...date, ...this.textFilter(query, ["name"]) }, orderBy: { createdAt: "desc" }, take: 5000, include: { owner: { select: { name: true, designation: true } }, company: { select: { name: true } }, contact: { select: { firstName: true, lastName: true, email: true, phone: true, mobile: true } }, deal: { select: { name: true } } } }),
      db.activity.findMany({ where: { userId: owner, ...date, ...this.textFilter(query, ["subject"]) }, orderBy: { createdAt: "desc" }, take: 5000, select: { id: true, type: true, subject: true, createdAt: true, user: { select: { name: true } } } }),
    ]);
    const allData = { deals: deals.map((deal: any) => this.dealReportRow(deal)), companies, contacts: contacts.map((contact: any) => this.contactReportRow(contact)), tasks: tasks.map((task: any) => this.taskReportRow(task)), meetings: meetings.map((meeting: any) => this.meetingReportRow(meeting)), activities };
    const section = query.section === "accounts" ? "companies" : query.section;
    const data = section && section !== "overview" && section in allData ? { [section]: allData[section as keyof typeof allData] } : allData;
    return { scope: ownerIds, filters: query, generatedAt: new Date().toISOString(), summary: Object.fromEntries(Object.entries(data).map(([key, items]) => [key, items.length])), data };
  }

  async export(query: ReportQuery, format: string, user: AccessUser) {
    const report = await this.report(query, user);
    const formatDate = (date: Date, field: string) => {
      const dateOnly = /closeDate|expectedCloseDate|expectedCloseAt|customerSince/i.test(field);
      return date.toLocaleString("en-IN", dateOnly ? { day: "2-digit", month: "short", year: "numeric" } : { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true });
    };
    const flatten = (value: any, prefix = "", output: Record<string, unknown> = {}) => {
      if (value === null || value === undefined) { if (prefix) output[prefix] = ""; return output; }
      if (Array.isArray(value)) { output[prefix] = JSON.stringify(value); return output; }
      if (value instanceof Date) { output[prefix] = formatDate(value, prefix); return output; }
      if (typeof value === "object" && (value.constructor?.name === "Decimal" || typeof value.toNumber === "function")) { output[prefix] = value.toString(); return output; }
      if (typeof value === "object" && !(value instanceof Date)) {
        for (const [key, nested] of Object.entries(value)) flatten(nested, prefix ? `${prefix}.${key}` : key, output);
        return output;
      }
      output[prefix] = value;
      return output;
    };
    const rows = Object.entries(report.data).flatMap(([section, items]) => (items as any[]).map((item) => flatten({ section, ...item })));
    const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))];
    const sectionName = query.section === "accounts" ? "Accounts" : query.section === "deals" ? "Leads" : query.section && query.section !== "overview" ? `${query.section[0].toUpperCase()}${query.section.slice(1)}` : "Overview";
    const columnLabel = (column: string) => column.replaceAll(".", " ").replace(/([A-Z])/g, " $1").replace(/^./, (value) => value.toUpperCase());
    const value = (row: any, key: string) => {
      const raw = row[key];
      if (raw === null || raw === undefined) return "";
      if (typeof raw === "object") return JSON.stringify(raw);
      return String(raw);
    };
    const csv = `\uFEFF${[[`Omsons CRM - ${sectionName} Report`], [`Generated: ${report.generatedAt}`], [""], columns.map(columnLabel), ...rows.map((row) => columns.map((column) => String(value(row, column)).replaceAll('"', '""')))].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n")}`;
    if (format === "csv") return { filename: "omsons-report.csv", mime: "text/csv;charset=utf-8", body: csv };
    const tableFor = (section: string, items: any[]) => {
      const sectionRows = items.map((item) => flatten({ section, ...item }));
      const sectionColumns = [...new Set(sectionRows.flatMap((row) => Object.keys(row)))];
      return `<section class="report-section"><h2>${section === "companies" ? "Accounts" : section[0].toUpperCase() + section.slice(1)}</h2><table><thead><tr>${sectionColumns.map((column) => `<th>${columnLabel(column)}</th>`).join("")}</tr></thead><tbody>${sectionRows.map((row) => `<tr>${sectionColumns.map((column) => `<td>${String(value(row, column)).replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</td>`).join("")}</tr>`).join("")}</tbody></table></section>`;
    };
    const table = Object.entries(report.data).map(([section, items]) => tableFor(section, items as any[])).join("");
    const heading = `<h1>Omsons CRM — ${sectionName} Report</h1><p class="meta">Generated: ${report.generatedAt}</p><p class="meta">Scope: ${report.scope.length} user(s) in the selected hierarchy</p>`;
    if (format === "xlsx") return { filename: `omsons-${sectionName.toLowerCase()}-report.xls`, mime: "application/vnd.ms-excel;charset=utf-8", body: `<html><head><meta charset="utf-8"></head><body>${heading}${table}</body></html>` };
    return { filename: `omsons-${sectionName.toLowerCase()}-report.html`, mime: "text/html;charset=utf-8", body: `<html><head><meta charset="utf-8"><title>Omsons CRM — ${sectionName} Report</title><style>body{font:14px Arial;color:#213343;margin:24px}.meta{color:#718096}.report-section{break-after:page;page-break-after:always;margin-bottom:30px}.report-section:last-child{break-after:auto;page-break-after:auto}h2{border-bottom:2px solid #006b70;padding-bottom:8px}table{border-collapse:collapse;width:100%;font-size:11px}th,td{border:1px solid #dbe4ed;padding:6px;text-align:left;vertical-align:top}th{background:#eef5f7;white-space:nowrap}</style></head><body>${heading}${table}<script>window.print()</script></body></html>` };
  }
}
