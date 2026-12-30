/* eslint-disable no-irregular-whitespace */
"use client";

import { AppShell } from "@/components/layout/app-shell";
import { RecordDetailHeader } from "@/components/ui/crm-page-template";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createHeaders, createIdempotencyKey } from "@/lib/idempotency";
import { industryOptions } from "./company-industries";
import { DetailLoadingSkeleton } from "@/components/ui/loading-skeleton";
import { MeetingModal, type Meeting } from "../meetings/meetings-page";
import { useAuth } from "@/features/auth/auth-provider";
import { TaskFormModal } from "@/features/tasks/task-form-modal";
import { LogCallModal, callOutcomes } from "@/features/calls/log-call-modal";
import { LogEmailModal, emailStatuses, type EmailContactOption } from "@/features/emails/log-email-modal";
import { ComposeEmailModal } from "@/features/emails/compose-email-modal";
import { Toast, type ToastMessage } from "@/components/ui/toast";
import { DocumentsWorkspace } from "@/features/sales-documents/documents-workspace";
import { CreateDealModal } from "@/features/deals/deals-page";
import { currentLocalDateTimeInput, localDateTimeToIso, toLocalDateTimeInput } from "@/lib/date-time";
import {
  Bot,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Copy,
  Ellipsis,
  GripVertical,
  ExternalLink,
  FileUp,
  FileText,
  FileSpreadsheet,
  File as FileIcon,
  Image as ImageIcon,
  Download,
  Mail,
  MailOpen,
  Paperclip,
  MailPlus,
  MapPin,
  MessageSquarePlus,
  Phone,
  PhoneIncoming,
  PhoneOutgoing,
  SlidersHorizontal,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  Target,
  ThumbsDown,
  ThumbsUp,
  Ticket,
  Reply,
  Send,
  UserRound,
  UsersRound,
  Trash2,
  X
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
const leadStatuses = [
  ["New", "bg-[#e8f5e9] text-[#2e7d32]"], ["Contacted", "bg-[#e3f2fd] text-[#1565c0]"], ["Qualified", "bg-[#ede7f6] text-[#6a1b9a]"],
  ["Proposal", "bg-[#fff3e0] text-[#e65100]"], ["Won", "bg-[#dff7e8] text-[#087443]"], ["Lost", "bg-[#ffebee] text-[#c62828]"]
] as const;
type CompanyContact = { id: string; firstName: string; lastName?: string | null; email?: string | null; phone?: string | null; title?: string | null; department?: string | null; roleInPurchase?: string | null; lifecycleStage?: string | null; leadStatus?: string | null; owner?: { name: string } | null; company?: { id: string; name: string } | null };
const contactDisplayName = (contact: { firstName?: string | null; lastName?: string | null }) =>
  `${contact.firstName ?? ""} ${contact.lastName ?? ""}`.trim() || "Unnamed contact";
const contactInitials = (contact: { firstName?: string | null; lastName?: string | null }) =>
  `${contact.firstName?.[0] ?? ""}${contact.lastName?.[0] ?? ""}`.toUpperCase() || "?";
const repairContactText = (value?: string | null) => {
  if (!value || !/[ÃÂâ€]/.test(value)) return value;
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(value, (character) => character.charCodeAt(0)));
  } catch {
    return value;
  }
};
type CompanyDeal = { id: string; name: string; amount?: number | string | null; stage?: string | null; pipeline?: string | null; priority?: string | null; closeDate?: string | null; contactId?: string | null; company?: { id: string; name: string } | null; contact?: { id: string; firstName: string; lastName?: string | null } | null };
type CompanyNote = { id: string; title?: string | null; body: string; createdAt: string; links?: Array<{ activityId: string; kind: string }>; followUpTasks?: Array<{ id: string; title: string; taskType?: string | null; dueAt?: string | null; status?: string | null; doneAt?: string | null; assignee?: { id: string; name: string } | null }> };
type CompanyTask = { id: string; title: string; companyId: string; status?: "TODO" | "IN_PROGRESS" | "WAITING" | "COMPLETED"; dueAt?: string | null; reminderAt?: string | null; taskType?: string | null; priority?: string | null; queue?: string | null; notes?: string | null; doneAt?: string | null; assignee?: { id: string; name: string } | null; company?: { id: string; name: string } | null };
type EmailAttachment = { id: string; filename: string; mimeType: string; size: number; inline?: boolean };
type CompanyEmail = { id: string; contactId?: string | null; subject: string; direction: string; status: string; activityAt: string; toAddress?: string | null; fromAddress?: string | null; body?: string | null; bodyHtml?: string | null; errorMessage?: string | null; attachments?: EmailAttachment[]; contact?: { id: string; firstName: string; lastName?: string | null; email?: string | null } | null; actor?: { id: string; name?: string | null; email?: string | null } | null };
type CompanyCall = { id: string; contactId?: string | null; outcome: string; direction: string; activityAt: string; notes?: string | null; contact?: { id: string; firstName: string; lastName?: string | null; email?: string | null } | null };
type CompanyRecord = { id: string; accountNumber?: number | null; name: string; website?: string | null; phone?: string | null; regions: string[]; city?: string | null; state?: string | null; postalCode?: string | null; country?: string | null; numberOfEmployees?: number | null; annualRevenue?: number | string | null; timeZone?: string | null; description?: string | null; linkedinCompanyPage?: string | null; accountSource?: string | null; gstNumber?: string | null; billingStreet?: string | null; billingCity?: string | null; billingState?: string | null; billingPostalCode?: string | null; billingCountry?: string | null; shippingStreet?: string | null; shippingCity?: string | null; shippingState?: string | null; shippingPostalCode?: string | null; shippingCountry?: string | null; shippingSameAsBilling?: boolean; industry?: string | null; customerType?: string | null; marketType?: string | null; lifecycleStage?: string | null; leadStatus?: string | null; ownerId?: string | null; ownerName?: string | null; owner?: { id: string; name: string } | null; createdBy?: { id: string; name: string } | null; lastModifiedBy?: { id: string; name: string } | null; createdAt?: string; updatedAt?: string; contacts: CompanyContact[]; deals: CompanyDeal[]; parentCompanyId: string | null; parentCompany?: { id: string; name: string } | null; isArchived?: boolean; subCompanies: Array<{ id: string; name: string; regions: string[] }> };

const _info = [
  ["Account owner", "No owner", UserRound],
  ["City", "--", MapPin],
  ["Industry", "--", Building2],
  ["Lifecycle Stage", "Lead", Target],
  ["Lead Status", "--", Target]
] as const;

const contacts = [
  { initials: "BH", name: "Brian Halligan", title: "Executive Chairperson", email: "bh@acmeindustries.com" },
  { initials: "MJ", name: "Maria Johnson", title: "Salesperson", email: "emailmaria@acmeindustries.com" }
];

export function CompanyDetailPage({ companyId = "seed-main-company" }: { companyId?: string }) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("Overview");
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});
  const [rightRailCollapsed, setRightRailCollapsed] = useState(false);
  const [headerCompact, setHeaderCompact] = useState(false);
  const [accountInformationExpanded, setAccountInformationExpanded] = useState(false);
  const [company, setCompany] = useState<CompanyRecord | null>(null);
  const [companies, setCompanies] = useState<CompanyRecord[]>([]);
  const [users, setUsers] = useState<Array<{ id: string; name: string }>>([]);
  const [newRegion, setNewRegion] = useState("");
  const [selectedSubCompany, setSelectedSubCompany] = useState("");
  const [error, setError] = useState("");
  const [meetingModalOpen, setMeetingModalOpen] = useState(false);
  const [callModalOpen, setCallModalOpen] = useState(false);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<CompanyNote | null>(null);
  const [companyMeetings, setCompanyMeetings] = useState<Meeting[]>([]);
  const [companyNotes, setCompanyNotes] = useState<CompanyNote[]>([]);
  const [companyTasks, setCompanyTasks] = useState<CompanyTask[]>([]);
  const [companyCalls, setCompanyCalls] = useState<CompanyCall[]>([]);
  const [companyEmails, setCompanyEmails] = useState<CompanyEmail[]>([]);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<CompanyTask | null>(null);
  const [dealsLoading, setDealsLoading] = useState(false);
  const [dealsError, setDealsError] = useState("");
  const [meetingsLoading, setMeetingsLoading] = useState(false);
  const [meetingsError, setMeetingsError] = useState("");
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [overview, setOverview] = useState<CompanyOverview | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState("");
  const [activityFilter, setActivityFilter] = useState("all");
  const showToast = (text: string, tone: ToastMessage["tone"] = "info") => setToast({ id: Date.now(), text, tone });
  // One request backs every Overview panel, so a refresh never fans out into per-record calls.
  const loadOverview = async (id: string) => {
    setOverviewLoading(true);
    setOverviewError("");
    try {
      const response = await fetch(`${API_URL}/companies/${encodeURIComponent(id)}/overview`, { headers: createHeaders(createIdempotencyKey()), cache: "no-store" });
      if (!response.ok) throw new Error("Unable to load the account overview");
      setOverview(await response.json() as CompanyOverview);
    } catch (caught) {
      setOverviewError(caught instanceof Error ? caught.message : "Unable to load the account overview");
    } finally {
      setOverviewLoading(false);
    }
  };
  const [overviewToken, setOverviewToken] = useState(0);
  const openActivities = (filter = "all") => { setActivityFilter(filter); setActiveTab("Activities"); };
  const loadCompany = async () => {
    setMeetingsLoading(true);
    setMeetingsError("");
    let detail = await fetch(`${API_URL}/companies/${companyId}`, { headers: createHeaders(createIdempotencyKey()), cache: "no-store" });
    if (!detail.ok) {
      const response = await fetch(`${API_URL}/companies?limit=100`, { headers: createHeaders(createIdempotencyKey()), cache: "no-store" });
      if (!response.ok) throw new Error("Unable to load accounts from the production API");
      const result = await response.json() as { data: CompanyRecord[] };
      const records = result.data ?? [];
      setCompanies(records);
      const normalized = companyId.toLowerCase().replace(/-/g, " ");
      const match = records.find((record) => record.id === companyId || record.name.toLowerCase() === normalized || record.name.toLowerCase().replace(/\s+/g, "-") === companyId.toLowerCase());
      if (match) detail = await fetch(`${API_URL}/companies/${match.id}`, { headers: createHeaders(createIdempotencyKey()), cache: "no-store" });
      if (!detail.ok && match) {
        setCompany({ ...match, contacts: [], deals: [] } as CompanyRecord);
        detail = new Response(JSON.stringify(match), { status: 200, headers: { "Content-Type": "application/json" } });
      }
      if (!detail.ok) throw new Error("Account not found in the production database");
    }
    const loaded = await detail.json().catch(() => ({})) as Partial<CompanyRecord>;
    if (!loaded.id && !loaded.name) throw new Error("Account response was invalid");
    const resolvedCompanyId = String(loaded.id ?? companyId);
    const nestedDeals = Array.isArray(loaded.deals) ? loaded.deals : [];
    const safeName = typeof loaded.name === "string" && loaded.name.trim() ? loaded.name.trim() : `Account ${loaded.accountNumber ?? resolvedCompanyId.slice(-6)}`;
    setCompany({ ...loaded, contacts: Array.isArray(loaded.contacts) ? loaded.contacts.filter((contact) => contact && typeof contact.id === "string") : [], deals: nestedDeals, regions: Array.isArray(loaded.regions) ? loaded.regions : [], subCompanies: Array.isArray(loaded.subCompanies) ? loaded.subCompanies : [], id: resolvedCompanyId, name: safeName, parentCompanyId: loaded.parentCompanyId ?? null } as CompanyRecord);
    if (activeTab !== "Activities") {
      setDealsLoading(false);
      setMeetingsLoading(false);
      return;
    }
    setDealsLoading(true);
    setDealsError("");
    const linkedCompanyId = encodeURIComponent(resolvedCompanyId);
    const [tasksResult, dealsResult, meetingsResult, notesResult, callsResult, emailsResult] = await Promise.allSettled([
      fetch(`${API_URL}/tasks?companyId=${linkedCompanyId}`, { headers: createHeaders(createIdempotencyKey()), cache: "no-store" }).then(async (response) => response.ok ? await response.json() as CompanyTask[] : []),
      fetch(`${API_URL}/deals?companyId=${linkedCompanyId}`, { headers: createHeaders(createIdempotencyKey()), cache: "no-store" }).then(async (response) => {
        if (!response.ok) throw new Error("Unable to load company deals");
        const payload = await response.json() as unknown;
        return Array.isArray(payload) ? payload as CompanyDeal[] : Array.isArray((payload as { data?: unknown })?.data) ? (payload as { data: CompanyDeal[] }).data : [];
      }),
      fetch(`${API_URL}/meetings?companyId=${linkedCompanyId}&page=1&limit=100&sortBy=activityAt&sortOrder=desc`, { headers: createHeaders(createIdempotencyKey()), cache: "no-store" }).then(async (response) => {
        if (!response.ok) throw new Error("Unable to load company meetings");
        return response.json() as Promise<{ data?: Meeting[]; limit?: number; total?: number }>;
      }),
      fetch(`${API_URL}/notes?companyId=${linkedCompanyId}`, { headers: createHeaders(createIdempotencyKey()), cache: "no-store" }).then(async (response) => response.ok ? (await response.json() as { data?: CompanyNote[] }).data ?? [] : []),
      fetch(`${API_URL}/calls?companyId=${linkedCompanyId}`, { headers: createHeaders(createIdempotencyKey()), cache: "no-store" }).then(async (response) => response.ok ? await response.json() as CompanyCall[] : []),
      fetch(`${API_URL}/emails?companyId=${linkedCompanyId}`, { headers: createHeaders(createIdempotencyKey()), cache: "no-store" }).then(async (response) => response.ok ? await response.json() as CompanyEmail[] : []),
    ]);
    const associatedDeals = dealsResult.status === "fulfilled" ? dealsResult.value : nestedDeals;
    setCompany((current) => current ? { ...current, deals: associatedDeals } : current);
    setCompanyTasks(tasksResult.status === "fulfilled" ? tasksResult.value : []);
    setCompanyCalls(callsResult.status === "fulfilled" ? callsResult.value : []);
    setCompanyEmails(emailsResult.status === "fulfilled" ? emailsResult.value : []);
    if (dealsResult.status === "rejected") setDealsError(dealsResult.reason instanceof Error ? dealsResult.reason.message : "Unable to load company deals");
    setDealsLoading(false);
    try {
      if (meetingsResult.status === "rejected") throw meetingsResult.reason;
      const firstPage = meetingsResult.value;
      const meetings = [...(firstPage.data ?? [])];
      const limit = firstPage.limit ?? 100;
      const pages = Math.ceil((firstPage.total ?? meetings.length) / limit);
      if (pages > 1) {
        const remainingPages = await Promise.all(Array.from({ length: pages - 1 }, (_, index) => fetch(`${API_URL}/meetings?companyId=${linkedCompanyId}&page=${index + 2}&limit=${limit}&sortBy=activityAt&sortOrder=desc`, { headers: createHeaders(createIdempotencyKey()), cache: "no-store" }).then(async (pageResponse) => {
          if (!pageResponse.ok) throw new Error("Unable to load all company meetings");
          return pageResponse.json() as Promise<{ data?: Meeting[] }>;
        })));
        remainingPages.forEach((page) => meetings.push(...(page.data ?? [])));
      }
      meetings.sort((left, right) => new Date(right.activityAt).getTime() - new Date(left.activityAt).getTime() || right.id.localeCompare(left.id));
      setCompanyMeetings(meetings);
      if (notesResult.status === "fulfilled") setCompanyNotes(notesResult.value);
    } catch (meetingError) {
      setCompanyMeetings([]);
      setMeetingsError(meetingError instanceof Error ? meetingError.message : "Unable to load company meetings");
    } finally {
      setMeetingsLoading(false);
    }
  };
  useEffect(() => { if (activeTab !== "Activities" && company) return; void loadCompany().catch(() => { setError("Unable to load company hierarchy"); setOverviewLoading(false); }); }, [companyId, activeTab]);
  // The hierarchy controls (sub-unit picker, sibling switcher) need every account,
  // not just this one. The detail fetch stopped loading the list when it was made
  // conditional, which left those controls empty; this keeps them filled without
  // blocking the account itself.
  useEffect(() => {
    let active = true;
    void fetch(`${API_URL}/companies?limit=200`, { headers: createHeaders(createIdempotencyKey()), cache: "no-store" })
      .then(async (response) => response.ok ? await response.json() as { data?: CompanyRecord[] } | CompanyRecord[] : null)
      .then((payload) => {
        if (!active || !payload) return;
        const records = Array.isArray(payload) ? payload : payload.data ?? [];
        setCompanies(records);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [companyId]);
  // The Overview dashboard loads once per account, once per visit to the tab, and once per explicit refresh.
  useEffect(() => { if (activeTab === "Overview" && company?.id) void loadOverview(company.id); }, [activeTab, company?.id, overviewToken]);
  const refreshOverview = async () => {
    try { await loadCompany(); } catch { setError("Unable to load company hierarchy"); }
    setOverviewToken((token) => token + 1);
  };
  const openMeeting = async () => {
    try {
      const response = await fetch(`${API_URL}/users`, { headers: createHeaders(createIdempotencyKey()), cache: "no-store" });
      if (response.ok) {
        const payload = await response.json() as { data?: Array<{ id: string; name: string }> } | Array<{ id: string; name: string }>;
        setUsers(Array.isArray(payload) ? payload : payload.data ?? []);
      }
    } catch {
      setUsers([]);
    }
    setMeetingModalOpen(true);
  };
  useEffect(() => {
    void (async () => {
      try {
        const response = await fetch(`${API_URL}/users`, { headers: createHeaders(createIdempotencyKey()), cache: "no-store" });
        if (!response.ok) return;
        const payload = await response.json() as { data?: Array<{ id: string; name: string }> } | Array<{ id: string; name: string }>;
        setUsers(Array.isArray(payload) ? payload : payload.data ?? []);
      } catch {
        // The owner pickers fall back to the current user when the list is unavailable.
      }
    })();
  }, []);
  useEffect(() => {
    const onScroll = () => setHeaderCompact(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const toggleSection = (title: string) => setCollapsedSections((sections) => ({ ...sections, [title]: !sections[title] }));

  return (
    <AppShell>
      <div className="mx-auto min-h-screen max-w-[1240px] overflow-visible">
        <div className="mb-3 flex items-center gap-2 px-1 text-sm text-[#516f90]">
          <Link className="inline-flex items-center gap-2 hover:text-[#ff5c35]" href="/companies">
            <ChevronLeft className="h-4 w-4" />
            <span>Accounts</span>
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="font-semibold text-[#213343]">{company?.name ?? "Loading account..."}</span>
        </div>

        <CompanyHeader compact={headerCompact && !accountInformationExpanded} company={company} companies={companies} users={users} onRefresh={loadCompany} onOpenMeeting={() => void openMeeting()} onOpenCall={() => setCallModalOpen(true)} onOpenTask={() => setTaskModalOpen(true)} onOpenNote={() => { setEditingNote(null); setNoteModalOpen(true); }} onAccountInformationExpandedChange={setAccountInformationExpanded} />
        <section className="mt-4 space-y-3">

            <div className="grid grid-cols-5 border-b border-[#dbe4ed] bg-transparent text-sm">
              {["Overview", "Activities", "Documents", "Related", "Settings"].map((tab, index) => (
                <button
                  className={`flex min-w-0 items-center justify-center gap-1.5 border-b-2 px-1.5 py-3 font-semibold transition hover:bg-[#f7f9fb] ${
                    activeTab === tab ? "border-[#ff5c35] text-[#ff5c35]" : "border-transparent text-[#516f90]"
                  }`}
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  type="button"
                >
                  {index === 0 ? <Sparkles className="h-4 w-4 shrink-0" /> : index === 2 ? <FileText className="h-4 w-4 shrink-0" /> : index === 4 ? <Settings className="h-4 w-4 shrink-0" /> : <UsersRound className="h-4 w-4 shrink-0" />}
                  <span className="min-w-0 truncate">{tab}</span>
                </button>
              ))}
            </div>

            {activeTab === "Overview" ? (
              <div className={`relative min-w-0 grid gap-4 pt-2 ${rightRailCollapsed ? "xl:grid-cols-1" : "xl:grid-cols-[minmax(0,1fr)_380px]"}`}>
                <OverviewWorkspace
                  company={company}
                  overview={overview}
                  loading={overviewLoading}
                  error={overviewError}
                  onReload={() => void refreshOverview()}
                  onRefresh={refreshOverview}
                  onOpenNote={() => { setEditingNote(null); setNoteModalOpen(true); }}
                  onOpenTask={() => { setEditingTask(null); setTaskModalOpen(true); }}
                  onOpenMeeting={() => void openMeeting()}
                  onOpenCall={() => setCallModalOpen(true)}
                  onOpenActivities={openActivities}
                  onOpenTab={setActiveTab}
                />
                <button className={`absolute top-8 z-10 hidden h-9 w-9 place-items-center rounded-full border border-[#9fb3c8] bg-white shadow-sm xl:grid ${rightRailCollapsed ? "right-0" : "right-[calc(380px+1rem)]"}`} onClick={() => setRightRailCollapsed((collapsed) => !collapsed)} type="button" aria-label="Toggle related records">
                  <ChevronRight className={`h-4 w-4 transition ${rightRailCollapsed ? "rotate-180" : ""}`} />
                </button>
                <aside className={`space-y-4 ${rightRailCollapsed ? "hidden" : ""}`}>
                  <RelatedPanels company={company} onRefresh={loadCompany} collapsedSections={collapsedSections} toggleSection={toggleSection} dealsLoading={dealsLoading} dealsError={dealsError} showToast={showToast} />
                </aside>
              </div>
            ) : null}
            {activeTab === "Activities" ? (
              <div className={`relative min-w-0 grid gap-4 pt-2 ${rightRailCollapsed ? "xl:grid-cols-1" : "xl:grid-cols-[minmax(0,1fr)_380px]"}`}>
                <ActivityWorkspace initialType={activityFilter} company={company} meetings={companyMeetings} calls={companyCalls} emails={companyEmails} notes={companyNotes} tasks={companyTasks} loading={meetingsLoading} error={meetingsError} onOpenCall={() => setCallModalOpen(true)} onPhoneCall={() => showToast("Making a phone call from the CRM — this feature would be available soon.")} onOpenEmail={() => setEmailModalOpen(true)} onComposeEmail={() => setComposeOpen(true)} onOpenMeeting={() => void openMeeting()} onOpenNote={() => { setEditingNote(null); setNoteModalOpen(true); }} onEditNote={(note) => { setEditingNote(note); setNoteModalOpen(true); }} onCreateTask={() => { setEditingTask(null); setTaskModalOpen(true); }} onEditTask={(task) => { setEditingTask(task); setTaskModalOpen(true); }} onTaskChange={loadCompany} />
                <button className={`absolute top-8 z-10 hidden h-9 w-9 place-items-center rounded-full border border-[#9fb3c8] bg-white shadow-sm xl:grid ${rightRailCollapsed ? "right-0" : "right-[calc(380px+1rem)]"}`} onClick={() => setRightRailCollapsed((collapsed) => !collapsed)} type="button" aria-label="Toggle related records">
                  <ChevronRight className={`h-4 w-4 transition ${rightRailCollapsed ? "rotate-180" : ""}`} />
                </button>
                <aside className={rightRailCollapsed ? "hidden" : "space-y-4"}>
                  <RelatedPanels company={company} onRefresh={loadCompany} collapsedSections={collapsedSections} toggleSection={toggleSection} dealsLoading={dealsLoading} dealsError={dealsError} showToast={showToast} />
                </aside>
              </div>
            ) : null}
            {activeTab === "Documents" && company ? (
              <div className="pt-2">
                <DocumentsWorkspace companyId={company.id} />
              </div>
            ) : null}
            {activeTab === "Related" ? (
              <div className="relative grid gap-4 pt-2 xl:grid-cols-[minmax(0,1fr)_380px]">
                <CompanyHierarchy company={company} companies={companies} newRegion={newRegion} selectedSubCompany={selectedSubCompany} setNewRegion={setNewRegion} setSelectedSubCompany={setSelectedSubCompany} onRefresh={loadCompany} error={error} />
                <button className={`absolute top-8 z-10 hidden h-9 w-9 place-items-center rounded-full border border-[#9fb3c8] bg-white shadow-sm xl:grid ${rightRailCollapsed ? "right-0" : "right-[calc(380px+1rem)]"}`} onClick={() => setRightRailCollapsed((collapsed) => !collapsed)} type="button" aria-label="Toggle related records"><ChevronRight className="h-4 w-4" /></button>
                <aside className="space-y-4"><RelatedPanels company={company} onRefresh={loadCompany} collapsedSections={collapsedSections} toggleSection={toggleSection} dealsLoading={dealsLoading} dealsError={dealsError} showToast={showToast} /></aside>
              </div>
            ) : null}
            {activeTab === "Settings" ? (
              <div className="relative grid gap-4 pt-2 xl:grid-cols-[minmax(0,1fr)_380px]">
                <PlaceholderTab title="Account settings" />
                <button className={`absolute top-8 z-10 hidden h-9 w-9 place-items-center rounded-full border border-[#9fb3c8] bg-white shadow-sm xl:grid ${rightRailCollapsed ? "right-0" : "right-[calc(380px+1rem)]"}`} onClick={() => setRightRailCollapsed((collapsed) => !collapsed)} type="button" aria-label="Toggle related records"><ChevronRight className="h-4 w-4" /></button>
                <aside className="space-y-4"><RelatedPanels company={company} onRefresh={loadCompany} collapsedSections={collapsedSections} toggleSection={toggleSection} dealsLoading={dealsLoading} dealsError={dealsError} showToast={showToast} /></aside>
              </div>
            ) : null}
        </section>
      </div>
      {noteModalOpen && company ? <CreateNoteModal key={editingNote?.id ?? "new"} company={company} users={users} currentUserId={user?.id} currentUserName={user?.name} note={editingNote} onClose={() => { setNoteModalOpen(false); setEditingNote(null); }} onSaved={async () => { setNoteModalOpen(false); setEditingNote(null); await loadCompany(); }} /> : null}
      {callModalOpen && company ? (
        <LogCallModal
          company={{ id: company.id, name: company.name }}
          contacts={company.contacts ?? []}
          users={users}
          currentUserId={user?.id}
          onClose={() => setCallModalOpen(false)}
          onSaved={async () => {
            setCallModalOpen(false);
            await loadCompany();
            showToast("Call logged.", "success");
          }}
        />
      ) : null}
      {emailModalOpen && company ? (
        <LogEmailModal
          company={{ id: company.id, name: company.name }}
          contacts={(company.contacts ?? []) as EmailContactOption[]}
          users={users}
          currentUserId={user?.id}
          onClose={() => setEmailModalOpen(false)}
          onSaved={async () => {
            setEmailModalOpen(false);
            await loadCompany();
            showToast("Email logged.", "success");
          }}
        />
      ) : null}
      {composeOpen && company ? (
        <ComposeEmailModal
          company={{ id: company.id, name: company.name }}
          contacts={(company.contacts ?? []) as EmailContactOption[]}
          onClose={() => setComposeOpen(false)}
          onOpened={(providerLabel, to) => showToast(`Draft to ${to} opened in ${providerLabel}.`)}
          onLogged={async () => {
            setComposeOpen(false);
            await loadCompany();
            showToast("Email logged on this account.", "success");
          }}
        />
      ) : null}
      <Toast toast={toast} onDismiss={() => setToast(null)} position="top" />
      {meetingModalOpen && company ? <MeetingModal meeting={null} users={users} contacts={company.contacts} deals={company.deals} companies={[company]} currentUserId={user?.id} initialCompanyId={company.id} initialCompanyName={company.name} onClose={() => setMeetingModalOpen(false)} onSaved={async () => { setMeetingModalOpen(false); await loadCompany(); }} /> : null}
      {taskModalOpen && company ? (
        <TaskFormModal
          mode="company"
          company={{
            id: company.id,
            name: company.name,
            ownerId: company.owner?.id || company.ownerId || null,
          }}
          task={
            editingTask
              ? {
                  ...editingTask,
                  assigneeId: editingTask.assignee?.id || null,
                }
              : null
          }
          users={users}
          currentUserId={user?.id}
          onClose={() => {
            setTaskModalOpen(false);
            setEditingTask(null);
          }}
          onSaved={async () => {
            setTaskModalOpen(false);
            setEditingTask(null);
            await loadCompany();
          }}
        />
      ) : null}
    </AppShell>
  );
}

function CompanyHierarchy({ company, companies, newRegion, selectedSubCompany, setNewRegion, setSelectedSubCompany, onRefresh, error }: { company: CompanyRecord | null; companies: CompanyRecord[]; newRegion: string; selectedSubCompany: string; setNewRegion: (value: string) => void; setSelectedSubCompany: (value: string) => void; onRefresh: () => Promise<void>; error: string }) {
  const [linking, setLinking] = useState(false);
  const [linkError, setLinkError] = useState("");
  const [selectedHeadOffice, setSelectedHeadOffice] = useState("");
  const updateRegions = async (regions: string[]) => {
    if (!company) return;
    await fetch(`${API_URL}/companies/${company.id}`, { method: "PATCH", headers: createHeaders(createIdempotencyKey()), body: JSON.stringify({ name: company.name, regions }) });
    await onRefresh();
  };
  const addRegion = async () => {
    const region = newRegion.trim();
    if (region && company && !company.regions.includes(region)) { setNewRegion(""); await updateRegions([...company.regions, region]); }
  };
  const addSubCompany = async () => {
    if (!company || !selectedSubCompany || linking) return;
    setLinking(true);
    setLinkError("");
    try {
      const response = await fetch(`${API_URL}/companies/${company.id}/sub-companies/${selectedSubCompany}`, { method: "POST", headers: createHeaders(createIdempotencyKey()) });
      if (!response.ok) {
        const payload = await response.json().catch(() => null) as { message?: string | string[] } | null;
        throw new Error([payload?.message].flat().filter(Boolean).join(", ") || "Unable to link this sub-unit");
      }
      setSelectedSubCompany("");
      await onRefresh();
    } catch (caught) {
      setLinkError(caught instanceof Error ? caught.message : "Unable to link this sub-unit");
    } finally {
      setLinking(false);
    }
  };
  // The sub-unit side of the same link: attach this account to a head office, or
  // detach it, without having to open the head office first.
  const setHeadOffice = async () => {
    if (!company || !selectedHeadOffice || linking) return;
    setLinking(true);
    setLinkError("");
    try {
      const response = await fetch(`${API_URL}/companies/${selectedHeadOffice}/sub-companies/${company.id}`, { method: "POST", headers: createHeaders(createIdempotencyKey()) });
      if (!response.ok) {
        const payload = await response.json().catch(() => null) as { message?: string | string[] } | null;
        throw new Error([payload?.message].flat().filter(Boolean).join(", ") || "Unable to link this account to a head office");
      }
      setSelectedHeadOffice("");
      await onRefresh();
    } catch (caught) {
      setLinkError(caught instanceof Error ? caught.message : "Unable to link this account to a head office");
    } finally {
      setLinking(false);
    }
  };
  const clearHeadOffice = async () => {
    if (!company?.parentCompanyId || linking) return;
    if (!window.confirm("Detach this account from its head office?")) return;
    setLinking(true);
    setLinkError("");
    try {
      const response = await fetch(`${API_URL}/companies/${company.parentCompanyId}/sub-companies/${company.id}`, { method: "DELETE", headers: createHeaders(createIdempotencyKey()) });
      if (!response.ok) {
        const payload = await response.json().catch(() => null) as { message?: string | string[] } | null;
        throw new Error([payload?.message].flat().filter(Boolean).join(", ") || "Unable to detach this account");
      }
      await onRefresh();
    } catch (caught) {
      setLinkError(caught instanceof Error ? caught.message : "Unable to detach this account");
    } finally {
      setLinking(false);
    }
  };
  const removeSubCompany = async (id: string) => {
    if (!company || !window.confirm("Unlink this sub-unit?")) return;
    setLinkError("");
    const response = await fetch(`${API_URL}/companies/${company.id}/sub-companies/${id}`, { method: "DELETE", headers: createHeaders(createIdempotencyKey()) });
    if (!response.ok) {
      const payload = await response.json().catch(() => null) as { message?: string | string[] } | null;
      setLinkError([payload?.message].flat().filter(Boolean).join(", ") || "Unable to unlink this sub-unit");
      return;
    }
    await onRefresh();
  };
  if (!company) return error ? <PlaceholderTab title={error} /> : <DetailLoadingSkeleton label="Loading account" />;
  // Only active head offices can become a sub-unit, and a sub-unit never nests further.
  const isSubUnit = Boolean(company.parentCompanyId);
  const options = companies.filter((item) => item.id !== company.id && !item.parentCompanyId && !item.isArchived && !company.subCompanies.some((sub) => sub.id === item.id));
  const headOfficeOptions = options;
  return <div className="space-y-4 rounded-xl border border-[#dbe4ed] bg-white p-5">
    <div><h2 className="text-lg font-bold text-[#213343]">Company hierarchy</h2><p className="text-sm text-[#516f90]">Manage direct sub-units without rolling up their records.</p></div>
    {isSubUnit
      ? <div className="flex flex-wrap items-center gap-3 rounded-md bg-[#f7f9fb] px-3 py-2 text-sm">
          <span>Head Office: <Link className="font-semibold text-[#007a8a]" href={`/companies/${company.parentCompany?.id ?? company.parentCompanyId}`}>{company.parentCompany?.name ?? "View head office"}</Link></span>
          <button className="rounded-md border border-[#b42318] px-3 py-1.5 text-xs font-semibold text-[#b42318] disabled:opacity-50" type="button" disabled={linking} onClick={() => void clearHeadOffice()}>Detach from head office</button>
        </div>
      : company.subCompanies.length
        ? null
        : <div className="flex flex-wrap items-center gap-2 rounded-md bg-[#f7f9fb] px-3 py-2 text-sm">
            <span className="font-semibold text-[#213343]">Head Office</span>
            <select className="rounded-md border border-[#9fb3c8] px-3 py-2 text-sm" value={selectedHeadOffice} onChange={(event) => { setSelectedHeadOffice(event.target.value); setLinkError(""); }}><option value="">{headOfficeOptions.length ? "Not a sub-unit - select a head office" : "No head office available"}</option>{headOfficeOptions.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select>
            <button className="rounded-md bg-[#006b70] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" type="button" disabled={!selectedHeadOffice || linking} onClick={() => void setHeadOffice()}>{linking ? "Linking..." : "Make this a sub-unit"}</button>
          </div>}
    <div className="flex flex-wrap gap-2">{company.subCompanies.length ? company.subCompanies.map((sub) => <span className="inline-flex items-center gap-2 rounded-full bg-[#eef6f6] px-3 py-1.5 text-sm" key={sub.id}><Link className="font-semibold text-[#007a8a]" href={`/companies/${sub.id}`}>{sub.name}</Link><button type="button" aria-label={`Unlink ${sub.name}`} onClick={() => void removeSubCompany(sub.id)}><Trash2 className="h-3.5 w-3.5 text-[#b42318]" /></button></span>) : <span className="text-sm text-[#516f90]">No sub-units yet.</span>}</div>
    {isSubUnit
      ? <p className="rounded-md border border-[#dbe4ed] bg-[#f7f9fb] px-3 py-2 text-sm text-[#516f90]">This account is a sub-unit, so it cannot hold sub-units of its own. Manage the structure from its head office.</p>
      : <div className="flex flex-wrap items-center gap-2">
          <select className="rounded-md border border-[#9fb3c8] px-3 py-2 text-sm" value={selectedSubCompany} onChange={(event) => { setSelectedSubCompany(event.target.value); setLinkError(""); }}><option value="">{options.length ? "Select existing company" : "No unlinked head offices available"}</option>{options.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select>
          <button className="rounded-md bg-[#006b70] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" type="button" disabled={!selectedSubCompany || linking} onClick={() => void addSubCompany()}>{linking ? "Linking..." : "Add sub-unit"}</button>
          <Link className="rounded-md border border-[#006b70] px-4 py-2 text-sm font-semibold text-[#006b70]" href={`/companies/new?parentCompanyId=${encodeURIComponent(company.id)}`}>Create new sub-unit</Link>
        </div>}
    {linkError ? <p className="rounded-md bg-[#fff1f0] px-3 py-2 text-sm font-semibold text-[#b42318]">{linkError}</p> : null}
    <div className="border-t border-[#dbe4ed] pt-4"><h3 className="font-bold text-[#213343]">Regions</h3><div className="mt-2 flex flex-wrap gap-2">{company.regions.map((region) => <span className="inline-flex items-center gap-2 rounded-full bg-[#fff1eb] px-3 py-1.5 text-sm" key={region}>{region}<button type="button" onClick={() => void updateRegions(company.regions.filter((item) => item !== region))} aria-label={`Remove ${region}`}>&times;</button></span>)}</div><div className="mt-3 flex gap-2"><input className="rounded-md border border-[#9fb3c8] px-3 py-2 text-sm" placeholder="Add region" value={newRegion} onChange={(event) => setNewRegion(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void addRegion(); }} /><button className="rounded-md border border-[#006b70] px-4 py-2 text-sm font-semibold text-[#006b70]" type="button" onClick={() => void addRegion()}>Add region</button></div></div>
  </div>;
}

function CompanyContactModal({ companyId, currentContacts, onClose, onSaved }: { companyId: string; currentContacts: CompanyContact[]; onClose: () => void; onSaved: () => Promise<void> }) {
  const [tab, setTab] = useState<"new" | "existing">("new");
  const [contacts, setContacts] = useState<CompanyContact[]>([]); const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [form, setForm] = useState({ email: "", firstName: "", lastName: "", owner: "", title: "", department: "", roleInPurchase: "", phone: "", lifecycleStage: "", leadStatus: "" });
  const creating = useRef(false);
  const update = (field: keyof typeof form, value: string) => setForm((current) => ({ ...current, [field]: value }));
  useEffect(() => { if (tab !== "existing") return; setLoadingContacts(true); setError(""); void fetch(`${API_URL}/contacts`, { headers: createHeaders(createIdempotencyKey()) }).then(async (response) => { const payload = await response.json().catch(() => null); if (!response.ok) throw new Error((payload as { message?: string } | null)?.message || "Unable to load contacts"); return payload; }).then((payload: unknown) => { const value = payload as { data?: CompanyContact[]; value?: CompanyContact[] } | null; setContacts(Array.isArray(payload) ? payload : Array.isArray(value?.data) ? value.data : Array.isArray(value?.value) ? value.value : []); }).catch((loadError) => { setContacts([]); setError(loadError instanceof Error ? loadError.message : "Unable to load contacts"); }).finally(() => setLoadingContacts(false)); }, [tab]);
  const create = async (event: React.FormEvent) => { event.preventDefault(); if (creating.current) return; creating.current = true; setSaving(true); setError(""); try { const response = await fetch(`${API_URL}/contacts`, { method: "POST", headers: createHeaders(createIdempotencyKey()), body: JSON.stringify({ firstName: form.firstName, lastName: form.lastName, email: form.email, phone: form.phone, title: form.title, department: form.department, roleInPurchase: form.roleInPurchase, lifecycleStage: form.lifecycleStage, leadStatus: form.leadStatus, owner: form.owner, companyId }) }); const payload = await response.json().catch(() => null); if (!response.ok) throw new Error((payload as { message?: string } | null)?.message || "Unable to create contact"); await onSaved(); } catch (createError) { setError(createError instanceof Error ? createError.message : "Unable to create contact"); } finally { creating.current = false; setSaving(false); } };
  const [linkingIds, setLinkingIds] = useState<Set<string>>(new Set());
  const addExisting = async (id: string) => { if (linkingIds.has(id)) return; setLinkingIds((current) => new Set(current).add(id)); setError(""); try { const response = await fetch(`${API_URL}/companies/${companyId}/contacts/${id}`, { method: "POST", headers: createHeaders(createIdempotencyKey()) }); const payload = await response.json().catch(() => null); if (!response.ok) throw new Error((payload as { message?: string } | null)?.message || "Unable to link contact"); await onSaved(); } catch (linkError) { setError(linkError instanceof Error ? linkError.message : "Unable to link contact"); } finally { setLinkingIds((current) => { const next = new Set(current); next.delete(id); return next; }); } };
  const available = (Array.isArray(contacts) ? contacts : []).filter((contact) => !(currentContacts ?? []).some((current) => current.id === contact.id) && `${contact.firstName} ${contact.lastName ?? ""} ${contact.email ?? ""}`.toLowerCase().includes(search.toLowerCase()));
  return <div className="fixed inset-0 z-[90] grid place-items-center bg-[#111827]/45 p-4"><div className="max-h-[90vh] w-full max-w-[680px] overflow-auto rounded-xl bg-white shadow-2xl"><div className="flex items-center justify-between border-b border-[#dbe4ed] px-6 py-4"><h2 className="text-xl font-bold">{tab === "new" ? "Create new Contact" : "Add existing Contact"}</h2><button className="grid h-9 w-9 place-items-center rounded-md text-[#516f90] transition hover:bg-[#f1f5f9] hover:text-[#213343]" type="button" onClick={onClose} aria-label="Close"><X className="h-5 w-5" aria-hidden="true" /></button></div><div className="grid grid-cols-2 border-b border-[#dbe4ed] text-center font-semibold"><button className={`border-b-4 px-4 py-3 ${tab === "new" ? "border-[#333]" : "border-transparent"}`} type="button" onClick={() => { setTab("new"); setError(""); }}>Create new</button><button className={`border-b-4 px-4 py-3 ${tab === "existing" ? "border-[#333]" : "border-transparent"}`} type="button" onClick={() => { setTab("existing"); setError(""); }}>Add existing</button></div>{error ? <p className="mx-6 mt-4 rounded-md bg-[#fff1f0] px-3 py-2 text-sm text-[#b42318]">{error}</p> : null}{tab === "new" ? <form className="grid gap-4 p-6 sm:grid-cols-2" onSubmit={create}>{(["email", "firstName", "lastName", "owner", "title", "department", "roleInPurchase", "phone"] as const).map((field) => <label className="grid gap-1 text-sm font-semibold" key={field}>{field === "owner" ? "Contact owner" : field === "title" ? "Job title" : field === "firstName" ? "First name" : field === "lastName" ? "Last name" : field === "phone" ? "Phone number" : field === "department" ? "Department" : field === "roleInPurchase" ? "Role in purchase" : "Email"}<input className="rounded-md border border-[#cbd6e2] px-3 py-2 font-normal" required={field === "email" || field === "firstName"} type={field === "email" ? "email" : "text"} value={form[field]} onChange={(event) => update(field, event.target.value)} /></label>)}<label className="grid gap-1 text-sm font-semibold">Lifecycle stage<select className="rounded-md border border-[#cbd6e2] px-3 py-2 font-normal" value={form.lifecycleStage} onChange={(event) => update("lifecycleStage", event.target.value)}><option value="">Select stage</option><option>Subscriber</option><option>Lead</option><option>Customer</option></select></label><label className="relative grid gap-1 text-sm font-semibold">Lead status<button className="flex w-full items-center justify-between rounded-md border border-[#cbd6e2] px-4 py-3 text-left font-normal" type="button" onClick={() => setStatusOpen((open) => !open)}><span className={leadStatuses.find(([status]) => status === form.leadStatus)?.[1] ?? "text-[#516f90]"}>{form.leadStatus || "Select status"}</span><ChevronDown className="h-4 w-4 text-[#516f90]" aria-hidden="true" /></button>{statusOpen ? <div className="absolute bottom-full left-0 right-0 z-20 mb-1 max-h-48 overflow-y-auto overscroll-contain rounded-md border border-[#cbd6e2] bg-white p-1 shadow-lg">{leadStatuses.map(([status, color]) => <button className="block w-full rounded px-3 py-2 text-left text-sm hover:bg-[#f7f9fb]" type="button" key={status} onClick={() => { update("leadStatus", status); setStatusOpen(false); }}><span className={`inline-flex rounded-full px-2 py-0.5 font-semibold ${color}`}>{status}</span></button>)}</div> : null}</label><div className="flex justify-end gap-2 sm:col-span-2"><button className="rounded-md border px-4 py-2" type="button" onClick={onClose}>Cancel</button><button className="rounded-md bg-[#006b70] px-4 py-2 font-semibold text-white" disabled={saving} type="submit">{saving ? "Creating..." : "Create"}</button></div></form> : <div className="p-6"><input className="mb-4 w-full rounded-full border-2 border-[#1473e6] px-4 py-3" placeholder="Search Contacts" value={search} onChange={(event) => setSearch(event.target.value)} />{loadingContacts ? <p className="py-6 text-center text-sm text-[#516f90]">Loading contacts...</p> : available.length ? available.map((contact) => <label className="flex items-center gap-3 border-b py-3" key={contact.id}><input type="checkbox" disabled={linkingIds.has(contact.id)} onChange={() => void addExisting(contact.id)} /><span>{contact.firstName} {contact.lastName ?? ""} ({contact.email || "No email"}){contact.company?.name ? ` €” ${contact.company.name}` : ""}</span></label>) : <p className="py-6 text-center text-sm text-[#516f90]">No existing contacts available.</p>}</div>}</div></div>;
}

type CompanyPipeline = {
  id: string;
  name: string;
  stages: Array<{
    id: string;
    name: string;
    description?: string | null;
    order: number;
    color?: string | null;
    probability?: number | null;
  }>;
};

function CompanyCreateDealModal({
  company,
  onClose,
  onSaved,
}: {
  company: CompanyRecord;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const { user } = useAuth();
  const [dealName, setDealName] = useState("");
  const [dealAmount, setDealAmount] = useState("");
  const [dealCurrency, setDealCurrency] = useState("INR");
  const [companies, setCompanies] = useState<CompanyRecord[]>([]);
  const [companiesLoading, setCompaniesLoading] = useState(true);
  const [companiesError, setCompaniesError] = useState("");
  const [selectedCompanyId, setSelectedCompanyId] = useState(company.id);
  const [selectedContactId, setSelectedContactId] = useState("");
  const [pipelines, setPipelines] = useState<CompanyPipeline[]>([]);
  const [selectedPipelineId, setSelectedPipelineId] = useState("");
  const [createError, setCreateError] = useState("");

  useEffect(() => {
    let active = true;
    void Promise.all([
      fetch(`${API_URL}/companies?limit=100`, {
        headers: createHeaders(createIdempotencyKey()),
        cache: "no-store",
      }).then(async (response) => {
        const payload = await response.json().catch(() => null) as
          | { data?: CompanyRecord[] }
          | CompanyRecord[]
          | null;
        if (!response.ok) throw new Error("Unable to load companies");
        return Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.data)
            ? payload.data
            : [];
      }),
      fetch(`${API_URL}/pipelines`, {
        headers: createHeaders(createIdempotencyKey()),
        cache: "no-store",
      }).then(async (response) => {
        const payload = await response.json().catch(() => null) as
          | CompanyPipeline[]
          | null;
        if (!response.ok) throw new Error("Unable to load pipelines");
        return Array.isArray(payload) ? payload : [];
      }),
    ])
      .then(([companyRecords, pipelineRecords]) => {
        if (!active) return;
        const allCompanies =
          companyRecords.some((item) => item.id === company.id)
            ? companyRecords
            : [company, ...companyRecords];
        setCompanies(allCompanies);
        setPipelines(pipelineRecords);
        setSelectedPipelineId((current) =>
          pipelineRecords.some((item) => item.id === current)
            ? current
            : pipelineRecords[0]?.id ?? "",
        );
      })
      .catch((caught) => {
        if (!active) return;
        setCompanies([company]);
        setCompaniesError(
          caught instanceof Error ? caught.message : "Unable to load form data",
        );
      })
      .finally(() => {
        if (active) setCompaniesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [company]);

  const selectedPipeline = pipelines.find(
    (item) => item.id === selectedPipelineId,
  );

  return (
    <CreateDealModal
      error={createError}
      dealName={dealName}
      setDealName={setDealName}
      dealAmount={dealAmount}
      setDealAmount={setDealAmount}
      dealCurrency={dealCurrency}
      setDealCurrency={setDealCurrency}
      companies={companies}
      companiesLoading={companiesLoading}
      companiesError={companiesError}
      currentUserName={user?.name ?? ""}
      selectedCompanyId={selectedCompanyId}
      setSelectedCompanyId={setSelectedCompanyId}
      selectedContactId={selectedContactId}
      setSelectedContactId={setSelectedContactId}
      pipeline={selectedPipeline}
      pipelines={pipelines}
      onPipelineChange={setSelectedPipelineId}
      onCancel={onClose}
      onCreate={async (
        lineItems,
        pipelineId,
        stageId,
        companyId,
        closeDate,
      ) => {
        if (!dealName.trim()) return;
        try {
          const lineItemsTotal = lineItems.reduce(
            (total, item) => total + item.total,
            0,
          );
          const response = await fetch(`${API_URL}/deals`, {
            method: "POST",
            headers: createHeaders(createIdempotencyKey()),
            body: JSON.stringify({
              name: dealName.trim(),
              amount:
                lineItems.length > 0
                  ? lineItemsTotal
                  : dealAmount === ""
                    ? null
                    : Number(dealAmount),
              currency: dealCurrency,
              lineItems,
              pipelineId,
              stageId,
              companyId,
              closeDate,
              contactId: selectedContactId || null,
            }),
          });
          const payload = await response.json().catch(() => null) as
            | { message?: string }
            | null;
          if (!response.ok)
            throw new Error(payload?.message || "Unable to create deal");
          await onSaved();
        } catch (caught) {
          setCreateError(
            caught instanceof Error ? caught.message : "Unable to create deal",
          );
        }
      }}
    />
  );
}

function RelatedPanels({ company, onRefresh, collapsedSections, toggleSection, dealsLoading, dealsError, showToast }: { company: CompanyRecord | null; onRefresh: () => Promise<void>; collapsedSections: Record<string, boolean>; toggleSection: (title: string) => void; dealsLoading: boolean; dealsError: string; showToast: (text: string, tone?: ToastMessage["tone"]) => void }) {
  const [contactModal, setContactModal] = useState(false);
  const [dealModal, setDealModal] = useState(false);
  const [contactCards, setContactCards] = useState<CompanyContact[]>(company?.contacts ?? []);
  useEffect(() => { setContactCards(company?.contacts ?? []); }, [company?.contacts]);
  const dropContact = (from: number, to: number) => setContactCards((current) => {
    if (from === to || from < 0 || from >= current.length || to < 0 || to >= current.length) return current;
    const next = [...current];
    const [card] = next.splice(from, 1);
    if (!card) return current;
    next.splice(to, 0, card);
    return next;
  });
  return <div className="space-y-4">
          <div
            className="hidden"
            aria-label="Toggle related records"
          >
            <ChevronRight className="h-4 w-4" />
          </div>

            <CollapsiblePanel
              title={`Contacts (${company?.contacts.length ?? 0})`}
              action={<button className="rounded-md border border-[#cbd6e2] px-4 py-2" type="button" onClick={() => setContactModal(true)}>+ Add</button>}
              icon={<UsersRound className="h-4 w-4" />}
              collapsed={collapsedSections["Contacts (2)"]}
              onToggle={() => toggleSection("Contacts (2)")}
            >
              <div className="space-y-3">
                {contactCards.map((contact, contactIndex) => (
                  <div className="rounded-lg border border-[#dbe4ed] p-3" draggable key={contact.id || `contact-${contactIndex}`} onDragStart={(event) => event.dataTransfer.setData("contact-index", String(contactIndex))} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const dragged = event.dataTransfer.getData("contact-index"); if (!/^\d+$/.test(dragged)) return; dropContact(Number(dragged), contactIndex); }}>
                    <div className="flex gap-3">
                      <span className="grid h-10 w-10 place-items-center rounded-full bg-[#fff1eb] font-bold text-[#9b4a24]">{contactInitials(contact)}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-bold">{contactDisplayName(contact)}</p>
                            <p className="text-xs text-[#516f90]">{contact.title || "No job title"}</p><div className="mt-2 flex flex-wrap gap-1.5 text-[11px]"><span className="rounded-full bg-[#eef2ff] px-2 py-1 font-semibold text-[#40558d]">Department: {repairContactText(contact.department) || "Not set"}</span><span className="rounded-full bg-[#f3f0ff] px-2 py-1 font-semibold text-[#68459a]">Role in purchase: {repairContactText(contact.roleInPurchase) || "Not set"}</span></div>
                            <div className="mt-2 flex flex-wrap gap-1.5"><span className="rounded-full bg-[#eef6f6] px-2 py-0.5 text-[11px] font-semibold text-[#006b70]">{contact.lifecycleStage || "No lifecycle stage"}</span><span className="rounded-full bg-[#fff1eb] px-2 py-0.5 text-[11px] font-semibold text-[#9b4a24]">{contact.leadStatus || "No lead status"}</span><span className="rounded-full bg-[#f2f5f8] px-2 py-0.5 text-[11px] font-semibold text-[#516f90]">{contact.owner?.name || "No owner"}</span></div>
                          </div>
                          <div className="flex items-center gap-1"><span className="cursor-grab rounded p-1 text-[#516f90]" title="Drag to reorder"><GripVertical className="h-4 w-4" /></span><details className="relative"><summary className="cursor-pointer list-none rounded p-1 text-[#516f90] hover:bg-[#f1f5f9]"><Ellipsis className="h-4 w-4" /></summary><div className="absolute right-0 top-8 z-20 w-40 rounded-lg border border-[#dbe4ed] bg-white p-1 text-xs shadow-lg"><button className="block w-full rounded px-3 py-2 text-left hover:bg-[#f7f9fb]" type="button" onClick={async () => { if (!window.confirm(`Unlink ${contact.firstName} ${contact.lastName ?? ""} from this company?`)) return; const response = await fetch(`${API_URL}/companies/${company?.id}/contacts/${contact.id}`, { method: "DELETE", headers: createHeaders(createIdempotencyKey()) }); if (response.ok) await onRefresh(); }}>Unlink contact</button><button className="block w-full rounded px-3 py-2 text-left text-red-700 hover:bg-[#fff1eb]" type="button" onClick={async () => { if (window.confirm("Delete this contact permanently?")) { await fetch(`${API_URL}/contacts/${contact.id}`, { method: "DELETE", headers: createHeaders(createIdempotencyKey()) }); await onRefresh(); } }}>Delete contact</button></div></details></div>
                        </div>
                        <p className="mt-3 flex items-center gap-2 text-xs text-[#213343]">
                          <Mail className="h-3.5 w-3.5 text-[#516f90]" />
                          <span className="truncate">{contact.email || "No email"}</span>
                          <Copy className="h-3.5 w-3.5 text-[#516f90]" />
                        </p>
                        <p className="mt-2 flex items-center gap-2 text-xs text-[#516f90]">
                          <Phone className="h-3.5 w-3.5" />
                          {contact.phone || "No phone"}
                        </p>
                        <button className="mt-3 w-full rounded-md border border-[#dbe4ed] px-3 py-2 text-sm font-semibold">View full contact</button>
                      </div>
                    </div>
                  </div>
                ))}
                {!company?.contacts.length ? <p className="rounded-lg bg-[#f7f9fb] p-5 text-center text-sm text-[#516f90]">No contacts added to this company yet.</p> : null}
              </div>
              <a className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#f75c2f]" href="#">
                View all associated contacts
                <ChevronRight className="h-4 w-4" />
              </a>
            </CollapsiblePanel>
            {contactModal && company ? <CompanyContactModal companyId={company.id} currentContacts={company.contacts} onClose={() => setContactModal(false)} onSaved={async () => { setContactModal(false); await onRefresh(); }} /> : null}

            <CollapsiblePanel
              title={`Leads (${company?.deals?.length ?? 0})`}
              action={<button className="rounded-md border border-[#cbd6e2] px-4 py-2" type="button" onClick={() => setDealModal(true)}>+ Add</button>}
              icon={<BriefcaseBusiness className="h-4 w-4" />}
              collapsed={collapsedSections[`Leads (${company?.deals?.length ?? 0})`]}
              onToggle={() => toggleSection(`Leads (${company?.deals?.length ?? 0})`)}
            >
              {dealsLoading ? <div className="rounded-lg bg-[#f7f9fb] p-6 text-center"><p className="text-sm text-[#516f90]">Loading associated leads...</p></div> : dealsError && !company?.deals?.length ? <div className="rounded-lg bg-[#fff1f0] p-6 text-center"><p className="text-sm text-[#b42318]">{dealsError}</p></div> : company?.deals?.length ? <div className="space-y-3">{company.deals.map((deal) => <Link className="block rounded-xl border border-[#dbe4ed] bg-white p-4 transition hover:border-[#007a8a] hover:shadow-sm" href={`/deals?companyId=${encodeURIComponent(company?.id ?? "")}`} key={deal.id}><div className="flex items-start justify-between gap-3"><p className="font-bold text-[#007a8a]">{deal.name}</p><span className="shrink-0 rounded-full bg-[#e8f5e9] px-2.5 py-1 text-xs font-semibold text-[#287d42]">{deal.stage || "No stage"}</span></div><div className="mt-3 grid gap-1.5 text-sm text-[#516f90]"><p>Amount: <span className="font-semibold text-[#213343]">{deal.amount == null ? "--" : new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(Number(deal.amount))}</span></p><p>Close date: <span className="font-semibold text-[#213343]">{deal.closeDate ? new Date(deal.closeDate).toLocaleDateString() : "No close date"}</span></p>{deal.contact ? <p>Contact: <span className="font-semibold text-[#213343]">{deal.contact.firstName} {deal.contact.lastName ?? ""}</span></p> : null}</div><span className="mt-3 inline-flex rounded-full bg-[#edf0f2] px-3 py-1 text-xs text-[#516f90]">Deal with {deal.company?.name ?? company.name}</span></Link>)}</div> : <div className="rounded-lg bg-[#f7f9fb] p-6 text-center">
                <BriefcaseBusiness className="mx-auto h-9 w-9 text-[#7c98b6]" />
                <p className="mt-3 text-sm font-bold">No deals yet</p>
                <p className="mt-1 text-xs text-[#516f90]">Create a deal to track this company&apos;s opportunities.</p>
                <button className="mt-4 rounded-md bg-[#ff5c35] px-4 py-2 text-sm font-bold text-white" type="button" onClick={() => setDealModal(true)}>Create deal</button>
              </div>}
              {company ? <Link className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#007a8a]" href={`/deals?companyId=${encodeURIComponent(company.id)}`}>View all associated Leads <ExternalLink className="h-4 w-4" /></Link> : null}
            </CollapsiblePanel>
            {dealModal && company ? <CompanyCreateDealModal company={company} onClose={() => setDealModal(false)} onSaved={async () => { setDealModal(false); await onRefresh(); }} /> : null}

            <CollapsiblePanel
              title="Tickets (0)"
              action={<AddButton />}
              icon={<Ticket className="h-4 w-4" />}
              settings
              collapsed={collapsedSections["Tickets (0)"]}
              onToggle={() => toggleSection("Tickets (0)")}
            >
              <RightEmptyState text="Track the customer requests associated with this record." />
            </CollapsiblePanel>

            <CollapsiblePanel
              title="Payments (0)"
              action={<AddButton />}
              icon={<BriefcaseBusiness className="h-4 w-4" />}
              settings
              collapsed={collapsedSections["Payments (0)"]}
              onToggle={() => toggleSection("Payments (0)")}
            >
              <p className="text-base leading-8 text-[#213343]">
                Track payments associated with this record. A payment is created when a customer pays or a recurring payment is processed through CRM.
              </p>
              <button className="mx-auto mt-5 block rounded-full border border-[#9fb3c8] px-5 py-2 text-sm font-semibold">Set up payments</button>
            </CollapsiblePanel>

            <AttachmentsPanel
              companyId={company?.id ?? null}
              collapsed={collapsedSections.Attachments}
              onToggle={() => toggleSection("Attachments")}
              showToast={showToast}
            />
          </div>;
}

function CollapsiblePanel({
  title,
  children,
  action,
  icon,
  settings,
  collapsed,
  onToggle
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  icon?: React.ReactNode;
  settings?: boolean;
  collapsed?: boolean;
  onToggle: () => void;
}) {
  return (
    <section className="rounded-2xl border border-[#d0d7de] bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <button className="flex min-w-0 items-center gap-2 text-left font-bold text-[#213343]" onClick={onToggle} type="button">
          <ChevronDown className={`h-4 w-4 shrink-0 transition ${collapsed ? "-rotate-90" : ""}`} />
          {icon}
          <span className="truncate text-lg">{title}</span>
        </button>
        <div className="flex shrink-0 items-center gap-3">
          {action}
          {settings ? (
            <button className="grid h-8 w-8 place-items-center rounded-full border border-[#9fb3c8]" aria-label={`${title} settings`}>
              <Settings className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </div>
      {collapsed ? null : children}
    </section>
  );
}

function RightEmptyState({ text }: { text: string }) {
  return (
    <div className="py-5 text-center">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#eef5fb] text-[#7c98b6]">
        <Search className="h-7 w-7" />
      </div>
      <p className="mx-auto mt-4 max-w-[220px] text-base leading-8 text-[#213343]">{text}</p>
    </div>
  );
}

function PlaceholderTab({ title }: { title: string }) {
  return (
    <section className="rounded-lg border border-[#dbe4ed] bg-white p-8 text-center shadow-sm">
      <h2 className="text-lg font-bold text-[#213343]">{title}</h2>
      <p className="mt-2 text-sm text-[#516f90]">This workspace is ready for the next CRM module.</p>
    </section>
  );
}

/** A searchable owner dropdown; the list of users can be long. */
function OwnerPicker({ value, options, onChange, placeholder = "Select an owner" }: { value: string; options: Array<{ id: string; name: string }>; onChange: (id: string) => void; placeholder?: string }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const boxRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!open) return;
    searchRef.current?.focus();
    const closeOnOutsideClick = (event: MouseEvent) => { if (boxRef.current && !boxRef.current.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [open]);
  const selected = options.find((option) => option.id === value);
  const term = query.trim().toLowerCase();
  const matches = term ? options.filter((option) => option.name.toLowerCase().includes(term)) : options;
  const choose = (id: string) => { onChange(id); setOpen(false); setQuery(""); };
  return <div className="relative" ref={boxRef}
    onKeyDown={(event) => { if (event.key === "Escape" && open) { event.preventDefault(); event.stopPropagation(); setOpen(false); setQuery(""); } }}>
    <button type="button" className="mt-1 flex w-full items-center justify-between gap-2 rounded-md border border-[#cbd6e2] bg-white px-3 py-2 text-left text-sm font-normal text-[#213343]" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((current) => !current)}>
      <span className={selected ? "" : "text-[#8293a6]"}>{selected?.name ?? placeholder}</span>
      <ChevronDown className={`h-4 w-4 shrink-0 text-[#516f90] transition ${open ? "rotate-180" : ""}`} />
    </button>
    {open ? <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-md border border-[#cbd6e2] bg-white shadow-lg">
      <label className="flex items-center gap-2 border-b border-[#e7edf3] px-3 py-2">
        <Search className="h-4 w-4 shrink-0 text-[#516f90]" />
        <input ref={searchRef} className="min-w-0 flex-1 bg-transparent text-sm font-normal text-[#213343] outline-none" placeholder="Search people" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <ul className="max-h-52 overflow-y-auto py-1" role="listbox">
        {matches.length ? matches.map((option) => <li key={option.id} role="option" aria-selected={option.id === value}>
          <button type="button" className={`block w-full px-3 py-2 text-left text-sm font-normal ${option.id === value ? "bg-[#eef6f6] font-semibold text-[#006b70]" : "text-[#213343] hover:bg-[#f7f9fb]"}`} onClick={() => choose(option.id)}>{option.name}</button>
        </li>) : <li className="px-3 py-3 text-sm text-[#8293a6]">No people match &quot;{query.trim()}&quot;.</li>}
      </ul>
    </div> : null}
  </div>;
}

function CreateNoteModal({ company, users, currentUserId, currentUserName, note, onClose, onSaved }: { company: CompanyRecord; users: Array<{ id: string; name: string }>; currentUserId?: string; currentUserName?: string; note?: CompanyNote | null; onClose: () => void; onSaved: () => Promise<void> }) {
  const editorRef = useRef<HTMLDivElement>(null);
  const selectionRef = useRef<Range | null>(null);
  const editing = Boolean(note);
  const [title, setTitle] = useState(note?.title ?? "");
  const [body, setBody] = useState(note?.body ?? "");
  // The editor is uncontrolled, so an existing note's HTML is written in once.
  useEffect(() => { if (editorRef.current && note?.body) editorRef.current.innerHTML = note.body; }, [note?.id]);
  const existingFollowUp = note?.followUpTasks?.find((task) => !task.doneAt) ?? null;
  const [followUp, setFollowUp] = useState(Boolean(existingFollowUp));
  const [followUpType, setFollowUpType] = useState(() => { const stored = String(existingFollowUp?.taskType ?? "").toUpperCase(); return stored === "CALL" || stored === "EMAIL" ? stored : "TASK"; });
  const [followUpTitle, setFollowUpTitle] = useState(existingFollowUp?.title ?? note?.title ?? "");
  // While the follow-up title is untouched it mirrors the note title.
  const followUpTitleEdited = useRef(Boolean(existingFollowUp));
  // A follow-up task is only visible to its assignee, so it always starts
  // owned by whoever is writing the note rather than by nobody.
  const [ownerId, setOwnerId] = useState(existingFollowUp?.assignee?.id || currentUserId || users[0]?.id || "");
  // /users can come back empty for some roles; without this the signed-in
  // person would have no option to match and the field would look unset.
  const ownerOptions = [
    ...(currentUserId ? [{ id: currentUserId, name: `${currentUserName || "You"} (you)` }] : []),
    ...(existingFollowUp?.assignee && existingFollowUp.assignee.id !== currentUserId ? [existingFollowUp.assignee] : []),
    ...users.filter((entry) => entry.id !== currentUserId && entry.id !== existingFollowUp?.assignee?.id),
  ];
  const [dueAt, setDueAt] = useState(() => toLocalDateTimeInput(existingFollowUp?.dueAt) || currentLocalDateTimeInput(2 * 86400000));
  // An existing follow-up may already be overdue, so only a date the person
  // changes has to be in the future.
  const initialDueAt = useRef(toLocalDateTimeInput(existingFollowUp?.dueAt));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [activeFormat, setActiveFormat] = useState({ bold: false, italic: false, underline: false, strikeThrough: false, insertUnorderedList: false, insertOrderedList: false, blockquote: false });
  useEffect(() => { const onKey = (event: KeyboardEvent) => { if (event.key === "Escape" && !saving) onClose(); }; document.addEventListener("keydown", onKey); return () => document.removeEventListener("keydown", onKey); }, [onClose, saving]);
  const rememberSelection = () => { const selection = window.getSelection(); if (selection?.rangeCount && editorRef.current?.contains(selection.anchorNode)) selectionRef.current = selection.getRangeAt(0).cloneRange(); };
  const refreshFormat = () => {
    try {
      setActiveFormat({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        underline: document.queryCommandState("underline"),
        strikeThrough: document.queryCommandState("strikeThrough"),
        insertUnorderedList: document.queryCommandState("insertUnorderedList"),
        insertOrderedList: document.queryCommandState("insertOrderedList"),
        blockquote: document.queryCommandValue("formatBlock").toLowerCase() === "blockquote",
      });
    } catch {
      // Unsupported in this browser; leave previous state as-is.
    }
    rememberSelection();
  };
  const applyFormat = (command: string, value?: string) => {
    editorRef.current?.focus();
    const selection = window.getSelection();
    if (selectionRef.current && selection) { selection.removeAllRanges(); selection.addRange(selectionRef.current); }
    try {
      if (command === "link") {
        const url = window.prompt("Link URL", "https://");
        if (!url) return;
        document.execCommand("createLink", false, url);
      } else {
        document.execCommand(command, false, value);
      }
    } catch {
      // Unsupported browser commands are ignored.
    }
    if (editorRef.current) setBody(editorRef.current.innerHTML);
    refreshFormat();
  };
  const isFormatActive = (command: string, value?: string) => command === "formatBlock" ? (value === "blockquote" ? activeFormat.blockquote : false) : command in activeFormat ? activeFormat[command as keyof typeof activeFormat] : false;
  const plainBody = body.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
  const followUpTypeLabels: Record<string, string> = { TASK: "To-do", CALL: "Call", EMAIL: "Email" };
  const presets = [{ label: "In 2 business days", days: 2 }, { label: "In 3 business days", days: 3 }, { label: "In 1 week", days: 5 }, { label: "In 2 weeks", days: 10 }, { label: "In 1 month", days: 22 }];
  // Presets keep the time of day already chosen and are written in local time,
  // so the chip's date and the datetime field can never disagree.
  const presetValue = (days: number) => {
    const chosen = dueAt ? new Date(dueAt) : null;
    const base = chosen && !Number.isNaN(chosen.getTime()) ? chosen : new Date();
    const date = new Date();
    date.setHours(base.getHours(), base.getMinutes(), 0, 0);
    let added = 0;
    while (added < days) { date.setDate(date.getDate() + 1); if (date.getDay() !== 0 && date.getDay() !== 6) added++; }
    return toLocalDateTimeInput(date.toISOString());
  };
  const presetOptions = presets.map((preset) => ({ ...preset, value: presetValue(preset.days) }));
  const dueDate = dueAt ? new Date(dueAt) : null;
  const dueValid = Boolean(dueDate && !Number.isNaN(dueDate.getTime()));
  const dueInFuture = dueValid && (dueDate as Date).getTime() > Date.now();
  const dueUnchanged = Boolean(initialDueAt.current) && dueAt === initialDueAt.current;
  const followUpError = !followUp ? "" : !dueValid ? "Pick a follow-up date and time" : !dueInFuture && !dueUnchanged ? "The follow-up must be in the future" : !ownerId ? "Choose who the follow-up is assigned to" : "";
  const ownerName = users.find((entry) => entry.id === ownerId)?.name ?? "";
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!plainBody) { setError("Note content is required"); return; }
    if (followUpError) { setError(followUpError); return; }
    setSaving(true); setError("");
    try {
      const response = await fetch(`${API_URL}/notes${editing ? `/${note?.id}` : ""}`, {
        method: editing ? "PATCH" : "POST",
        headers: createHeaders(createIdempotencyKey()),
        body: JSON.stringify({
          title, body,
          ...(editing ? {} : { companyId: company.id }),
          // When editing, an unchecked box is sent too: it clears an open follow-up.
          followUp: followUp
            ? { enabled: true, title: followUpTitle.trim() || title.trim() || plainBody.slice(0, 80), type: followUpType, dueAt: localDateTimeToIso(dueAt), ownerId: ownerId || undefined }
            : editing ? { enabled: false } : undefined
        })
      });
      if (!response.ok) { const payload = await response.json().catch(() => null) as { message?: string } | null; throw new Error([payload?.message].flat().filter(Boolean).join(", ") || `Unable to ${editing ? "save" : "create"} note`); }
      await onSaved();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : `Unable to ${editing ? "save" : "create"} note`);
    } finally { setSaving(false); }
  };
  return <div className="fixed inset-0 z-[110] grid place-items-center bg-[#111827]/45 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) onClose(); }}><form className="flex max-h-[92vh] w-full max-w-[850px] flex-col overflow-hidden rounded-xl bg-white shadow-2xl" onSubmit={submit}><div className="flex items-center justify-between border-b border-[#dbe4ed] px-5 py-4"><h2 className="text-lg font-bold text-[#213343]">{editing ? "Edit note" : "Create note"}</h2><button type="button" aria-label="Close" onClick={onClose}><X className="h-5 w-5" /></button></div><div className="min-h-0 flex-1 overflow-y-auto p-5"><div className="grid gap-3 sm:grid-cols-2"><label className="text-xs font-semibold text-[#8293a6]">Note title<input className="mt-1 w-full rounded-md border border-[#cbd6e2] px-3 py-2 text-sm font-normal text-[#213343]" placeholder="Enter a note title" value={title} onChange={(event) => { setTitle(event.target.value); if (!followUpTitleEdited.current) setFollowUpTitle(event.target.value); }} /></label><label className="text-xs font-semibold text-[#8293a6]">Account<input className="mt-1 w-full rounded-md border border-[#cbd6e2] bg-[#f7f9fb] px-3 py-2 text-sm font-normal text-[#213343]" value={company.name} readOnly /></label></div><label className="mt-4 block text-xs font-semibold text-[#8293a6]">Note<div className="mt-1 overflow-hidden rounded-md border border-[#cbd6e2]"><div className="flex flex-wrap gap-1 border-b border-[#dbe4ed] bg-[#f7f9fb] p-2">{[["Paragraph", "formatBlock", "p"], ["B", "bold"], ["I", "italic"], ["U", "underline"], ["S", "strikeThrough"], ["\u2022 List", "insertUnorderedList"], ["1. List", "insertOrderedList"], ["Quote", "formatBlock", "blockquote"], ["Link", "link"]].map(([label, command, value]) => <button key={`${label}-${command}`} type="button" className={`rounded px-2 py-1 text-xs font-semibold ${isFormatActive(command, value) ? "bg-[#007a8a] text-white" : "text-[#213343] hover:bg-white"}`} aria-pressed={isFormatActive(command, value)} aria-label={label} onClick={() => applyFormat(command, value)}>{label}</button>)}</div><div ref={editorRef} contentEditable suppressContentEditableWarning role="textbox" aria-label="Note content" data-placeholder="Start typing your company notes..." className="min-h-40 p-4 text-sm font-normal text-[#213343] outline-none empty:before:text-[#9aaabd] empty:before:content-[attr(data-placeholder)]" onInput={(event) => setBody(event.currentTarget.innerHTML)} onFocus={refreshFormat} onMouseUp={refreshFormat} onKeyUp={refreshFormat} /></div></label><p className="mt-2 text-[11px] text-[#8293a6]">Write paragraphs, bullet points, numbered lists, or a mix of formats.</p><label className="mt-5 flex items-center gap-2 border-t border-[#e7edf3] pt-4 text-sm text-[#213343]"><input type="checkbox" checked={followUp} onChange={(event) => setFollowUp(event.target.checked)} />{editing ? (existingFollowUp ? "Follow-up activity" : "Create a follow-up activity") : "Create a follow-up activity"}</label>{existingFollowUp && !followUp ? <p className="mt-2 text-xs font-semibold text-[#b02a37]">Saving now will remove the scheduled follow-up task.</p> : null}{followUp ? <div className="mt-3 space-y-4 rounded-lg border border-[#dbe4ed] bg-[#f7f9fb] p-4"><div className="grid gap-3 sm:grid-cols-2"><label className="text-xs font-semibold text-[#516f90]">Activity type<select className="mt-1 w-full rounded-md border border-[#cbd6e2] bg-white px-2 py-2 text-sm font-normal text-[#213343]" value={followUpType} onChange={(event) => setFollowUpType(event.target.value)}><option value="TASK">To-do</option><option value="CALL">Call</option><option value="EMAIL">Email</option></select></label><div className="text-xs font-semibold text-[#516f90]"><span>Assigned to</span><OwnerPicker value={ownerId} options={ownerOptions} onChange={setOwnerId} /></div></div><label className="block text-xs font-semibold text-[#516f90]">Follow-up title<input className="mt-1 w-full rounded-md border border-[#cbd6e2] bg-white px-3 py-2 text-sm font-normal text-[#213343]" placeholder="What is the follow-up about?" value={followUpTitle} onChange={(event) => { followUpTitleEdited.current = true; setFollowUpTitle(event.target.value); }} /></label><div><p className="text-xs font-semibold text-[#516f90]">Follow-up date and time</p><div className="mt-2 flex flex-wrap gap-2">{presetOptions.map((preset) => <button type="button" key={preset.label} aria-pressed={dueAt === preset.value} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${dueAt === preset.value ? "border-[#006b70] bg-[#006b70] text-white" : "border-[#cbd6e2] bg-white text-[#213343] hover:border-[#006b70]"}`} onClick={() => setDueAt(preset.value)}>{preset.label} ({new Date(preset.value).toLocaleDateString()})</button>)}</div><input className="mt-2 w-full rounded-md border border-[#cbd6e2] bg-white px-3 py-2 text-sm text-[#213343] sm:w-64" type="datetime-local" value={dueAt} onChange={(event) => setDueAt(event.target.value)} /></div>{followUpError ? <p className="text-xs font-semibold text-[#dc2626]">{followUpError}</p> : <p className="text-xs text-[#516f90]">A <strong>{followUpTypeLabels[followUpType] ?? "To-do"}</strong> task{ownerName ? ` for ${ownerName}` : ""} will be {existingFollowUp ? "updated" : "created"} for {company.name}, due {(dueDate as Date).toLocaleString([], { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" })}. It appears on the Tasks tab and under {followUpTypeLabels[followUpType] === "Call" ? "Calls" : followUpTypeLabels[followUpType] === "Email" ? "Emails" : "Tasks"}.</p>}</div> : null}{error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}</div><div className="flex justify-end gap-3 border-t border-[#dbe4ed] px-5 py-4"><button type="button" className="rounded-md border border-[#cbd6e2] px-4 py-2 text-sm" onClick={onClose}>Cancel</button><button type="submit" disabled={saving} className="rounded-md bg-[#007a83] px-5 py-2 text-sm font-semibold text-white">{saving ? (editing ? "Saving..." : "Creating...") : editing ? "Save note" : "Create note"}</button></div></form></div>;
}

function CompanyHeader({ compact, company, companies, users, onRefresh, onOpenMeeting, onOpenCall, onOpenTask, onOpenNote, onAccountInformationExpandedChange }: { compact: boolean; company: CompanyRecord | null; companies: CompanyRecord[]; users: Array<{ id: string; name: string }>; onRefresh: () => Promise<void>; onOpenMeeting: () => void; onOpenCall: () => void; onOpenTask: () => void; onOpenNote: () => void; onAccountInformationExpandedChange: (expanded: boolean) => void }) {
  const companyName = company?.name ?? "Loading account...";
  const website = company?.website?.replace(/^https?:\/\//, "") ?? "No website";
  const websiteHref = company?.website ? (/^https?:\/\//i.test(company.website) ? company.website : `https://${company.website}`) : null;
  const isSubCompany = Boolean(company?.parentCompany);
  const hierarchyOptions = company?.parentCompany
    ? companies.filter((item) => item.parentCompanyId === company.parentCompany?.id).sort((left, right) => left.name.localeCompare(right.name))
    : (company?.subCompanies ?? []).slice().sort((left, right) => left.name.localeCompare(right.name));
  const switchCompany = (id: string) => {
    if (id && id !== company?.id) window.location.assign(`/companies/${id}`);
  };
  return (
    <>
      <RecordDetailHeader compact={compact} sticky={false}>
        <div className="hidden">
          <Link className="inline-flex items-center gap-2 text-sm font-bold text-[#343a40]" href="/">
            <ChevronLeft className="h-4 w-4" />
            Accounts
          </Link>
          <button className="inline-flex items-center gap-1 text-sm font-bold">
            Actions
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
        <div className={`relative flex flex-col gap-3 px-5 py-4 lg:flex-row lg:items-start lg:justify-between ${compact ? "min-h-[76px]" : "min-h-[106px]"}`}>
          <div className="flex shrink-0 items-start gap-3 lg:order-3 lg:ml-auto">
            <button className="hidden items-center gap-2 rounded-md border border-[#cbd6e2] px-4 py-2 text-sm font-bold lg:inline-flex">Actions <ChevronDown className="h-4 w-4" /></button>
            <div className="grid grid-cols-6 gap-2 text-center text-[11px]">
              {[["Note", MessageSquarePlus], ["Email", Mail], ["Call", Phone], ["Task", Target], ["Meeting", CalendarDays], ["More", Ellipsis]].map(([label, Icon]) => <button className="min-w-0 text-center" key={label as string} type="button" onClick={label === "Meeting" ? onOpenMeeting : label === "Call" ? onOpenCall : label === "Task" ? onOpenTask : label === "Note" ? onOpenNote : undefined}><span className="mx-auto grid h-9 w-9 place-items-center rounded-full border border-[#9fb3c8]"><Icon className="h-4 w-4" /></span><span className="mt-1 block truncate">{label as string}</span></button>)}
            </div>
          </div>
          <div className="flex min-w-0 items-center gap-3 lg:order-1">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#fff0e9] text-2xl font-black text-[#ff5c35]">{companyName[0]?.toUpperCase() ?? "C"}</span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-[#111827]">{companyName}</h1>
                <span className="rounded-full bg-[#f3f6f9] px-2.5 py-1 text-xs font-semibold text-[#516f90]">Account ID: {company?.accountNumber ?? "--"}</span>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${isSubCompany ? "bg-[#f2f5f8] text-[#516f90]" : "bg-[#eef6ff] text-[#2563b8]"}`}>
                  {isSubCompany ? "Sub-unit" : "Head Office"}
                </span>
              </div>
              {company?.parentCompany ? (
                <Link className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#516f90]" href={`/companies/${company.parentCompany.id}`}>
                  <span>Head Office:</span>
                  <span className="rounded-full bg-[#f7f9fb] px-2.5 py-1 text-[#007a8a] hover:bg-[#eef6f6]">{company.parentCompany.name}</span>
                </Link>
              ) : null}
              {hierarchyOptions.length ? (
                <label className="mt-2 inline-flex items-center gap-2 text-xs font-semibold text-[#516f90]">
                  <span>{isSubCompany ? "Sub-units" : "Switch to sub-unit"}</span>
                  <select className="max-w-[220px] rounded-md border border-[#cbd6e2] bg-white px-2 py-1 text-xs font-semibold text-[#213343]" value={company?.id ?? ""} onChange={(event) => switchCompany(event.target.value)} aria-label="Switch account">
                    {company ? <option value={company.id}>{isSubCompany ? company.name : "This account"}</option> : null}
                    {hierarchyOptions.filter((item) => item.id !== company?.id).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                  </select>
                </label>
              ) : null}
              <div className="mt-2 flex max-w-full flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-[#516f90]">
                <span className="inline-flex items-center gap-1 whitespace-nowrap"><span>Created by:</span><span className="text-[#213343]">{company?.createdBy?.name || "Creator unavailable"}</span></span>
                <span className="inline-flex items-center gap-1 whitespace-nowrap"><span>Created date:</span><span className="text-[#213343]">{company?.createdAt ? new Date(company.createdAt).toLocaleDateString() : "--"}</span></span>
                <span className="inline-flex items-center gap-1 whitespace-nowrap"><span>Last modified by:</span><span className="text-[#213343]">{company?.lastModifiedBy?.name || "Automatically recorded"}</span></span>
                <span className="inline-flex items-center gap-1 whitespace-nowrap"><span>Last modified date:</span><span className="text-[#213343]">{company?.updatedAt ? new Date(company.updatedAt).toLocaleDateString() : "--"}</span></span>
              </div>
            </div>
          </div>
          <div className={`mt-1 flex items-center gap-2 text-sm font-bold text-[#007a8a] lg:order-2 ${compact ? "hidden" : ""}`}>
            {websiteHref ? <a className="inline-flex items-center gap-1 hover:underline" href={websiteHref} target="_blank" rel="noreferrer noopener">{website}<ExternalLink className="h-3.5 w-3.5" /></a> : <><span>{website}</span><ExternalLink className="h-3.5 w-3.5" /></>}
            <Copy className="h-3.5 w-3.5 text-[#516f90]" />
          </div>
          <div className="hidden">
            {[
              ["Note", MessageSquarePlus],
              ["Email", Mail],
              ["Call", Phone],
              ["Task", Target],
              ["Meeting", CalendarDays],
              ["More", Ellipsis]
            ].map(([label, Icon]) => (
              <button className="min-w-0" key={label as string} type="button">
                <span className="mx-auto grid h-9 w-9 place-items-center rounded-full border border-[#9fb3c8]">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="mt-1 block truncate">{label as string}</span>
              </button>
            ))}
          </div>
        </div>
      {compact ? null : <CompanyInformationPanel company={company} users={users} onRefresh={onRefresh} onExpandedChange={onAccountInformationExpandedChange} />}
      </RecordDetailHeader>
    </>
  );
}

type OverviewRecordItem = { id: string; title: string; subtitle?: string | null; owner?: string | null; date?: string | null; status?: string | null };
type OverviewRecordGroup = { count: number; items: OverviewRecordItem[]; unsupported?: boolean };
type OverviewRecordKey = "contacts" | "deals" | "tasks" | "meetings" | "notes" | "calls" | "emails" | "files";
type CompanyOverview = {
  metrics: { deals: number; contacts: number; openTasks: number; meetings: number };
  deals: {
    openCount: number;
    openValue: number;
    wonCount: number;
    wonValue: number;
    lostCount: number;
    lostValue: number;
    open: Array<{ id: string; name: string; stage: string; pipeline: string; amount: number | null; closeDate: string | null; owner: { id: string; name: string } | null }>;
  };
  overdueTasks: Array<{ id: string; title: string; dueAt: string | null; priority: string | null; status: string; taskType: string | null; assignee: { id: string; name: string } | null }>;
  upcomingMeetings: Array<{ id: string; name: string; activityAt: string; type: string | null; location: string | null; owner: { id: string; name: string } | null }>;
  records: Record<OverviewRecordKey, OverviewRecordGroup>;
  activity: CompanyActivityEvent[];
};

const overviewMoney = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const overviewDate = (value?: string | null) => value ? new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "No date";
const overviewDateTime = (value?: string | null) => value ? new Date(value).toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "No date";
const overviewPriority = (priority?: string | null) => ({ LOW: "bg-[#eaf3ff] text-[#1683ff]", MEDIUM: "bg-[#fff5df] text-[#a06400]", HIGH: "bg-[#fff1eb] text-[#c2410c]", URGENT: "bg-[#fdeced] text-[#b02a37]" }[priority || ""] || "bg-[#eef3f8] text-[#516f90]");

function OverviewMetricTile({ label, value, icon, href, onClick }: { label: string; value: number; icon: React.ReactNode; href?: string; onClick?: () => void }) {
  const className = "flex items-center gap-3 rounded-xl border border-[#dbe4ed] bg-white p-4 text-left shadow-sm transition hover:border-[#007a8a] hover:shadow";
  const body = (
    <>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#eef6f6] text-[#007a8a]">{icon}</span>
      <span className="min-w-0">
        <span className="block text-2xl font-bold leading-tight text-[#213343]">{value}</span>
        <span className="block truncate text-[11px] font-semibold uppercase tracking-wide text-[#516f90]">{label}</span>
      </span>
    </>
  );
  if (href) return <Link className={className} href={href}>{body}</Link>;
  return <button className={className} type="button" onClick={onClick}>{body}</button>;
}

function OverviewCardShell({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-[#dbe4ed] bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-bold text-[#213343]">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

function OverviewSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading account overview">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((tile) => <div className="h-[74px] animate-pulse rounded-xl border border-[#dbe4ed] bg-[#f1f5f9]" key={tile} />)}
      </div>
      <div className="h-[86px] animate-pulse rounded-xl border border-[#dbe4ed] bg-[#f1f5f9]" />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          <div className="h-[280px] animate-pulse rounded-xl border border-[#dbe4ed] bg-[#f1f5f9]" />
          <div className="h-[220px] animate-pulse rounded-xl border border-[#dbe4ed] bg-[#f1f5f9]" />
        </div>
        <div className="space-y-4">
          <div className="h-[200px] animate-pulse rounded-xl border border-[#dbe4ed] bg-[#f1f5f9]" />
          <div className="h-[220px] animate-pulse rounded-xl border border-[#dbe4ed] bg-[#f1f5f9]" />
        </div>
      </div>
    </div>
  );
}

function OverviewWorkspace({
  company,
  overview,
  loading,
  error,
  onReload,
  onRefresh,
  onOpenNote,
  onOpenTask,
  onOpenMeeting,
  onOpenCall,
  onOpenActivities,
  onOpenTab
}: {
  company: CompanyRecord | null;
  overview: CompanyOverview | null;
  loading: boolean;
  error: string;
  onReload: () => void;
  onRefresh: () => Promise<void>;
  onOpenNote: () => void;
  onOpenTask: () => void;
  onOpenMeeting: () => void;
  onOpenCall: () => void;
  onOpenActivities: (filter?: string) => void;
  onOpenTab: (tab: string) => void;
}) {
  const [contactModal, setContactModal] = useState(false);
  const [dealModal, setDealModal] = useState(false);
  const [completingId, setCompletingId] = useState("");
  const [actionError, setActionError] = useState("");
  const companyId = company?.id ?? "";
  const dealsHref = `/deals?companyId=${encodeURIComponent(companyId)}`;
  const meetingsHref = `/meetings?companyId=${encodeURIComponent(companyId)}`;
  const completeTask = async (taskId: string) => {
    setCompletingId(taskId);
    setActionError("");
    try {
      const response = await fetch(`${API_URL}/tasks/${taskId}`, { method: "PATCH", headers: createHeaders(createIdempotencyKey()), body: JSON.stringify({ status: "COMPLETED" }) });
      const payload = await response.json().catch(() => null) as { message?: string | string[] } | null;
      if (!response.ok) throw new Error([payload?.message].flat().filter(Boolean).join(", ") || "Unable to complete this task");
      await onRefresh();
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Unable to complete this task");
    } finally {
      setCompletingId("");
    }
  };
  const quickActions: Array<{ label: string; icon: React.ReactNode; run: () => void }> = [
    { label: "Add note", icon: <MessageSquarePlus className="h-4 w-4" />, run: onOpenNote },
    { label: "Create task", icon: <Target className="h-4 w-4" />, run: onOpenTask },
    { label: "Schedule meeting", icon: <CalendarDays className="h-4 w-4" />, run: onOpenMeeting },
    {
      label: "Create deal",
      icon: <BriefcaseBusiness className="h-4 w-4" />,
      run: () => setDealModal(true),
    },
    { label: "Add contact", icon: <UsersRound className="h-4 w-4" />, run: () => setContactModal(true) },
    { label: "Log call", icon: <Phone className="h-4 w-4" />, run: onOpenCall }
  ];
  const categories: Array<{ key: OverviewRecordKey; label: string; icon: React.ReactNode; href?: string; onView?: () => void }> = [
    { key: "contacts", label: "Contacts", icon: <UsersRound className="h-4 w-4" />, onView: () => onOpenTab("Related") },
    { key: "deals", label: "Deals", icon: <BriefcaseBusiness className="h-4 w-4" />, href: dealsHref },
    { key: "tasks", label: "Tasks", icon: <Target className="h-4 w-4" />, onView: () => onOpenActivities("TASK") },
    { key: "meetings", label: "Meetings", icon: <CalendarDays className="h-4 w-4" />, href: meetingsHref },
    { key: "notes", label: "Notes", icon: <MessageSquarePlus className="h-4 w-4" />, onView: () => onOpenActivities("NOTE") },
    { key: "calls", label: "Calls", icon: <Phone className="h-4 w-4" />, onView: () => onOpenActivities("CALL") },
    { key: "emails", label: "Emails", icon: <Mail className="h-4 w-4" />, onView: () => onOpenActivities("EMAIL") },
    { key: "files", label: "Files", icon: <FileUp className="h-4 w-4" /> }
  ];
  const header = (
    <div className="flex flex-wrap items-center justify-between gap-3 px-1">
      <div className="flex items-center gap-2">
        <ChevronDown className="h-5 w-5 text-[#213343]" />
        <h2 className="text-2xl font-bold text-[#213343]">Overview</h2>
      </div>
      <button className="inline-flex items-center gap-2 rounded-md border border-[#cbd6e2] px-3 py-1.5 text-xs font-semibold text-[#516f90] transition hover:border-[#007a8a] hover:text-[#007a8a]" type="button" onClick={onReload} disabled={loading}>
        <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
        Refresh
      </button>
    </div>
  );
  if (!overview || !company) {
    if (loading) return <section className="space-y-4">{header}<OverviewSkeleton /></section>;
    return (
      <section className="space-y-4">
        {header}
        <div className="rounded-xl border border-[#f5c2c7] bg-[#fdeced] p-6 text-center">
          <p className="text-sm font-semibold text-[#b02a37]">{error || "This account could not be loaded."}</p>
          <button className="mt-3 rounded-md bg-[#ff5c35] px-4 py-2 text-sm font-semibold text-white" type="button" onClick={onReload}>Try again</button>
        </div>
      </section>
    );
  }
  const { metrics, deals, overdueTasks, upcomingMeetings, records, activity } = overview;
  return (
    <section className="space-y-4">
      {header}
      {error ? <p className="rounded-md border border-[#f5c2c7] bg-[#fdeced] px-3 py-2 text-xs font-semibold text-[#b02a37]" role="alert">{error}</p> : null}
      {actionError ? <p className="rounded-md border border-[#f5c2c7] bg-[#fdeced] px-3 py-2 text-xs font-semibold text-[#b02a37]" role="alert">{actionError}</p> : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <OverviewMetricTile label="Total deals" value={metrics.deals} icon={<BriefcaseBusiness className="h-5 w-5" />} href={dealsHref} />
        <OverviewMetricTile label="Associated contacts" value={metrics.contacts} icon={<UsersRound className="h-5 w-5" />} onClick={() => onOpenTab("Related")} />
        <OverviewMetricTile label="Open tasks" value={metrics.openTasks} icon={<Target className="h-5 w-5" />} onClick={() => onOpenActivities("TASK")} />
        <OverviewMetricTile label="Meetings" value={metrics.meetings} icon={<CalendarDays className="h-5 w-5" />} href={meetingsHref} />
      </div>

      <section className="rounded-xl border border-[#dbe4ed] bg-white p-4 shadow-sm">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-[#516f90]">Quick actions</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {quickActions.map((action) => (
            <button className="inline-flex items-center gap-2 rounded-md border border-[#cbd6e2] px-3 py-2 text-xs font-semibold text-[#213343] transition hover:border-[#007a8a] hover:bg-[#eef6f6] hover:text-[#007a8a]" key={action.label} type="button" onClick={action.run}>
              {action.icon}
              {action.label}
            </button>
          ))}
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-4">
          <OverviewCardShell
            title="Recent activity"
            action={<button className="text-sm font-semibold text-[#007a8a] hover:underline" type="button" onClick={() => onOpenActivities("all")}>View all activities</button>}
          >
            <p className="mt-1 text-sm text-[#516f90]">The latest changes recorded against this account</p>
            {activity.length ? (
              <div className="mt-3 divide-y divide-[#e7edf3]">
                {activity.map((event) => {
                  const href = activityDetailLink(event);
                  const created = event.action === "created" && event.afterValues && Object.keys(event.afterValues).length > 0;
                  const changed = (event.changedFields ?? []).length > 0;
                  return (
                    <details className="group py-3" key={event.id}>
                      <summary className="flex cursor-pointer list-none items-start gap-3">
                        <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#eef6f6] text-[#007a8a]">{activityIcon(event.eventType)}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-[#213343]">
                            {event.actor?.name || event.actorLabelSnapshot} {event.action} {activitySourceLabels[event.sourceType] ?? event.sourceType.toLowerCase()}{" "}
                            {href ? (
                              <Link className="text-[#007a8a] underline-offset-2 hover:underline" href={href} onClick={(linkEvent) => linkEvent.stopPropagation()}>“{event.sourceLabelSnapshot}”</Link>
                            ) : (
                              <span className="text-[#007a8a]">“{event.sourceLabelSnapshot}”</span>
                            )}
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-[#516f90]">{activitySummary(event)}</span>
                          <span className="mt-0.5 block text-xs text-[#8293a6]">{new Date(event.occurredAt).toLocaleString()}</span>
                        </span>
                        <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-[#516f90] transition group-open:rotate-180" />
                      </summary>
                      {changed ? (
                        <div className="ml-11 mt-3 overflow-x-auto rounded-md border border-[#e7edf3]">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-[#f7f9fb] text-[#516f90]">
                              <tr><th className="px-3 py-2">Field</th><th className="px-3 py-2">Previous</th><th className="px-3 py-2">New</th></tr>
                            </thead>
                            <tbody>
                              {event.changedFields.map((field) => (
                                <tr className="border-t border-[#e7edf3]" key={field.field}>
                                  <td className="px-3 py-2 font-semibold">{activityFieldLabel(field.field, field.label)}</td>
                                  <td className="px-3 py-2">{activityValue(field.previous)}</td>
                                  <td className="px-3 py-2">{activityValue(field.next)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : created ? (
                        <div className="ml-11 mt-3 grid gap-2 rounded-md bg-[#f7f9fb] p-3 text-sm sm:grid-cols-2">
                          {Object.entries(event.afterValues ?? {}).map(([key, value]) => (
                            <div key={key}>
                              <span className="text-xs text-[#516f90]">{activityFieldLabel(key)}</span>
                              <p className="break-words font-semibold text-[#213343]">{activityValue(value)}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="ml-11 mt-2 text-xs text-[#516f90]">No field-level detail was recorded for this event.</p>
                      )}
                    </details>
                  );
                })}
              </div>
            ) : (
              <div className="mt-3 rounded-lg border border-dashed border-[#cbd6e2] p-6 text-center">
                <p className="text-sm text-[#516f90]">No activity recorded for this account yet.</p>
                <button className="mt-3 rounded-md border border-[#cbd6e2] px-3 py-2 text-xs font-semibold text-[#213343]" type="button" onClick={onOpenNote}>Add the first note</button>
              </div>
            )}
          </OverviewCardShell>

          <OverviewCardShell title="Associated records">
            <p className="mt-1 text-sm text-[#516f90]">Expand a category to see its latest records</p>
            <div className="mt-2 divide-y divide-[#e7edf3]">
              {categories.map((category) => {
                const group = records[category.key];
                return (
                  <details className="group py-3" key={category.key}>
                    <summary className="flex cursor-pointer list-none items-center gap-3">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#f1f5f9] text-[#516f90]">{category.icon}</span>
                      <span className="min-w-0 flex-1 truncate text-sm font-semibold text-[#213343]">{category.label}</span>
                      <span className="shrink-0 rounded-full bg-[#eef3f8] px-2.5 py-1 text-xs font-semibold text-[#516f90]">{group.count}</span>
                      <ChevronDown className="h-4 w-4 shrink-0 text-[#516f90] transition group-open:rotate-180" />
                    </summary>
                    <div className="ml-11 mt-2 space-y-2">
                      {group.items.length ? group.items.map((item) => (
                        <div className="rounded-lg bg-[#f7f9fb] p-3" key={item.id}>
                          <div className="flex items-start justify-between gap-2">
                            <p className="min-w-0 flex-1 truncate text-sm font-semibold text-[#213343]">{item.title}</p>
                            {item.status ? <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-[#516f90]">{item.status}</span> : null}
                          </div>
                          <p className="mt-1 truncate text-xs text-[#516f90]">{[item.subtitle, item.owner, item.date ? overviewDate(item.date) : null].filter(Boolean).join(" · ") || "No further details"}</p>
                        </div>
                      )) : (
                        <p className="text-xs text-[#516f90]">{group.unsupported ? "Files are not tracked on accounts yet." : `No ${category.label.toLowerCase()} linked to this account yet.`}</p>
                      )}
                      {category.href ? (
                        <Link className="inline-flex items-center gap-1 text-xs font-bold text-[#007a8a]" href={category.href}>View all {category.label.toLowerCase()} <ChevronRight className="h-3.5 w-3.5" /></Link>
                      ) : category.onView ? (
                        <button className="inline-flex items-center gap-1 text-xs font-bold text-[#007a8a]" type="button" onClick={category.onView}>View all {category.label.toLowerCase()} <ChevronRight className="h-3.5 w-3.5" /></button>
                      ) : null}
                    </div>
                  </details>
                );
              })}
            </div>
          </OverviewCardShell>
        </div>

        <aside className="min-w-0 space-y-4">
          <OverviewCardShell title="Upcoming & overdue">
            <div className="mt-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#b02a37]">Overdue tasks ({overdueTasks.length})</p>
              <div className="mt-2 space-y-2">
                {overdueTasks.length ? overdueTasks.map((task) => (
                  <div className="rounded-lg border border-[#f5c2c7] bg-[#fff8f8] p-3" key={task.id}>
                    <p className="text-sm font-semibold text-[#213343]">{task.title}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="rounded bg-[#fdeced] px-2 py-1 font-semibold text-[#b02a37]">Due {overviewDateTime(task.dueAt)}</span>
                      <span className={`rounded px-2 py-1 font-semibold ${overviewPriority(task.priority)}`}>{task.priority || "No priority"}</span>
                      <span className="rounded bg-[#eef3f8] px-2 py-1 font-semibold text-[#516f90]">{task.assignee?.name || "Unassigned"}</span>
                    </div>
                    <button className="mt-2 rounded-md border border-[#cbd6e2] px-3 py-1.5 text-xs font-semibold text-[#213343] transition hover:border-[#007a8a] hover:text-[#007a8a] disabled:opacity-60" type="button" disabled={completingId === task.id} onClick={() => void completeTask(task.id)}>
                      {completingId === task.id ? "Completing..." : "Mark complete"}
                    </button>
                  </div>
                )) : <p className="rounded-lg bg-[#f7f9fb] p-3 text-xs text-[#516f90]">Nothing overdue on this account.</p>}
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-[#516f90]">Upcoming meetings ({upcomingMeetings.length})</p>
              <div className="mt-2 space-y-2">
                {upcomingMeetings.length ? upcomingMeetings.map((meeting) => (
                  <div className="rounded-lg bg-[#f7f9fb] p-3" key={meeting.id}>
                    <p className="text-sm font-semibold text-[#213343]">{meeting.name}</p>
                    <p className="mt-1 text-xs text-[#516f90]">{overviewDateTime(meeting.activityAt)} · {meeting.owner?.name || "No organiser"}</p>
                    {meeting.location ? <p className="mt-1 truncate text-xs text-[#8293a6]">{meeting.location}</p> : null}
                    <Link className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#007a8a]" href={meetingsHref}>Open meeting <ChevronRight className="h-3.5 w-3.5" /></Link>
                  </div>
                )) : (
                  <div className="rounded-lg bg-[#f7f9fb] p-3">
                    <p className="text-xs text-[#516f90]">No meetings scheduled.</p>
                    <button className="mt-2 text-xs font-bold text-[#007a8a]" type="button" onClick={onOpenMeeting}>Schedule a meeting</button>
                  </div>
                )}
              </div>
            </div>
          </OverviewCardShell>

          <OverviewCardShell title="Deals" action={<Link className="text-sm font-semibold text-[#007a8a] hover:underline" href={dealsHref}>View all</Link>}>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-[#eef6f6] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#516f90]">Open value</p>
                <p className="mt-1 truncate text-lg font-bold text-[#007a8a]">{overviewMoney.format(deals.openValue)}</p>
              </div>
              <div className="rounded-lg bg-[#f7f9fb] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#516f90]">Open deals</p>
                <p className="mt-1 text-lg font-bold text-[#213343]">{deals.openCount}</p>
              </div>
              <div className="rounded-lg bg-[#e5f8f2] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#516f90]">Won</p>
                <p className="mt-1 text-lg font-bold text-[#007d68]">{deals.wonCount}</p>
              </div>
              <div className="rounded-lg bg-[#fdeced] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#516f90]">Lost</p>
                <p className="mt-1 text-lg font-bold text-[#b02a37]">{deals.lostCount}</p>
              </div>
            </div>
            <div className="mt-3 space-y-2">
              {deals.open.length ? deals.open.map((deal) => (
                <Link className="block rounded-lg bg-[#f7f9fb] p-3 transition hover:bg-[#eef6f6]" href={dealsHref} key={deal.id}>
                  <div className="flex items-start justify-between gap-2">
                    <p className="min-w-0 flex-1 truncate text-sm font-semibold text-[#007a8a]">{deal.name}</p>
                    {deal.amount == null ? null : <span className="shrink-0 text-xs font-semibold text-[#213343]">{overviewMoney.format(deal.amount)}</span>}
                  </div>
                  <p className="mt-1 truncate text-xs text-[#516f90]">{deal.stage} · {deal.pipeline} · {deal.closeDate ? overviewDate(deal.closeDate) : "No close date"}</p>
                </Link>
              )) : (
                <div className="rounded-lg bg-[#f7f9fb] p-3">
                  <p className="text-xs text-[#516f90]">No open deals on this account.</p>
                  <button className="mt-2 text-xs font-bold text-[#007a8a]" type="button" onClick={() => setDealModal(true)}>Create a deal</button>
                </div>
              )}
            </div>
          </OverviewCardShell>
        </aside>
      </div>

      {dealModal ? <CompanyCreateDealModal company={company} onClose={() => setDealModal(false)} onSaved={async () => { setDealModal(false); await onRefresh(); }} /> : null}
      {contactModal ? <CompanyContactModal companyId={company.id} currentContacts={company.contacts} onClose={() => setContactModal(false)} onSaved={async () => { setContactModal(false); await onRefresh(); }} /> : null}
    </section>
  );
}

function LegacyOverviewWorkspace() {
  return (
    <section className="space-y-5">
      <div className="flex items-center gap-2 px-1">
        <ChevronDown className="h-5 w-5 text-[#213343]" />
        <h2 className="text-2xl font-bold text-[#213343]">Overview</h2>
      </div>

      <div className="space-y-5">
          <OverviewCard title="Account insights" bordered action={<AiBadge />} trailing={<Settings className="h-4 w-4" />}>
            <div className="rounded-2xl border border-[#ff7ab8] p-5">
              <GeneratedAt time="Generated October 13, 2026 12:12 PM" />
              <div className="mt-4 space-y-2 text-sm leading-6">
                <p>
                  <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-[#213343]" />
                  <strong>Recent product discussion:</strong> A meeting with Maria Johnson on October 12, 2026, covered the company&apos;s new product line.
                  <span className="ml-2 rounded-full bg-[#eef2f6] px-2 py-0.5 text-xs">1</span>
                </p>
                <p className="pl-6 text-[#516f90]">suggested action: Consider following up to clarify product requirements.</p>
              </div>
              <button className="mx-auto mt-5 flex items-center gap-2 text-sm font-bold">
                <ChevronDown className="h-4 w-4" />
                See more
              </button>
              <button className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#ff2f8b] px-4 py-2 text-sm font-semibold">
                <Sparkles className="h-4 w-4" />
                Ask a question
              </button>
            </div>
          </OverviewCard>

          <OverviewCard title="Recent interactions" action={<AiBadge />}>
            <GeneratedAt time="Generated October 13, 2026 9:07 AM" />
            <p className="mt-4 text-sm leading-7 text-[#213343]">
              Interest is increasing through recent emails, calls, and meetings. Discussions are progressing toward a team decision, with flavor
              requirements still unresolved. Consider scheduling meeting to confirm flavor requirements and align the team.
            </p>
            <button className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#9fb3c8] px-4 py-2 text-sm font-semibold">
              <CalendarDays className="h-4 w-4" />
              Schedule a meeting
            </button>
            <InteractionPanel title="Inbound" empty />
            <InteractionPanel title="Outbound" />
            <ReactionRow />
          </OverviewCard>
      </div>

      <div className="flex items-center gap-2 px-1 pt-2">
        <ChevronDown className="h-5 w-5 text-[#213343]" />
        <h2 className="text-2xl font-bold text-[#213343]">Health</h2>
      </div>

      <OverviewCard title="Sentiment" action={<AiBadge />}>
        <GeneratedAt time="Generated October 13, 2026 12:12 PM" />
        <p className="mt-4 text-sm leading-7 text-[#213343]">
          Sentiment is receptive, supported by Maria&apos;s interest in the product line and the team meeting planned for next week. The upcoming factory
          tour further signals active engagement and purchase potential. Consider emailing to confirm the tour and clarify preferred flavors and pricing needs.
        </p>
        <button className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#9fb3c8] px-4 py-2 text-sm font-semibold">
          <Mail className="h-4 w-4" />
          Create an email
        </button>
        <SentimentGauge />
        <div className="mt-4 flex items-center gap-2 text-sm">
          <CalendarDays className="h-4 w-4" />
          <Phone className="h-4 w-4" />
          <Mail className="h-4 w-4" />
          <span>3 Sources</span>
        </div>
        <ReactionRow />
      </OverviewCard>

      <OverviewCard title="Challenges" action={<AiBadge />}>
        <GeneratedAt time="Generated October 13, 2026 12:54 PM" />
        <div className="py-8 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#eef5fb] text-[#7c98b6]">
            <Search className="h-7 w-7" />
          </div>
          <p className="mt-4 text-sm text-[#213343]">No challenges found.</p>
        </div>
      </OverviewCard>

      <OverviewCard title="Positive feedback" action={<AiBadge />}>
        <GeneratedAt time="Generated October 13, 2026 12:54 PM" />
        <p className="mt-4 text-sm font-bold">Strong Interest in Product Offerings</p>
        <p className="mt-2 text-sm leading-7">
          Maria and Brian&apos;s teams showed interest in the product offerings and continued discussions through scheduled meetings and follow-up plans.
          <span className="ml-2 rounded-full bg-[#eef2f6] px-2 py-0.5 text-xs">1</span>
          <span className="ml-1 rounded-full bg-[#eef2f6] px-2 py-0.5 text-xs">2</span>
          <span className="ml-1 rounded-full bg-[#eef2f6] px-2 py-0.5 text-xs">3</span>
          <span className="ml-1 rounded-full bg-[#eef2f6] px-2 py-0.5 text-xs">4</span>
        </p>
        <ReactionRow />
      </OverviewCard>
    </section>
  );
}

function CompanyInformationPanel({ company, users, onRefresh, onExpandedChange }: { company: CompanyRecord | null; users: Array<{ id: string; name: string }>; onRefresh: () => Promise<void>; onExpandedChange: (expanded: boolean) => void }) {
  type EditableField = "ownerName" | "industry" | "customerType" | "marketType" | "name" | "city" | "state" | "postalCode" | "numberOfEmployees" | "annualRevenue" | "timeZone" | "description" | "linkedinCompanyPage" | "lifecycleStage";
  type Drafts = Record<EditableField, string>;
  const emptyDrafts: Drafts = { ownerName: "", industry: "", customerType: "", marketType: "", name: "", city: "", state: "", postalCode: "", numberOfEmployees: "", annualRevenue: "", timeZone: "", description: "", linkedinCompanyPage: "", lifecycleStage: "Subscriber" };
  const [drafts, setDrafts] = useState<Drafts>(emptyDrafts);
  const [savingFields, setSavingFields] = useState<Set<EditableField>>(new Set());
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<EditableField, string>>>({});
  const [savedFields, setSavedFields] = useState<Set<EditableField>>(new Set());
  const [pendingValues, setPendingValues] = useState<Partial<Drafts>>({});
  const [industryOpen, setIndustryOpen] = useState(false);
  const [industrySearch, setIndustrySearch] = useState("");
  const [showMore, setShowMore] = useState(false);

  const companyValue = (field: EditableField): string => {
    if (!company) return "";
    if (field === "ownerName") return company.ownerName ?? company.owner?.name ?? "";
    return String(company[field] ?? "");
  };
  useEffect(() => {
    if (!company) return;
    setDrafts((current) => {
      const next = { ...current };
      (Object.keys(emptyDrafts) as EditableField[]).forEach((field) => {
        const serverValue = companyValue(field);
        const pendingValue = pendingValues[field];
        if (pendingValue === undefined || pendingValue === serverValue) {
          next[field] = serverValue;
          if (pendingValue !== undefined && pendingValue === serverValue) {
            setPendingValues((pending) => { const copy = { ...pending }; delete copy[field]; return copy; });
          }
        }
      });
      return next;
    });
  }, [company]);

  const updateDraft = (field: EditableField, value: string) => {
    setDrafts((current) => ({ ...current, [field]: value }));
    setSavedFields((current) => { const next = new Set(current); next.delete(field); return next; });
    setFieldErrors((current) => ({ ...current, [field]: "" }));
  };
  const updateField = async (field: EditableField, value: string) => {
    if (!company) return;
    const normalizedValue = value.replace(/\s+/g, " ").trim();
    if (normalizedValue === companyValue(field).replace(/\s+/g, " ").trim()) return;
    setSavingFields((current) => new Set(current).add(field));
    setFieldErrors((current) => ({ ...current, [field]: "" }));
    try {
      const bodyValue = ["numberOfEmployees", "annualRevenue"].includes(field) ? (normalizedValue ? Number(normalizedValue) : null) : normalizedValue;
      const response = await fetch(`${API_URL}/companies/${company.id}`, { method: "PATCH", headers: createHeaders(createIdempotencyKey()), body: JSON.stringify({ [field]: bodyValue }) });
      if (!response.ok) {
        const payload = await response.json().catch(() => null) as { message?: string | string[] } | null;
        const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
        throw new Error(message || `Unable to update ${field}`);
      }
      const updated = await response.json() as Partial<CompanyRecord>;
      const savedValue = field === "ownerName" ? updated.ownerName ?? "" : String(updated[field] ?? normalizedValue);
      setDrafts((current) => ({ ...current, [field]: savedValue }));
      setPendingValues((current) => ({ ...current, [field]: savedValue }));
      setSavedFields((current) => new Set(current).add(field));
      void onRefresh();
    } catch (error) {
      setFieldErrors((current) => ({ ...current, [field]: error instanceof Error ? error.message : `Unable to update ${field}` }));
    } finally {
      setSavingFields((current) => { const next = new Set(current); next.delete(field); return next; });
    }
  };
  const saveOnBlur = (field: EditableField) => void updateField(field, drafts[field]);
  const filteredIndustries = industryOptions.filter((industry) => industry.toLocaleLowerCase().includes(industrySearch.trim().toLocaleLowerCase()));
  const lifecycleStages = ["Subscriber", "Lead", "Marketing Qualified Lead", "Sales Qualified Lead", "Opportunity", "Customer", "Evangelist", "Other"];
  const additionalTextFields = [
    ["Account source", company?.accountSource, BriefcaseBusiness], ["Market type", company?.marketType, Building2], ["Company website", company?.website, ExternalLink], ["Phone number", company?.phone, Phone], ["GST number", company?.gstNumber, Building2], ["LinkedIn company page", company?.linkedinCompanyPage, ExternalLink],
    ["Billing street / address", company?.billingStreet, MapPin], ["Billing city", company?.billingCity, MapPin], ["Billing state / province", company?.billingState, MapPin], ["Billing ZIP / postal code", company?.billingPostalCode, MapPin], ["Billing country", company?.billingCountry, MapPin],
    ["Shipping street / address", company?.shippingStreet, MapPin], ["Shipping city", company?.shippingCity, MapPin], ["Shipping state / province", company?.shippingState, MapPin], ["Shipping ZIP / postal code", company?.shippingPostalCode, MapPin], ["Shipping country", company?.shippingCountry, MapPin],
    ["Shipping same as billing", company?.shippingSameAsBilling ? "Yes" : "No", MapPin], ["Number of employees", company?.numberOfEmployees, UsersRound], ["Annual revenue", company?.annualRevenue, Target], ["Time zone", company?.timeZone, CalendarDays]
  ] as const;
  const displayOnlyFields = [
    ["Billing street / address", company?.billingStreet, MapPin], ["Billing country", company?.billingCountry, MapPin], ["Shipping street / address", company?.shippingStreet, MapPin],
    ["Shipping city", company?.shippingCity, MapPin], ["Shipping state / province", company?.shippingState, MapPin],
    ["Shipping ZIP / postal code", company?.shippingPostalCode, MapPin], ["Shipping country", company?.shippingCountry, MapPin],
    ["Shipping same as billing", company?.shippingSameAsBilling ? "Yes" : "No", MapPin],
  ] as const;
  const displayValue = (value: unknown) => value === undefined || value === null || value === "" ? "--" : String(value);
  const primaryFields: Array<[string, string | null | undefined, React.ComponentType<{ className?: string }>]> = [["Account name", company?.name, Building2], ["Company type", company?.customerType, BriefcaseBusiness]];
  return (
      <aside className="h-max border-t border-[#dbe4ed] bg-white px-4 py-2">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-bold text-[#213343]">Account information</h3>
        <Ellipsis className="h-4 w-4 text-[#516f90]" />
      </div>
      <div className="grid gap-3 lg:grid-cols-4">
        {primaryFields.map(([label, value, Icon]) => { const IconComponent = Icon; return <label className="grid grid-cols-[26px_1fr] gap-3" key={label}><IconComponent className="mt-6 h-4 w-4 text-[#516f90]" /><span><span className="mb-1 block text-xs text-[#516f90]">{label}</span><input className="w-full rounded-md border border-[#cbd6e2] bg-[#f7f9fb] px-2 py-1.5 text-sm font-semibold text-[#213343]" readOnly value={displayValue(value)} /></span></label>; })}
        <label className="grid grid-cols-[26px_1fr] gap-3"><Target className="mt-6 h-4 w-4 text-[#516f90]" /><span><span className="mb-1 block text-xs text-[#516f90]">Lifecycle stage</span><select className="w-full rounded-md border border-[#cbd6e2] px-2 py-1.5 text-sm font-semibold text-[#213343]" value={drafts.lifecycleStage} disabled={savingFields.has("lifecycleStage")} onChange={(event) => updateDraft("lifecycleStage", event.target.value)} onBlur={() => saveOnBlur("lifecycleStage")}>{lifecycleStages.map((stage) => <option key={stage}>{stage}</option>)}</select>{savingFields.has("lifecycleStage") ? <span className="mt-1 block text-xs text-[#516f90]">Saving...</span> : savedFields.has("lifecycleStage") ? <span className="mt-1 block text-xs text-green-700">Saved</span> : fieldErrors.lifecycleStage ? <span className="mt-1 block text-xs text-red-700">{fieldErrors.lifecycleStage} <button type="button" className="underline" onClick={() => saveOnBlur("lifecycleStage")}>Retry</button></span> : null}</span></label>
        <div className="relative grid grid-cols-[26px_1fr] gap-3">
          <Building2 className="mt-6 h-4 w-4 text-[#516f90]" />
          <span><span className="mb-1 block text-xs text-[#516f90]">Industry</span><button type="button" className="flex w-full items-center justify-between rounded-md border border-[#cbd6e2] px-2 py-1 text-left text-sm font-semibold text-[#213343]" onClick={() => setIndustryOpen((open) => !open)}><span className="truncate">{drafts.industry || "Select industry"}</span><ChevronDown className="h-4 w-4 shrink-0" /></button>{industryOpen ? <div className="absolute left-7 right-0 top-[54px] z-30 rounded-xl border border-[#cbd6e2] bg-white p-3 shadow-xl"><div className="flex items-center rounded-full border-2 border-[#1473e6] px-3"><Search className="h-4 w-4 text-[#516f90]" /><input autoFocus className="min-w-0 flex-1 px-2 py-2 text-sm outline-none" placeholder="Search" value={industrySearch} onChange={(event) => setIndustrySearch(event.target.value)} /></div><div className="mt-2 max-h-64 overflow-y-auto">{filteredIndustries.map((industry) => <button type="button" key={industry} className="block w-full rounded px-2 py-2 text-left text-sm hover:bg-[#f1f5f9]" onClick={() => { setIndustryOpen(false); setIndustrySearch(""); updateDraft("industry", industry); void updateField("industry", industry); }}>{industry}</button>)}{!filteredIndustries.length ? <p className="px-2 py-3 text-sm text-[#516f90]">No industries found.</p> : null}</div></div> : null}{savingFields.has("industry") ? <span className="mt-1 block text-xs text-[#516f90]">Saving...</span> : savedFields.has("industry") ? <span className="mt-1 block text-xs text-green-700">Saved</span> : fieldErrors.industry ? <span className="mt-1 block text-xs text-red-700">{fieldErrors.industry} <button type="button" className="underline" onClick={() => saveOnBlur("industry")}>Retry</button></span> : null}</span>
        </div>
        <button className={`lg:col-span-4 inline-flex items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold transition-colors ${showMore ? "border-[#1473e6] bg-[#e8f1ff] text-[#1473e6] ring-1 ring-[#1473e6]/30" : "border-[#cbd6e2] text-[#516f90] hover:bg-[#f7f9fb]"}`} type="button" aria-expanded={showMore} onClick={() => { const next = !showMore; setShowMore(next); onExpandedChange(next); }}>{showMore ? "Show less" : "See more"}{showMore ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}</button>
        {showMore ? <>
          {additionalTextFields.map(([label, value, Icon]) => (
            <label className="grid grid-cols-[26px_1fr] gap-3" key={label}>
              <Icon className="mt-6 h-4 w-4 text-[#516f90]" />
              <span>
                <span className="mb-1 block text-xs text-[#516f90]">{label}</span>
                <input className="w-full rounded-md border border-[#cbd6e2] bg-[#f7f9fb] px-2 py-1 text-sm font-semibold text-[#213343]" value={displayValue(value)} readOnly />
              </span>
            </label>
          ))}
          <div className="lg:col-span-4 mt-2 border-t border-[#dbe4ed] pt-3"><p className="mb-3 text-sm font-bold text-[#213343]">Additional account and address details</p><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{displayOnlyFields.map(([label, value, Icon]) => <label className="grid grid-cols-[26px_1fr] gap-3" key={label}><Icon className="mt-6 h-4 w-4 text-[#516f90]" /><span><span className="mb-1 block text-xs text-[#516f90]">{label}</span><input className="w-full rounded-md border border-[#cbd6e2] bg-[#f7f9fb] px-2 py-1 text-sm font-semibold text-[#213343]" readOnly value={displayValue(value)} /></span></label>)}</div></div>
          <label className="grid grid-cols-[26px_1fr] gap-3 lg:col-span-4"><FileUp className="mt-6 h-4 w-4 text-[#516f90]" /><span><span className="mb-1 block text-xs text-[#516f90]">Description</span><textarea className="min-h-20 w-full rounded-md border border-[#cbd6e2] bg-[#f7f9fb] px-2 py-1 text-sm font-semibold text-[#213343]" readOnly value={displayValue(company?.description)} /></span></label>
        </> : null}
      </div>
    </aside>
  );
}

function OverviewCard({
  title,
  children,
  action,
  trailing,
  bordered
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  trailing?: React.ReactNode;
  bordered?: boolean;
}) {
  return (
    <article className={`rounded-2xl border border-[#d0d7de] bg-white p-5 shadow-sm ${bordered ? "shadow-[0_8px_18px_rgba(33,51,67,0.08)]" : ""}`}>
      <div className="mb-5 flex items-center justify-between gap-3">
        <h3 className="text-lg font-bold text-[#213343]">{title}</h3>
        <div className="flex items-center gap-2">
          {action}
          {trailing ? <button className="grid h-8 w-8 place-items-center rounded-full border border-[#dbe4ed]">{trailing}</button> : null}
        </div>
      </div>
      {children}
    </article>
  );
}

function AiBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-gradient-to-r from-[#ff2f8b] to-[#ff5c35] px-2 py-1 text-xs font-bold text-white">
      <Sparkles className="h-3 w-3" />
      AI
    </span>
  );
}

function GeneratedAt({ time }: { time: string }) {
  return (
    <p className="flex items-center gap-2 text-xs text-[#516f90]">
      {time}
      <RefreshCw className="h-4 w-4 text-[#ff2f8b]" />
    </p>
  );
}

function InteractionPanel({ title, empty }: { title: string; empty?: boolean }) {
  const rows = [
    ["Logged call", "October 12, 2026", Phone],
    ["Logged call", "October 12, 2026", Phone],
    ["Meeting - (Sample meeting) Maria Johnson (Sample ...", "October 12, 2026", CalendarDays],
    ["Logged email with", "October 12, 2026", Mail],
    ["Logged email with", "October 10, 2026", Mail]
  ] as const;

  return (
    <div className="mt-5 rounded-2xl border border-[#d0d7de] p-4">
      <h4 className="font-bold">{title}</h4>
      {empty ? (
        <div className="py-8 text-center text-[#7c98b6]">
          <Search className="mx-auto h-8 w-8" />
          <p className="mt-2 text-sm">No inbound activity yet.</p>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {rows.map(([label, date, Icon], index) => (
            <div className="flex items-center justify-between gap-4 text-sm" key={`${label}-${date}-${index}`}>
              <span className="flex min-w-0 items-center gap-2 font-bold text-[#007a8a]">
                <Icon className="h-4 w-4 shrink-0 text-[#213343]" />
                <span className="truncate">{label}</span>
              </span>
              <span className="shrink-0 text-[#516f90]">{date}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SentimentGauge() {
  return (
    <div className="mt-6 flex flex-col items-center">
      <div className="relative h-24 w-44 overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 h-20 rounded-t-full border-[14px] border-b-0 border-[#37b26c]" />
        <div className="absolute bottom-0 left-0 h-20 w-1/3 rounded-tl-full border-[14px] border-r-0 border-b-0 border-[#ff3b45]" />
        <div className="absolute bottom-0 left-[32%] h-20 w-1/3 border-[14px] border-x-0 border-b-0 border-[#ffd166]" />
        <div className="absolute bottom-8 left-[58%] h-0 w-0 rotate-45 border-x-[8px] border-b-[28px] border-x-transparent border-b-[#25364d]" />
        <span className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-[#111827] px-3 py-1 text-xs font-bold text-white">Receptive</span>
      </div>
      <p className="mt-1 text-sm font-bold">Sentiment</p>
    </div>
  );
}

function ReactionRow() {
  return (
    <div className="mt-5 flex items-center gap-4 text-[#213343]">
      <ThumbsUp className="h-4 w-4" />
      <ThumbsDown className="h-4 w-4" />
    </div>
  );
}

type CompanyActivityEvent = { id: string; actor: { id: string | null; name: string }; actorLabelSnapshot: string; eventType: string; action: string; sourceType: string; sourceId: string | null; sourceLabelSnapshot: string; beforeValues?: Record<string, unknown> | null; afterValues?: Record<string, unknown> | null; changedFields: Array<{ field: string; label: string; previous: unknown; next: unknown }>; source: string; occurredAt: string };

// Shared by the Overview digest and the full Activities timeline so both read the same way.
const activityValue = (value: unknown) => value == null || value === "" ? "Not set" : typeof value === "object" ? JSON.stringify(value) : String(value);
const activitySourceLabels: Record<string, string> = { COMPANY: "company", DEAL: "deal", CONTACT: "contact", TASK: "task", MEETING: "meeting", NOTE: "note", CALL: "call", EMAIL: "email", FILE: "file", ASSOCIATION: "association", SALES_DOCUMENT: "document" };
// Stored history keeps raw column names; these make them read like English without rewriting the records.
const activityFieldLabels: Record<string, string> = {
  ownerId: "Owner", assigneeId: "Assignee", companyId: "Account", contactId: "Contact", parentCompanyId: "Parent account",
  dueAt: "Due date", closeDate: "Close date", expectedCloseDate: "Expected close date", reminderAt: "Reminder", activityAt: "Date",
  lifecycleStage: "Lifecycle stage", leadStatus: "Lead status", taskType: "Task type", numberOfEmployees: "Employees",
  annualRevenue: "Annual revenue", linkedinCompanyPage: "LinkedIn page", gstNumber: "GST number"
};
const activityFieldLabel = (field: string, fallback?: string) => activityFieldLabels[field]
  ?? (fallback && fallback !== field ? fallback : field.replace(/([A-Z])/g, " $1").replace(/^./, (character) => character.toUpperCase()).trim());
const activitySummary = (event: CompanyActivityEvent) => {
  const fields = event.changedFields ?? [];
  if (fields.length === 1) return `${activityFieldLabel(fields[0].field, fields[0].label)} changed from ${activityValue(fields[0].previous)} to ${activityValue(fields[0].next)}`;
  if (fields.length > 1) return `${fields.length} fields changed`;
  if (event.action === "created") {
    const values = event.afterValues ?? {};
    const text = values.body ?? values.description ?? values.notes;
    // A note's own text reads better than "body: ... · title: ...", and the title is already in the headline.
    if (typeof text === "string" && text.trim()) return text.trim().slice(0, 160);
    return Object.entries(values)
      .filter(([, value]) => value != null && value !== "" && String(value) !== event.sourceLabelSnapshot)
      .slice(0, 3)
      .map(([key, value]) => `${activityFieldLabel(key)}: ${activityValue(value)}`)
      .join(" · ") || "Created";
  }
  return "Details available";
};
const activityIcon = (eventType: string) => {
  const className = "h-4 w-4";
  if (eventType === "TASK") return <Target className={className} />;
  if (eventType === "DEAL") return <BriefcaseBusiness className={className} />;
  if (eventType === "MEETING") return <CalendarDays className={className} />;
  if (eventType === "NOTE") return <MessageSquarePlus className={className} />;
  if (eventType === "CONTACT") return <UsersRound className={className} />;
  if (eventType === "CALL") return <Phone className={className} />;
  if (eventType === "EMAIL") return <Mail className={className} />;
  if (eventType === "FILE") return <FileUp className={className} />;
  if (eventType === "ASSOCIATION") return <ExternalLink className={className} />;
  if (eventType === "DOCUMENT") return <FileText className={className} />;
  return <Building2 className={className} />;
};
const activityDetailLink = (event: CompanyActivityEvent) => {
  if (!event.sourceId) return null;
  if (event.sourceType === "SALES_DOCUMENT") return `/sales-documents/${event.sourceId}`;
  if (event.sourceType === "CONTACT") return `/contacts/${event.sourceId}`;
  if (event.sourceType === "COMPANY") return `/companies/${event.sourceId}`;
  return null;
};

const taskTypeLabels: Record<string, string> = { TODO: "To-do", TASK: "To-do", CALL: "Call", EMAIL: "Email" };
const taskTypeLabel = (value?: string | null) => taskTypeLabels[String(value ?? "").toUpperCase()] ?? (value || "To-do");

/**
 * Follow-ups chosen as a Call or an Email are tasks, so they would otherwise
 * only appear under Tasks. This strip puts the open ones at the top of the
 * Calls and Emails tabs, where the person who scheduled them looks for them.
 */
function ScheduledFollowUps({ tasks, kind, onEditTask }: { tasks: CompanyTask[]; kind: "CALL" | "EMAIL"; onEditTask?: (task: CompanyTask) => void }) {
  const open = tasks
    .filter((task) => String(task.taskType ?? "").toUpperCase() === kind && !task.doneAt && (task.status ?? "TODO") !== "COMPLETED")
    .sort((a, b) => new Date(a.dueAt ?? 0).getTime() - new Date(b.dueAt ?? 0).getTime());
  if (!open.length) return null;
  return <div className="mb-4 rounded-lg border border-[#cbd6e2] bg-white p-4">
    <p className="text-xs font-bold uppercase tracking-wide text-[#516f90]">Scheduled {kind === "CALL" ? "calls" : "emails"} ({open.length})</p>
    <ul className="mt-3 space-y-2">{open.map((task) => {
      const overdue = task.dueAt ? new Date(task.dueAt).getTime() < Date.now() : false;
      return <li key={task.id}>
        <button type="button" className="flex w-full flex-wrap items-center gap-2 rounded-md border border-[#e7edf3] px-3 py-2 text-left text-sm transition hover:border-[#8da4b8]" onClick={() => onEditTask?.(task)}>
          <span className="font-semibold text-[#213343]">{task.title}</span>
          <span className={`rounded px-2 py-0.5 text-xs font-semibold ${overdue ? "bg-[#fdeced] text-[#b02a37]" : "bg-[#eef3f8] text-[#516f90]"}`}>{task.dueAt ? new Date(task.dueAt).toLocaleString([], { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "No due date"}</span>
          <span className="rounded bg-[#eef3f8] px-2 py-0.5 text-xs text-[#516f90]">{task.assignee?.name || "Unassigned"}</span>
        </button>
      </li>;
    })}</ul>
  </div>;
}

function CallsActivityView({ company, calls, tasks, onOpenCall, onPhoneCall, onEditTask, type, setType }: { company: CompanyRecord | null; calls: CompanyCall[]; tasks: CompanyTask[]; onOpenCall: () => void; onPhoneCall: () => void; onEditTask: (task: CompanyTask) => void; type: string; setType: (value: string) => void }) {
  const [search, setSearch] = useState("");
  const [outcomeFilter, setOutcomeFilter] = useState("all");
  const [directionFilter, setDirectionFilter] = useState("all");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [allCollapsed, setAllCollapsed] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!filtersOpen) return;
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) setFiltersOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [filtersOpen]);
  const term = search.trim().toLowerCase();
  const visible = calls.filter((call) => {
    const haystack = `${call.contact?.firstName ?? ""} ${call.contact?.lastName ?? ""} ${call.outcome} ${plainText(call.notes ?? "")}`.toLowerCase();
    return (!term || haystack.includes(term)) && (outcomeFilter === "all" || call.outcome === outcomeFilter) && (directionFilter === "all" || call.direction === directionFilter);
  });
  const activeFilters = (outcomeFilter === "all" ? 0 : 1) + (directionFilter === "all" ? 0 : 1);
  const isCollapsed = (id: string) => collapsed[id] ?? allCollapsed;
  const toggleAll = () => { const next = !allCollapsed; setAllCollapsed(next); setCollapsed({}); };
  const toggleOne = (id: string) => setCollapsed((current) => ({ ...current, [id]: !isCollapsed(id) }));
  const pill = "inline-flex items-center gap-2 rounded-full border border-[#cbd6e2] bg-white px-5 py-2 text-sm font-semibold text-[#213343] transition hover:border-[#8da4b8] hover:bg-[#f7f9fb]";
  return <section className="rounded-xl border border-[#dbe4ed] bg-white shadow-sm">
    <div className="border-b border-[#dbe4ed] p-4"><h2 className="text-xl font-bold text-[#213343]">All activity</h2><div className="mt-4"><ActivityCategoryBar type={type} setType={setType} /></div></div>
    <div className="rounded-b-xl bg-[#f5f6f7] p-6">
      <ScheduledFollowUps tasks={tasks} kind="CALL" onEditTask={onEditTask} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex h-10 w-64 items-center gap-2 rounded-full border border-[#9fb3c8] bg-white px-4">
          <Search className="h-4 w-4 shrink-0 text-[#516f90]" />
          <input className="min-w-0 flex-1 bg-transparent text-sm outline-none" placeholder="Search calls" value={search} onChange={(event) => setSearch(event.target.value)} />
          {search ? <button type="button" aria-label="Clear search" onClick={() => setSearch("")}><X className="h-4 w-4 text-[#516f90]" /></button> : null}
        </label>
        <button type="button" className="text-sm font-semibold text-[#213343] hover:text-[#007a8a]" onClick={toggleAll}>{allCollapsed ? "Expand all" : "Collapse all"} <ChevronDown className={`inline h-4 w-4 transition ${allCollapsed ? "-rotate-90" : ""}`} /></button>
      </div>
      <div ref={filterRef} className="relative mt-3 flex flex-wrap justify-end gap-3">
        <button type="button" className={`${pill} ${activeFilters ? "border-[#007a8a] text-[#007a8a]" : ""}`} aria-expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)}>
          <SlidersHorizontal className="h-4 w-4" />Filters{activeFilters ? <span className="rounded-full bg-[#007a8a] px-1.5 text-xs font-bold text-white">{activeFilters}</span> : null}
        </button>
        <button type="button" onClick={onOpenCall} className={pill}><Plus className="h-4 w-4" />Log a call</button>
        <button type="button" onClick={onPhoneCall} className={pill}><Phone className="h-4 w-4" />Make a phone call</button>
        {filtersOpen ? <div className="absolute right-0 top-12 z-20 w-72 rounded-xl border border-[#dbe4ed] bg-white p-4 shadow-lg">
          <label className="block text-xs font-semibold text-[#516f90]">Call outcome
            <select className="mt-1 w-full rounded-md border border-[#cbd6e2] px-2 py-2 text-sm text-[#213343]" value={outcomeFilter} onChange={(event) => setOutcomeFilter(event.target.value)}>
              <option value="all">All outcomes</option>
              {callOutcomes.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label className="mt-3 block text-xs font-semibold text-[#516f90]">Call direction
            <select className="mt-1 w-full rounded-md border border-[#cbd6e2] px-2 py-2 text-sm text-[#213343]" value={directionFilter} onChange={(event) => setDirectionFilter(event.target.value)}>
              <option value="all">All directions</option>
              <option value="OUTBOUND">Outbound</option>
              <option value="INBOUND">Inbound</option>
            </select>
          </label>
          <div className="mt-4 flex justify-between">
            <button type="button" className="text-sm font-semibold text-[#516f90]" onClick={() => { setOutcomeFilter("all"); setDirectionFilter("all"); }}>Clear</button>
            <button type="button" className="rounded-md bg-[#005b5d] px-4 py-2 text-sm font-semibold text-white" onClick={() => setFiltersOpen(false)}>Done</button>
          </div>
        </div> : null}
      </div>
      {calls.length ? <p className="mt-4 text-sm text-[#516f90]">Showing {visible.length} of {calls.length} {calls.length === 1 ? "call" : "calls"}</p> : null}
      {visible.length ? <div className="mt-3 space-y-3">{visible.map((call) => {
        const collapsedCard = isCollapsed(call.id);
        const inbound = call.direction === "INBOUND";
        return <article className="rounded-xl border border-[#dbe4ed] bg-white shadow-sm" key={call.id}>
          <button type="button" className="flex w-full items-start gap-3 p-4 text-left" onClick={() => toggleOne(call.id)} aria-expanded={!collapsedCard}>
            <span className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full ${inbound ? "bg-[#eaf3ff] text-[#1565c0]" : "bg-[#eef6f6] text-[#007a8a]"}`}>{inbound ? <PhoneIncoming className="h-4 w-4" /> : <PhoneOutgoing className="h-4 w-4" />}</span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold text-[#213343]">{call.contact ? `Call with ${call.contact.firstName} ${call.contact.lastName ?? ""}`.trim() : `Call with ${company?.name ?? "this account"}`}</span>
              <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#516f90]">
                <span className="rounded-full bg-[#eef3f8] px-2 py-1 font-semibold">{call.outcome}</span>
                <span className="rounded-full bg-[#eef3f8] px-2 py-1 font-semibold">{inbound ? "Inbound" : "Outbound"}</span>
                <span>{new Date(call.activityAt).toLocaleString()}</span>
              </span>
            </span>
            <ChevronDown className={`mt-1 h-4 w-4 shrink-0 text-[#516f90] transition ${collapsedCard ? "-rotate-90" : ""}`} />
          </button>
          {!collapsedCard ? <div className="border-t border-[#e7edf3] px-4 py-3">
            {call.contact?.email ? <p className="text-xs text-[#516f90]">{call.contact.email}</p> : null}
            {plainText(call.notes ?? "") ? <div className="prose prose-sm mt-2 max-w-none break-words text-sm text-[#213343]" dangerouslySetInnerHTML={{ __html: sanitizeTaskNotes(call.notes ?? "") }} /> : <p className="mt-2 text-sm italic text-[#8293a6]">No call notes were recorded.</p>}
          </div> : null}
        </article>;
      })}</div> : <div className="py-14 text-center">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#fff1ec] text-[#ff5c35]"><Phone className="h-8 w-8" /></div>
        <p className="mt-5 text-lg font-semibold text-[#343a40]">{calls.length ? "No calls match these filters." : "No calls logged yet."}</p>
        <p className="mt-1 text-sm text-[#516f90]">{calls.length ? "Try clearing the search or filters." : `Log your first call with ${company?.name ?? "this account"} to build its call history.`}</p>
        {calls.length ? null : <button type="button" className="mt-5 rounded-full bg-[#005b5d] px-6 py-3 text-sm font-bold text-white" onClick={onOpenCall}>Log a call</button>}
      </div>}
    </div>
  </section>;
}

type MergedNote = { id: string; kind: "Note" | "Call" | "Task"; title: string; body: string; date: string; meta: string; sourceId?: string };

function NotesActivityView({ company, notes, calls, tasks, onOpenNote, onEditNote, type, setType }: { company: CompanyRecord | null; notes: CompanyNote[]; calls: CompanyCall[]; tasks: CompanyTask[]; onOpenNote: () => void; onEditNote: (note: CompanyNote) => void; type: string; setType: (value: string) => void }) {
  const [search, setSearch] = useState("");
  const [kindFilter, setKindFilter] = useState("all");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [allCollapsed, setAllCollapsed] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!filtersOpen) return;
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) setFiltersOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [filtersOpen]);
  const merged: MergedNote[] = [
    ...notes.map((note) => {
      const followUpTask = note.followUpTasks?.[0];
      const due = followUpTask?.dueAt ? new Date(followUpTask.dueAt).toLocaleString([], { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "";
      return { id: `note-${note.id}`, sourceId: note.id, kind: "Note" as const, title: note.title || "Note", body: note.body, date: note.createdAt, meta: followUpTask ? `Note \u00b7 Follow-up ${taskTypeLabel(followUpTask.taskType)}${due ? ` due ${due}` : ""}` : "Note" };
    }),
    ...calls.filter((call) => plainText(call.notes ?? "")).map((call) => ({ id: `call-${call.id}`, kind: "Call" as const, title: call.contact ? `Call with ${call.contact.firstName} ${call.contact.lastName ?? ""}`.trim() : `Call with ${company?.name ?? "this account"}`, body: call.notes ?? "", date: call.activityAt, meta: "Call note" })),
    ...tasks.filter((task) => plainText(task.notes ?? "") && !/^Follow-up for (note|call|email):/.test(plainText(task.notes ?? ""))).map((task) => ({ id: `task-${task.id}`, kind: "Task" as const, title: task.title, body: task.notes ?? "", date: task.dueAt ?? new Date(0).toISOString(), meta: "Task note" })),
  ].sort((left, right) => new Date(right.date).getTime() - new Date(left.date).getTime());
  const term = search.trim().toLowerCase();
  const visible = merged.filter((item) => {
    const haystack = `${item.title} ${plainText(item.body)}`.toLowerCase();
    return (!term || haystack.includes(term)) && (kindFilter === "all" || item.kind === kindFilter);
  });
  const activeFilters = kindFilter === "all" ? 0 : 1;
  const isCollapsed = (id: string) => collapsed[id] ?? allCollapsed;
  const toggleAll = () => { const next = !allCollapsed; setAllCollapsed(next); setCollapsed({}); };
  const toggleOne = (id: string) => setCollapsed((current) => ({ ...current, [id]: !isCollapsed(id) }));
  const pill = "inline-flex items-center gap-2 rounded-full border border-[#cbd6e2] bg-white px-5 py-2 text-sm font-semibold text-[#213343] transition hover:border-[#8da4b8] hover:bg-[#f7f9fb]";
  const kindTone = (kind: MergedNote["kind"]) => kind === "Call" ? "bg-[#eef6f6] text-[#007a8a]" : kind === "Task" ? "bg-[#fff3e0] text-[#e65100]" : "bg-[#eaf3ff] text-[#1565c0]";
  return <section className="rounded-xl border border-[#dbe4ed] bg-white shadow-sm">
    <div className="border-b border-[#dbe4ed] p-4"><h2 className="text-xl font-bold text-[#213343]">All activity</h2><div className="mt-4"><ActivityCategoryBar type={type} setType={setType} /></div></div>
    <div className="rounded-b-xl bg-[#f5f6f7] p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex h-10 w-64 items-center gap-2 rounded-full border border-[#9fb3c8] bg-white px-4">
          <Search className="h-4 w-4 shrink-0 text-[#516f90]" />
          <input className="min-w-0 flex-1 bg-transparent text-sm outline-none" placeholder="Search notes" value={search} onChange={(event) => setSearch(event.target.value)} />
          {search ? <button type="button" aria-label="Clear search" onClick={() => setSearch("")}><X className="h-4 w-4 text-[#516f90]" /></button> : null}
        </label>
        <button type="button" className="text-sm font-semibold text-[#213343] hover:text-[#007a8a]" onClick={toggleAll}>{allCollapsed ? "Expand all" : "Collapse all"} <ChevronDown className={`inline h-4 w-4 transition ${allCollapsed ? "-rotate-90" : ""}`} /></button>
      </div>
      <div ref={filterRef} className="relative mt-3 flex flex-wrap justify-end gap-3">
        <button type="button" className={`${pill} ${activeFilters ? "border-[#007a8a] text-[#007a8a]" : ""}`} aria-expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)}>
          <SlidersHorizontal className="h-4 w-4" />Filters{activeFilters ? <span className="rounded-full bg-[#007a8a] px-1.5 text-xs font-bold text-white">{activeFilters}</span> : null}
        </button>
        <button type="button" onClick={onOpenNote} className={pill}><Plus className="h-4 w-4" />Add note</button>
        {filtersOpen ? <div className="absolute right-0 top-12 z-20 w-72 rounded-xl border border-[#dbe4ed] bg-white p-4 shadow-lg">
          <label className="block text-xs font-semibold text-[#516f90]">Note source
            <select className="mt-1 w-full rounded-md border border-[#cbd6e2] px-2 py-2 text-sm text-[#213343]" value={kindFilter} onChange={(event) => setKindFilter(event.target.value)}>
              <option value="all">All sources</option>
              <option value="Note">Notes</option>
              <option value="Call">Call notes</option>
              <option value="Task">Task notes</option>
            </select>
          </label>
          <div className="mt-4 flex justify-between">
            <button type="button" className="text-sm font-semibold text-[#516f90]" onClick={() => setKindFilter("all")}>Clear</button>
            <button type="button" className="rounded-md bg-[#005b5d] px-4 py-2 text-sm font-semibold text-white" onClick={() => setFiltersOpen(false)}>Done</button>
          </div>
        </div> : null}
      </div>
      {merged.length ? <p className="mt-4 text-sm text-[#516f90]">Showing {visible.length} of {merged.length} {merged.length === 1 ? "note" : "notes"}</p> : null}
      {visible.length ? <div className="mt-3 space-y-3">{visible.map((item) => {
        const collapsedCard = isCollapsed(item.id);
        const editable = item.kind === "Note" ? notes.find((entry) => entry.id === item.sourceId) : undefined;
        const openEditor = () => { if (editable) onEditNote(editable); };
        return <article className="rounded-xl border border-[#dbe4ed] bg-white shadow-sm" key={item.id} onDoubleClick={openEditor}>
          <button type="button" className={`flex w-full items-start gap-3 p-4 text-left ${editable ? "cursor-pointer" : ""}`} title={editable ? "Double-click to edit this note" : undefined} onClick={() => toggleOne(item.id)} aria-expanded={!collapsedCard}>
            <span className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full ${kindTone(item.kind)}`}><MessageSquarePlus className="h-4 w-4" /></span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold text-[#213343]">{item.title}</span>
              <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#516f90]">
                <span className="rounded-full bg-[#eef3f8] px-2 py-1 font-semibold">{item.meta}</span>
                <span>{new Date(item.date).toLocaleString()}</span>
              </span>
            </span>
            <ChevronDown className={`mt-1 h-4 w-4 shrink-0 text-[#516f90] transition ${collapsedCard ? "-rotate-90" : ""}`} />
          </button>
          {!collapsedCard ? <div className="border-t border-[#e7edf3] px-4 py-3">
            {plainText(item.body) ? <div className="prose prose-sm mt-2 max-w-none break-words text-sm text-[#213343]" dangerouslySetInnerHTML={{ __html: sanitizeTaskNotes(item.body) }} /> : <p className="mt-2 text-sm italic text-[#8293a6]">No note content was recorded.</p>}
            {editable ? <div className="mt-3 flex items-center gap-3"><button type="button" className="rounded-md border border-[#cbd6e2] px-3 py-1.5 text-xs font-semibold text-[#213343] hover:border-[#006b70]" onClick={openEditor}>Edit note</button><span className="text-xs text-[#8293a6]">Or double-click the note to edit it.</span></div> : null}
          </div> : null}
        </article>;
      })}</div> : <div className="py-14 text-center">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#fff1ec] text-[#ff5c35]"><MessageSquarePlus className="h-8 w-8" /></div>
        <p className="mt-5 text-lg font-semibold text-[#343a40]">{merged.length ? "No notes match these filters." : "No notes logged yet."}</p>
        <p className="mt-1 text-sm text-[#516f90]">{merged.length ? "Try clearing the search or filters." : `Add a note, or log a call or task with details, to build ${company?.name ?? "this account"}'s notes history.`}</p>
        {merged.length ? null : <button type="button" className="mt-5 rounded-full bg-[#005b5d] px-6 py-3 text-sm font-bold text-white" onClick={onOpenNote}>Add note</button>}
      </div>}
    </div>
  </section>;
}

function threadKey(subject: string) {
  return subject.replace(/^(\s*(re|fwd|fw)\s*:\s*)+/i, "").trim().toLowerCase();
}

function EmailsActivityView({ company, emails, tasks, onOpenEmail, onComposeEmail, onEditTask, type, setType }: { company: CompanyRecord | null; emails: CompanyEmail[]; tasks: CompanyTask[]; onOpenEmail: () => void; onComposeEmail: () => void; onEditTask: (task: CompanyTask) => void; type: string; setType: (value: string) => void }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [directionFilter, setDirectionFilter] = useState("all");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [threaded, setThreaded] = useState(true);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [allCollapsed, setAllCollapsed] = useState(true);
  const filterRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!filtersOpen) return;
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) setFiltersOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [filtersOpen]);
  const term = search.trim().toLowerCase();
  const visible = emails.filter((email) => {
    const haystack = `${email.subject} ${email.contact?.firstName ?? ""} ${email.contact?.lastName ?? ""} ${email.toAddress ?? ""} ${email.status} ${plainText(email.body ?? "")}`.toLowerCase();
    return (!term || haystack.includes(term)) && (statusFilter === "all" || email.status === statusFilter) && (directionFilter === "all" || email.direction === directionFilter);
  });
  const threads = threaded
    ? Object.values(visible.reduce((groups, email) => {
        const key = threadKey(email.subject) || email.id;
        (groups[key] ??= []).push(email);
        return groups;
      }, {} as Record<string, CompanyEmail[]>)).sort((left, right) => new Date(right[0].activityAt).getTime() - new Date(left[0].activityAt).getTime())
    : visible.map((email) => [email]);
  const activeFilters = (statusFilter === "all" ? 0 : 1) + (directionFilter === "all" ? 0 : 1);
  const isCollapsed = (id: string) => collapsed[id] ?? allCollapsed;
  const toggleAll = () => { const next = !allCollapsed; setAllCollapsed(next); setCollapsed({}); };
  const toggleOne = (id: string) => setCollapsed((current) => ({ ...current, [id]: !isCollapsed(id) }));
  const pill = "inline-flex items-center gap-2 rounded-full border border-[#cbd6e2] bg-white px-5 py-2 text-sm font-semibold text-[#213343] transition hover:border-[#8da4b8] hover:bg-[#f7f9fb]";
  const statusTone = (status: string) => status === "Bounced" ? "bg-[#ffebee] text-[#c62828]" : status === "Replied" ? "bg-[#e8f5e9] text-[#2e7d32]" : status === "Scheduled" ? "bg-[#fff3e0] text-[#e65100]" : "bg-[#eef3f8] text-[#516f90]";
  const party = (email: CompanyEmail) => email.contact ? `${email.contact.firstName} ${email.contact.lastName ?? ""}`.trim() : email.toAddress || company?.name || "this account";
  // Who the message actually came from. Outbound mail sent through a connected
  // mailbox carries fromAddress; anything logged by hand falls back to the CRM
  // user who recorded it.
  const sender = (email: CompanyEmail) => {
    const address = email.direction === "INBOUND"
      ? email.fromAddress || email.contact?.email || null
      : email.fromAddress || email.actor?.email || null;
    const name = email.direction === "INBOUND"
      ? (email.contact ? `${email.contact.firstName} ${email.contact.lastName ?? ""}`.trim() : null)
      : email.actor?.name || null;
    return { name, address };
  };
  return <section className="rounded-xl border border-[#dbe4ed] bg-white shadow-sm">
    <div className="border-b border-[#dbe4ed] p-4"><h2 className="text-xl font-bold text-[#213343]">All activity</h2><div className="mt-4"><ActivityCategoryBar type={type} setType={setType} /></div></div>
    <div className="rounded-b-xl bg-[#f5f6f7] p-6">
      <ScheduledFollowUps tasks={tasks} kind="EMAIL" onEditTask={onEditTask} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex h-10 w-64 items-center gap-2 rounded-full border border-[#9fb3c8] bg-white px-4">
          <Search className="h-4 w-4 shrink-0 text-[#516f90]" />
          <input className="min-w-0 flex-1 bg-transparent text-sm outline-none" placeholder="Search emails" value={search} onChange={(event) => setSearch(event.target.value)} />
          {search ? <button type="button" aria-label="Clear search" onClick={() => setSearch("")}><X className="h-4 w-4 text-[#516f90]" /></button> : null}
        </label>
        <button type="button" className="text-sm font-semibold text-[#213343] hover:text-[#007a8a]" onClick={toggleAll}>{allCollapsed ? "Expand all" : "Collapse all"} <ChevronDown className={`inline h-4 w-4 transition ${allCollapsed ? "-rotate-90" : ""}`} /></button>
      </div>
      <div ref={filterRef} className="relative mt-3 flex flex-wrap items-center justify-end gap-3">
        <button type="button" className={`${pill} ${activeFilters ? "border-[#007a8a] text-[#007a8a]" : ""}`} aria-expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)}>
          <SlidersHorizontal className="h-4 w-4" />Filters{activeFilters ? <span className="rounded-full bg-[#007a8a] px-1.5 text-xs font-bold text-white">{activeFilters}</span> : null}
        </button>
        <button type="button" className={`${pill} ${threaded ? "border-[#007a8a] text-[#007a8a]" : ""}`} aria-pressed={threaded} onClick={() => setThreaded((on) => !on)}><Reply className="h-4 w-4" />Thread email replies</button>
        <button type="button" onClick={onOpenEmail} className={pill}><MailPlus className="h-4 w-4" />Log an email</button>
        <button type="button" onClick={onComposeEmail} className={pill}><Send className="h-4 w-4" />Create an email</button>
        {filtersOpen ? <div className="absolute right-0 top-12 z-20 w-72 rounded-xl border border-[#dbe4ed] bg-white p-4 shadow-lg">
          <label className="block text-xs font-semibold text-[#516f90]">Email status
            <select className="mt-1 w-full rounded-md border border-[#cbd6e2] px-2 py-2 text-sm text-[#213343]" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="all">All statuses</option>
              {emailStatuses.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label className="mt-3 block text-xs font-semibold text-[#516f90]">Direction
            <select className="mt-1 w-full rounded-md border border-[#cbd6e2] px-2 py-2 text-sm text-[#213343]" value={directionFilter} onChange={(event) => setDirectionFilter(event.target.value)}>
              <option value="all">All directions</option>
              <option value="OUTBOUND">Sent by us</option>
              <option value="INBOUND">Received</option>
            </select>
          </label>
          <div className="mt-4 flex justify-between">
            <button type="button" className="text-sm font-semibold text-[#516f90]" onClick={() => { setStatusFilter("all"); setDirectionFilter("all"); }}>Clear</button>
            <button type="button" className="rounded-md bg-[#005b5d] px-4 py-2 text-sm font-semibold text-white" onClick={() => setFiltersOpen(false)}>Done</button>
          </div>
        </div> : null}
      </div>
      {emails.length ? <p className="mt-4 text-sm text-[#516f90]">Showing {visible.length} of {emails.length} {emails.length === 1 ? "email" : "emails"}{threaded && threads.length !== visible.length ? ` in ${threads.length} ${threads.length === 1 ? "thread" : "threads"}` : ""}</p> : null}
      {threads.length ? <div className="mt-3 space-y-3">{threads.map((thread) => {
        const latest = thread[0];
        const cardId = threaded ? threadKey(latest.subject) || latest.id : latest.id;
        const collapsedCard = isCollapsed(cardId);
        const inbound = latest.direction === "INBOUND";
        return <article className="rounded-xl border border-[#dbe4ed] bg-white shadow-sm" key={cardId}>
          <button type="button" className="flex w-full items-start gap-3 p-4 text-left" onClick={() => toggleOne(cardId)} aria-expanded={!collapsedCard}>
            <span className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full ${inbound ? "bg-[#eaf3ff] text-[#1565c0]" : "bg-[#eef6f6] text-[#007a8a]"}`}>{inbound ? <MailOpen className="h-4 w-4" /> : <Send className="h-4 w-4" />}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-bold text-[#213343]">{latest.subject}</span>
              <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#516f90]">
                <span className={`rounded-full px-2 py-1 font-semibold ${statusTone(latest.status)}`}>{latest.status}</span>
                <span className="rounded-full bg-[#eef3f8] px-2 py-1 font-semibold">{inbound ? `From ${party(latest)}` : `To ${party(latest)}`}</span>
                {thread.length > 1 ? <span className="rounded-full bg-[#eef3f8] px-2 py-1 font-semibold">{thread.length} messages</span> : null}
                <span>{new Date(latest.activityAt).toLocaleString()}</span>
              </span>
            </span>
            <span className="ml-auto hidden shrink-0 pl-3 text-right sm:block">
              <span className="block text-[10px] font-bold uppercase tracking-wide text-[#8293a6]">{inbound ? "From" : "Sent by"}</span>
              {sender(latest).name ? <span className="block text-sm font-semibold leading-5 text-[#213343]">{sender(latest).name}</span> : null}
              <span className="block break-all text-xs text-[#516f90]">{sender(latest).address || "Address not recorded"}</span>
            </span>
            <ChevronDown className={`mt-1 h-4 w-4 shrink-0 text-[#516f90] transition ${collapsedCard ? "-rotate-90" : ""}`} />
          </button>
          {!collapsedCard ? <div className="border-t border-[#e7edf3]">{thread.map((email, index) => <div className={`px-4 py-3 ${index ? "border-t border-[#f1f5f9]" : ""}`} key={email.id}>
            <p className="text-xs text-[#516f90]"><strong className="font-semibold text-[#213343]">{sender(email).address || sender(email).name || "Unknown sender"}</strong> {email.direction === "INBOUND" ? "wrote to you" : `sent to ${email.contact?.email || email.toAddress || party(email)}`} · {new Date(email.activityAt).toLocaleString()}</p>
            {thread.length > 1 ? <p className="mt-1 text-sm font-semibold text-[#213343]">{email.subject}</p> : null}
            {plainText(email.body ?? "") ? <div className="prose prose-sm mt-2 max-w-none break-words text-sm text-[#213343]" dangerouslySetInnerHTML={{ __html: sanitizeTaskNotes(email.body ?? "") }} /> : <p className="mt-2 text-sm italic text-[#8293a6]">No email body was recorded.</p>}
            {email.errorMessage ? <p className="mt-2 rounded bg-[#fdeceb] px-2 py-1 text-xs font-semibold text-[#b23c17]">Not delivered: {email.errorMessage}</p> : null}
            {(email.attachments ?? []).filter((file) => !file.inline).length ? <div className="mt-2 flex flex-wrap gap-2">{(email.attachments ?? []).filter((file) => !file.inline).map((file) => <a className="inline-flex items-center gap-1.5 rounded-full border border-[#dbe4ed] bg-[#f7f9fb] px-2.5 py-1 text-xs font-semibold text-[#213343] hover:border-[#005b5d]" href={`${API_URL}/emails/${email.id}/attachments/${file.id}`} key={file.id} rel="noreferrer" target="_blank"><Paperclip className="h-3 w-3" />{file.filename}<span className="font-normal text-[#8293a6]">{file.size >= 1048576 ? `${(file.size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`}</span></a>)}</div> : null}
          </div>)}</div> : null}
        </article>;
      })}</div> : <div className="py-14 text-center">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#fff1ec] text-[#ff5c35]"><Mail className="h-8 w-8" /></div>
        <p className="mt-5 text-lg font-semibold text-[#343a40]">{emails.length ? "No emails match these filters." : "No emails logged yet."}</p>
        <p className="mt-1 text-sm text-[#516f90]">{emails.length ? "Try clearing the search or filters." : `Log an email you already sent, or write a new one to ${company?.name ?? "this account"}.`}</p>
        {emails.length ? null : <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button type="button" className="rounded-full border border-[#cbd6e2] bg-white px-6 py-3 text-sm font-bold text-[#213343]" onClick={onOpenEmail}>Log an email</button>
          <button type="button" className="rounded-full bg-[#005b5d] px-6 py-3 text-sm font-bold text-white" onClick={onComposeEmail}>Create an email</button>
        </div>}
      </div>}
    </div>
  </section>;
}

function ActivityCategoryBar({ type, setType }: { type: string; setType: (value: string) => void }) {
  const tabs = [["All activities", "all"], ["Notes", "NOTE"], ["Emails", "EMAIL"], ["Calls", "CALL"], ["Tasks", "TASK"], ["Meetings", "MEETING"]] as const;
  return <div className="flex gap-6 overflow-x-auto border-b border-[#dbe4ed] text-sm font-semibold text-[#516f90]">{tabs.map(([label, value]) => <button className={`shrink-0 border-b-4 px-1 pb-3 pt-2 ${type === value ? "border-[#ff5c35] text-[#213343]" : "border-transparent"}`} key={value} type="button" onClick={() => setType(value)}>{label}</button>)}</div>;
}

function ActivityWorkspace({ initialType, company, meetings, calls, emails, notes, tasks, onOpenCall, onPhoneCall, onOpenEmail, onComposeEmail, onOpenMeeting, onOpenNote, onEditNote, onCreateTask, onEditTask, onTaskChange }: { initialType: string; company: CompanyRecord | null; meetings: Meeting[]; calls: CompanyCall[]; emails: CompanyEmail[]; notes: CompanyNote[]; tasks: CompanyTask[]; loading: boolean; error: string; onOpenCall: () => void; onPhoneCall: () => void; onOpenEmail: () => void; onComposeEmail: () => void; onOpenMeeting: () => void; onOpenNote: () => void; onEditNote: (note: CompanyNote) => void; onCreateTask: () => void; onEditTask: (task: CompanyTask) => void; onTaskChange: () => Promise<void> }) {
  const [events, setEvents] = useState<CompanyActivityEvent[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [eventError, setEventError] = useState("");
  const [search, setSearch] = useState("");
  const [type, setType] = useState(initialType);
  const [source, setSource] = useState("all");
  // Overview's "View all" links land here with the matching category already selected.
  useEffect(() => { setType(initialType); }, [initialType]);
  const loadEvents = async (reset = false) => {
    if (!company || loadingEvents) return;
    setLoadingEvents(true); setEventError("");
    try {
      const params = new URLSearchParams({ limit: "25", type, source });
      if (search.trim()) params.set("search", search.trim());
      if (!reset && cursor) params.set("cursor", cursor);
      const response = await fetch(`${API_URL}/companies/${encodeURIComponent(company.id)}/activity-events?${params}`, { headers: createHeaders(createIdempotencyKey()), cache: "no-store" });
      if (!response.ok) throw new Error("Unable to load activity history");
      const payload = await response.json() as { items: CompanyActivityEvent[]; nextCursor: string | null; hasMore: boolean };
      setEvents((current) => reset ? payload.items : [...current, ...payload.items]); setCursor(payload.nextCursor); setHasMore(payload.hasMore);
    } catch (error) { setEventError(error instanceof Error ? error.message : "Unable to load activity history"); } finally { setLoadingEvents(false); }
  };
  useEffect(() => { setCursor(null); void loadEvents(true); }, [company?.id, type, source]);
  useEffect(() => { if (!company) return; const timer = window.setInterval(() => void loadEvents(true), 30000); return () => window.clearInterval(timer); }, [company?.id, type, source, search, cursor]);
  if (type === "EMAIL") return <EmailsActivityView company={company} emails={emails} tasks={tasks} onOpenEmail={onOpenEmail} onComposeEmail={onComposeEmail} onEditTask={onEditTask} type={type} setType={setType} />;
  if (type === "CALL") return <CallsActivityView company={company} calls={calls} tasks={tasks} onOpenCall={onOpenCall} onPhoneCall={onPhoneCall} onEditTask={onEditTask} type={type} setType={setType} />;
  if (type === "TASK") return <section className="rounded-xl border border-[#dbe4ed] bg-white shadow-sm"><div className="border-b border-[#dbe4ed] p-4"><h2 className="mb-3 text-xl font-bold text-[#213343]">All activity</h2><ActivityCategoryBar type={type} setType={setType} /></div><div className="px-4"><TaskActivityList company={company} tasks={tasks} onCreateTask={onCreateTask} onEditTask={onEditTask} onTaskChange={onTaskChange} /></div></section>;
  if (type === "NOTE") return <NotesActivityView company={company} notes={notes} calls={calls} tasks={tasks} onOpenNote={onOpenNote} onEditNote={onEditNote} type={type} setType={setType} />;
  if (type === "MEETING") return <section className="rounded-xl border border-[#dbe4ed] bg-white shadow-sm"><div className="border-b border-[#dbe4ed] p-4"><h2 className="mb-3 text-xl font-bold text-[#213343]">All activity</h2><ActivityCategoryBar type={type} setType={setType} /></div><div className="p-4"><div className="mb-4 flex items-center justify-between"><h3 className="text-lg font-bold text-[#213343]">Meetings</h3><div className="flex items-center gap-3"><span className="rounded-full bg-[#e8eef4] px-3 py-1 text-xs font-semibold text-[#516f90]">{meetings.length}</span><button className="rounded-md bg-[#ff5c35] px-4 py-2 text-sm font-semibold text-white" type="button" onClick={onOpenMeeting}>Add meeting</button></div></div>{meetings.length ? <div className="space-y-3">{meetings.map((meeting) => <TimelineCard key={meeting.id} title={meeting.name} date={new Date(meeting.activityAt).toLocaleString()} body={[meeting.type, meeting.location].filter(Boolean).join(" · ") || "Account meeting"} outcome={meeting.outcome} />)}</div> : <p className="rounded-lg border border-dashed border-[#cbd6e2] p-5 text-sm text-[#516f90]">No meetings linked to this company yet.</p>}</div></section>;
  const format = activityValue;
  const labels = activitySourceLabels;
  const summary = activitySummary;
  const icon = (event: CompanyActivityEvent) => activityIcon(event.eventType);
  const activityTabs = [["All activities", "all"], ["Notes", "NOTE"], ["Emails", "EMAIL"], ["Calls", "CALL"], ["Tasks", "TASK"], ["Meetings", "MEETING"]] as const;
  return <section className="rounded-xl border border-[#dbe4ed] bg-white shadow-sm"><div className="border-b border-[#dbe4ed] p-4"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold text-[#213343]">All activity</h2><button className="text-sm font-semibold text-[#007a8a]" type="button" onClick={() => void loadEvents(true)}>Refresh</button></div><div className="mt-4 flex gap-6 overflow-x-auto border-b border-[#dbe4ed] text-sm font-semibold text-[#516f90]">{activityTabs.map(([label, value]) => <button className={`shrink-0 border-b-4 px-1 pb-3 pt-2 ${type === value ? "border-[#ff5c35] text-[#213343]" : "border-transparent"}`} key={value} type="button" onClick={() => setType(value)}>{label}</button>)}</div><div className="mt-4 grid gap-2 md:grid-cols-[minmax(0,1fr)_150px_150px_auto]"><input className="rounded-md border border-[#cbd6e2] px-3 py-2 text-sm" placeholder="Search activity" value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { setCursor(null); void loadEvents(true); } }} /><select className="rounded-md border border-[#cbd6e2] px-3 py-2 text-sm" value={type} onChange={(event) => setType(event.target.value)}><option value="all">All activity</option><option value="COMPANY">Company</option><option value="DEAL">Deals</option><option value="CONTACT">Contacts</option><option value="TASK">Tasks</option><option value="MEETING">Meetings</option><option value="CALL">Calls</option><option value="EMAIL">Emails</option><option value="NOTE">Notes</option><option value="DOCUMENT">Quotations &amp; PIs</option><option value="FILE">Files</option><option value="ASSOCIATION">Associations</option></select><select className="rounded-md border border-[#cbd6e2] px-3 py-2 text-sm" value={source} onChange={(event) => setSource(event.target.value)}><option value="all">All sources</option><option value="USER_ACTION">User action</option><option value="IMPORT">Import</option><option value="AUTOMATION">Automation</option><option value="INTEGRATION">Integration</option><option value="SYSTEM">System</option></select><button className="rounded-md border px-3 py-2 text-sm" type="button" onClick={() => { setSearch(""); setType("all"); setSource("all"); }}>Clear</button></div></div><div className="p-4">{eventError ? <div className="rounded-md bg-red-50 p-4 text-sm text-red-700">{eventError}<button className="ml-3 font-semibold underline" type="button" onClick={() => void loadEvents(true)}>Retry</button></div> : null}{loadingEvents && !events.length ? <p className="py-8 text-center text-sm text-[#516f90]">Loading activity...</p> : events.length ? <div className="divide-y divide-[#e7edf3]">{events.map((event) => <details className="group py-4" key={event.id}><summary className="flex cursor-pointer list-none gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#eef6f6] text-xs font-bold text-[#007a8a]">{icon(event)}</span><span className="min-w-0 flex-1"><span className="block font-semibold text-[#213343]">{event.actor?.name || event.actorLabelSnapshot} {event.action} {labels[event.sourceType] ?? event.sourceType.toLowerCase()} {event.sourceId && (event.sourceType === "CONTACT" || event.sourceType === "COMPANY") ? <Link className="text-[#007a8a] underline-offset-2 hover:underline" href={event.sourceType === "CONTACT" ? `/contacts/${event.sourceId}` : `/companies/${event.sourceId}`} onClick={(linkEvent) => linkEvent.stopPropagation()}>“{event.sourceLabelSnapshot}”</Link> : <span className="text-[#007a8a]">“{event.sourceLabelSnapshot}”</span>}</span><span className="block truncate text-sm text-[#516f90]">{summary(event)}</span><span className="block text-xs text-[#516f90]">{new Date(event.occurredAt).toLocaleString()}</span></span><ChevronDown className="h-4 w-4 transition group-open:rotate-180" /></summary>{event.action === "created" && event.afterValues ? <div className="ml-11 mt-3 grid gap-2 rounded-md bg-[#f7f9fb] p-3 text-sm sm:grid-cols-2">{Object.entries(event.afterValues).map(([key, value]) => <div key={key}><span className="text-xs text-[#516f90]">{activityFieldLabel(key)}</span><p className="break-words font-semibold">{format(value)}</p></div>)}</div> : null}{event.changedFields?.length ? <div className="ml-11 mt-3 overflow-x-auto rounded-md border border-[#e7edf3]"><table className="w-full text-left text-xs"><thead className="bg-[#f7f9fb] text-[#516f90]"><tr><th className="px-3 py-2">Field</th><th className="px-3 py-2">Previous</th><th className="px-3 py-2">New</th></tr></thead><tbody>{event.changedFields.map((field) => <tr className="border-t border-[#e7edf3]" key={field.field}><td className="px-3 py-2 font-semibold">{activityFieldLabel(field.field, field.label)}</td><td className="px-3 py-2">{format(field.previous)}</td><td className="px-3 py-2">{format(field.next)}</td></tr>)}</tbody></table></div> : null}</details>)}</div> : <p className="py-8 text-center text-sm text-[#516f90]">No activity recorded for this company.</p>}{hasMore ? <button className="mt-4 w-full rounded-md border px-4 py-2 text-sm font-semibold" type="button" disabled={loadingEvents} onClick={() => void loadEvents(false)}>{loadingEvents ? "Loading..." : "Load more"}</button> : null}</div></section>;
}

function LegacyActivityWorkspace({ company, meetings, notes, tasks, loading, error, onCreateTask, onEditTask, onTaskChange }: { company: CompanyRecord | null; meetings: Meeting[]; notes: CompanyNote[]; tasks: CompanyTask[]; loading: boolean; error: string; onCreateTask: () => void; onEditTask: (task: CompanyTask) => void; onTaskChange: () => Promise<void> }) {
  const [activeActivityTab, setActiveActivityTab] = useState("All activities");
  const meetingTabActive = activeActivityTab === "Meetings";
  const taskTabActive = activeActivityTab === "Tasks";
  const taskIndicator = tasks.length > 0 && tasks.every((task) => Boolean(task.doneAt)) ? "border-[#16a34a]" : "border-[#dc2626]";
  return (
    <section className="rounded-lg border border-[#dbe4ed] bg-white shadow-sm">
      <div className="bg-[#f3f4f6] p-4">
        <div className="border-b border-[#cbd6e2]">
          <div className="flex flex-wrap gap-1 text-sm font-semibold text-[#343a40]">
            {["All activities", "Notes", "Emails", "Calls", "Tasks", "Meetings"].map((item, index) => (
              <button type="button" onClick={() => setActiveActivityTab(item)} className={`mr-3 px-0 py-3 ${activeActivityTab === item ? `border-b-4 ${item === "Tasks" ? taskIndicator : "border-[#343a40]"} text-[#111827]` : "text-[#516f90]"}`} key={item}>
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <label className="flex h-10 w-[250px] max-w-full items-center gap-2 rounded-full border border-[#9fb3c8] bg-white px-4 text-[#516f90]">
            <input className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-[#516f90]" placeholder="Search activities" />
            <Search className="h-4 w-4" />
          </label>
          <button className="inline-flex items-center gap-1 self-start text-xs font-bold text-[#343a40] xl:self-auto">
            Collapse all
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button className="inline-flex items-center gap-3 rounded-md bg-[#e8e8e8] px-4 py-2 text-xs font-bold">
            Activity (17/29)
            <ChevronDown className="h-4 w-4" />
            <span className="text-base font-normal text-[#516f90]">x</span>
          </button>
          <FilterButton label="All time" />
          <FilterButton label="Activity assigned to" />
          <button className="px-2 py-3 text-sm font-bold text-[#343a40]">Clear all</button>
        </div>

        {taskTabActive ? <TaskActivityList company={company} tasks={tasks} onCreateTask={onCreateTask} onEditTask={onEditTask} onTaskChange={onTaskChange} /> : null}
        {!taskTabActive && (meetingTabActive || activeActivityTab === "All activities") ? <>
        <div className="mt-5 flex items-center justify-between gap-3"><h3 className="text-lg font-medium text-[#343a40]">{meetingTabActive ? "All meetings" : "Meetings"}</h3><span className="rounded-full bg-[#e8eef4] px-3 py-1 text-xs font-semibold text-[#516f90]">{meetings.length} {meetings.length === 1 ? "meeting" : "meetings"}</span></div>
        <div className="mt-4 space-y-4">
          {loading ? <p className="rounded-lg border border-dashed border-[#cbd6e2] p-5 text-sm text-[#516f90]">Loading meetings...</p> : null}
          {error ? <p className="rounded-lg border border-dashed border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</p> : null}
          {meetings.length ? meetings.map((meeting) => <TimelineCard key={meeting.id} title={meeting.name} date={new Date(meeting.activityAt).toLocaleString()} body={[meeting.type, meeting.location].filter(Boolean).join(" · ") || "Account meeting"} outcome={meeting.outcome} />) : <p className="rounded-lg border border-dashed border-[#cbd6e2] p-5 text-sm text-[#516f90]">No meetings linked to this company yet.</p>}
        </div></> : null}

        {(activeActivityTab === "All activities" || activeActivityTab === "Notes") && notes.length ? <><h3 className="mt-6 text-lg font-medium text-[#343a40]">Notes</h3><div className="mt-4 space-y-3">{notes.map((note) => <article className="rounded-2xl border border-[#d0d7de] bg-white p-4" key={note.id}><h4 className="font-bold text-[#213343]">{note.title || "Note"}</h4><div className="prose prose-sm mt-2 max-w-none text-[#343a40]" dangerouslySetInnerHTML={{ __html: note.body }} /><p className="mt-3 text-xs text-[#516f90]">{new Date(note.createdAt).toLocaleString()}</p></article>)}</div></> : null}

        <h3 className={activeActivityTab === "All activities" ? "mt-6 text-lg font-medium text-[#343a40]" : "hidden"}>October 2026</h3>
        <div className={activeActivityTab === "All activities" ? "mt-4 space-y-3" : "hidden"}>
          <TimelineCard
            title="Logged call"
            date="Oct 12, 2026 at 1:29 PM GMT+5:30"
            body="(Sample call) Brought Maria through our latest product line. She's interested and is going to get back to me."
          />
          <TimelineCard
            title="Record Enriched"
            date="Oct 12, 2026 at 1:29 PM GMT+5:30"
            body="2 properties were updated: Account name, Logo URL."
          />
        </div>
      </div>
    </section>
  );
}

function TaskActivityListLegacy({ company, tasks, onCreateTask, onEditTask, onTaskChange }: { company: CompanyRecord | null; tasks: CompanyTask[]; onCreateTask: () => void; onEditTask: (task: CompanyTask) => void; onTaskChange: () => Promise<void> }) {
  const [savingId, setSavingId] = useState("");
  useEffect(() => {
    const bindings: Array<{ element: HTMLElement; handler: (event: MouseEvent) => void }> = [];
    tasks.forEach((task) => {
      const element = Array.from(document.querySelectorAll<HTMLElement>("article")).find((item) => item.textContent?.includes(task.title));
      if (!element) return;
      const handler = (event: MouseEvent) => { if ((event.target as HTMLElement).closest("input,button")) return; onEditTask(task); };
      element.classList.add("cursor-pointer"); element.addEventListener("click", handler); bindings.push({ element, handler });
    });
    return () => bindings.forEach(({ element, handler }) => element.removeEventListener("click", handler));
  }, [tasks, onEditTask]);
  const toggle = async (task: CompanyTask) => {
    setSavingId(task.id);
    try {
      const response = await fetch(`${API_URL}/tasks/${task.id}`, { method: "PATCH", headers: createHeaders(createIdempotencyKey()), body: JSON.stringify({ doneAt: task.doneAt ? null : new Date().toISOString() }) });
      if (!response.ok) throw new Error("Unable to update task");
      await onTaskChange();
    } finally { setSavingId(""); }
  };
  return <section className="mt-5"><div className="flex items-center justify-between gap-3"><h3 className="text-lg font-medium text-[#343a40]">Tasks</h3><div className="flex items-center gap-2"><span className="rounded-full bg-[#e8eef4] px-3 py-1 text-xs font-semibold text-[#516f90]">{tasks.length} {tasks.length === 1 ? "task" : "tasks"}</span><button className="rounded-md bg-[#006b70] px-3 py-2 text-xs font-semibold text-white" type="button" onClick={onCreateTask}>+ Create task</button></div></div><div className="mt-4 space-y-2">{tasks.length ? tasks.map((task) => <article className={`flex items-start gap-3 rounded-lg border border-[#dbe4ed] bg-white p-3 ${task.doneAt ? "opacity-60" : ""}`} key={task.id}><input className="mt-1 h-4 w-4 accent-[#006b70]" type="checkbox" checked={Boolean(task.doneAt)} disabled={savingId === task.id} onChange={() => void toggle(task)} aria-label={`Mark ${task.title} ${task.doneAt ? "incomplete" : "complete"}`} /><div className="min-w-0 flex-1"><p className={`font-semibold text-[#213343] ${task.doneAt ? "line-through" : ""}`}>{task.title}</p><p className="mt-1 text-xs text-[#516f90]">{task.dueAt ? new Date(task.dueAt).toLocaleString() : "No due date"} · {task.taskType || "To-do"} · Priority: {task.priority || "None"} · {task.assignee?.name || "Unassigned"}</p>{task.notes ? <p className="mt-1 truncate text-xs text-[#8293a6]">{task.notes}</p> : null}</div></article>) : <div className="rounded-lg border border-dashed border-[#cbd6e2] p-5 text-sm text-[#516f90]">No tasks linked to this company yet.</div>}</div></section>;
}

function TaskActivityListLegacyStyled({ company, tasks, onCreateTask, onEditTask, onTaskChange }: { company: CompanyRecord | null; tasks: CompanyTask[]; onCreateTask: () => void; onEditTask: (task: CompanyTask) => void; onTaskChange: () => Promise<void> }) {
  const [savingId, setSavingId] = useState("");
  const toggle = async (task: CompanyTask) => {
    setSavingId(task.id);
    try {
      const response = await fetch(`${API_URL}/tasks/${task.id}`, { method: "PATCH", headers: createHeaders(createIdempotencyKey()), body: JSON.stringify({ doneAt: task.doneAt ? null : new Date().toISOString() }) });
      if (!response.ok) throw new Error("Unable to update task");
      await onTaskChange();
    } finally { setSavingId(""); }
  };
  return <section className="mt-5"><div className="flex items-center justify-between gap-3"><h3 className="text-lg font-medium text-[#343a40]">Tasks</h3><div className="flex items-center gap-2"><span className="rounded-full bg-[#e8eef4] px-3 py-1 text-xs font-semibold text-[#516f90]">{tasks.length} {tasks.length === 1 ? "task" : "tasks"}</span><button className="rounded-md bg-[#006b70] px-3 py-2 text-xs font-semibold text-white" type="button" onClick={onCreateTask}>+ Create task</button></div></div><div className="mt-4 space-y-2">{tasks.length ? tasks.map((task) => <article className={`flex cursor-pointer items-start gap-3 rounded-lg border border-[#dbe4ed] bg-white p-3 ${task.doneAt ? "opacity-60" : ""}`} key={task.id} onClick={(event) => { if ((event.target as HTMLElement).closest("input,button")) return; onEditTask(task); }}><input className="mt-1 h-4 w-4 accent-[#006b70]" type="checkbox" checked={Boolean(task.doneAt)} disabled={savingId === task.id} onChange={() => void toggle(task)} aria-label={`Mark ${task.title} ${task.doneAt ? "incomplete" : "complete"}`} /><div className="min-w-0 flex-1"><p className={`font-semibold text-[#213343] ${task.doneAt ? "line-through" : ""}`}>{task.title}</p><p className="mt-1 text-xs text-[#516f90]">{task.dueAt ? new Date(task.dueAt).toLocaleString() : "No due date"} · {task.taskType || "To-do"} · Priority: {task.priority || "None"} · {task.assignee?.name || "Unassigned"}</p>{task.notes ? <div className="prose prose-xs mt-2 line-clamp-3 max-w-none text-xs text-[#8293a6]" dangerouslySetInnerHTML={{ __html: sanitizeTaskNotes(task.notes) }} /> : null}</div></article>) : <div className="rounded-lg border border-dashed border-[#cbd6e2] p-5 text-sm text-[#516f90]">No tasks linked to this company yet.</div>}</div></section>;
}

function TaskActivityListLegacyOptimistic({ company, tasks, onCreateTask, onEditTask, onTaskChange }: { company: CompanyRecord | null; tasks: CompanyTask[]; onCreateTask: () => void; onEditTask: (task: CompanyTask) => void; onTaskChange: () => Promise<void> }) {
  const [savingId, setSavingId] = useState("");
  const toggle = async (task: CompanyTask) => { setSavingId(task.id); try { const response = await fetch(`${API_URL}/tasks/${task.id}`, { method: "PATCH", headers: createHeaders(createIdempotencyKey()), body: JSON.stringify({ doneAt: task.doneAt ? null : new Date().toISOString() }) }); if (!response.ok) throw new Error("Unable to update task"); await onTaskChange(); } finally { setSavingId(""); } };
  const priorityStyle = (priority?: string | null) => ({ LOW: "bg-[#2563eb] text-white", MEDIUM: "bg-[#d97706] text-white", HIGH: "bg-[#ea580c] text-white", URGENT: "bg-[#dc2626] text-white" }[priority || ""] || "bg-[#64748b] text-white");
  return <section className="mt-5"><div className="flex items-center justify-between gap-3"><h3 className="text-lg font-medium text-[#343a40]">Tasks</h3><div className="flex items-center gap-2"><span className="rounded-full bg-[#e8eef4] px-3 py-1 text-xs font-semibold text-[#516f90]">{tasks.length} {tasks.length === 1 ? "task" : "tasks"}</span><button className="rounded-md bg-[#006b70] px-3 py-2 text-xs font-semibold text-white" type="button" onClick={onCreateTask}>+ Create task</button></div></div><div className="mt-4 space-y-2">{tasks.length ? tasks.map((task) => <article className={`flex cursor-pointer items-start gap-3 rounded-lg border border-[#dbe4ed] bg-white p-3 shadow-sm transition hover:border-[#8da4b8] ${task.doneAt ? "opacity-60" : ""}`} key={task.id} onClick={(event) => { if ((event.target as HTMLElement).closest("input,button")) return; onEditTask(task); }}><input className="mt-1 h-4 w-4 accent-[#006b70]" type="checkbox" checked={Boolean(task.doneAt)} disabled={savingId === task.id} onChange={() => void toggle(task)} aria-label={`Mark ${task.title} ${task.doneAt ? "incomplete" : "complete"}`} /><div className="min-w-0 flex-1"><p className={`font-semibold text-[#213343] ${task.doneAt ? "line-through" : ""}`}>{task.title}</p><div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#516f90]"><span className="rounded bg-[#eef3f8] px-2 py-1">{task.dueAt ? new Date(task.dueAt).toLocaleString() : "No due date"}</span><span className="rounded bg-[#eef3f8] px-2 py-1">{taskTypeLabel(task.taskType)}</span><span className={`rounded px-2 py-1 font-bold ${priorityStyle(task.priority)}`}>Priority: {task.priority || "None"}</span><span className="rounded bg-[#eef3f8] px-2 py-1">{task.assignee?.name || "Unassigned"}</span></div>{task.notes ? <div className="prose prose-xs mt-2 line-clamp-3 max-w-none text-xs text-[#8293a6]" dangerouslySetInnerHTML={{ __html: sanitizeTaskNotes(task.notes) }} /> : null}</div></article>) : <div className="rounded-lg border border-dashed border-[#cbd6e2] p-5 text-sm text-[#516f90]">No tasks linked to this company yet.</div>}</div></section>;
}

const taskStatuses = [{ value: "TODO", label: "To Do", color: "#1683ff", bg: "#eaf3ff" }, { value: "IN_PROGRESS", label: "In Progress", color: "#16834f", bg: "#eaf8f0" }, { value: "WAITING", label: "Waiting", color: "#a06400", bg: "#fff5df" }, { value: "COMPLETED", label: "Completed", color: "#007d68", bg: "#e5f8f2" }] as const;

function StatusDropdown({ value, disabled, onChange }: { value: string; disabled?: boolean; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(0);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0, width: 0 });
  const rootRef = useRef<HTMLDivElement>(null);
  const currentIndex = Math.max(0, taskStatuses.findIndex((item) => item.value === value));
  const current = taskStatuses[currentIndex];
  useEffect(() => { if (!open) return; const updatePosition = () => { const button = rootRef.current?.querySelector("button"); if (!button) return; const bounds = button.getBoundingClientRect(); setMenuPosition({ top: bounds.bottom + 4, left: bounds.left, width: Math.max(bounds.width, 150) }); }; const close = (event: MouseEvent) => { if (!rootRef.current?.contains(event.target as Node) && !(event.target as HTMLElement).closest("[data-task-status-menu]")) setOpen(false); }; const key = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); }; updatePosition(); window.addEventListener("resize", updatePosition); window.addEventListener("scroll", updatePosition, true); document.addEventListener("mousedown", close); document.addEventListener("keydown", key); return () => { window.removeEventListener("resize", updatePosition); window.removeEventListener("scroll", updatePosition, true); document.removeEventListener("mousedown", close); document.removeEventListener("keydown", key); }; }, [open]);
  const choose = (index: number) => { onChange(taskStatuses[index].value); setOpen(false); };
  return <div className="relative" ref={rootRef} onKeyDown={(event) => { if (!open && (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ")) { event.preventDefault(); setOpen(true); setFocused(currentIndex); } else if (open && event.key === "ArrowDown") { event.preventDefault(); setFocused((index) => (index + 1) % taskStatuses.length); } else if (open && event.key === "ArrowUp") { event.preventDefault(); setFocused((index) => (index - 1 + taskStatuses.length) % taskStatuses.length); } else if (open && event.key === "Enter") { event.preventDefault(); choose(focused); } }}><button className="inline-flex min-w-[125px] items-center justify-between gap-2 rounded-md px-3 py-1.5 text-xs font-semibold shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60" style={{ backgroundColor: current.bg, color: current.color }} type="button" disabled={disabled} aria-haspopup="listbox" aria-expanded={open} onClick={() => { setOpen((isOpen) => !isOpen); setFocused(currentIndex); }}>{current.label}<ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} /></button>{open ? <div data-task-status-menu className="fixed z-[9999] overflow-hidden rounded-md border border-[#cbd6e2] bg-white p-1 shadow-2xl" style={{ top: menuPosition.top, left: menuPosition.left, width: menuPosition.width }} role="listbox" aria-label="Task status" onMouseDown={(event) => event.stopPropagation()}>{taskStatuses.map((item, index) => <button className={`flex w-full items-center rounded px-3 py-2 text-left text-xs font-semibold transition ${focused === index ? "ring-2 ring-inset ring-[#1683ff]" : ""}`} style={{ color: item.color, backgroundColor: item.bg }} role="option" aria-selected={item.value === value} type="button" key={item.value} onMouseEnter={() => setFocused(index)} onClick={() => choose(index)}>{item.label}</button>)}</div> : null}</div>;
}

function TaskActivityList({ company, tasks, onCreateTask, onEditTask, onTaskChange }: { company: CompanyRecord | null; tasks: CompanyTask[]; onCreateTask: () => void; onEditTask: (task: CompanyTask) => void; onTaskChange: () => Promise<void> }) {
  const [savingId, setSavingId] = useState("");
  const [statusError, setStatusError] = useState("");
  const statusOf = (task: CompanyTask) => task.status || (task.doneAt ? "COMPLETED" : "TODO");
  const updateStatus = async (task: CompanyTask, status: string) => {
    setSavingId(task.id);
    setStatusError("");
    try {
      const response = await fetch(`${API_URL}/tasks/${task.id}`, { method: "PATCH", headers: createHeaders(createIdempotencyKey()), body: JSON.stringify({ status }) });
      const payload = await response.json().catch(() => null) as { message?: string | string[] } | null;
      if (!response.ok) throw new Error([payload?.message].flat().filter(Boolean).join(", ") || "Unable to update task status");
      await onTaskChange();
    } catch (caught) {
      setStatusError(caught instanceof Error ? caught.message : "Unable to update task status");
    } finally { setSavingId(""); }
  };
  const toggle = async (task: CompanyTask) => { await updateStatus(task, statusOf(task) === "COMPLETED" ? "TODO" : "COMPLETED"); };
  const priorityStyle = (priority?: string | null) => ({ LOW: "bg-[#2563eb] text-white", MEDIUM: "bg-[#d97706] text-white", HIGH: "bg-[#ea580c] text-white", URGENT: "bg-[#dc2626] text-white" }[priority || ""] || "bg-[#64748b] text-white");
  return <section className="mt-5"><div className="flex items-center justify-between gap-3"><h3 className="text-lg font-medium text-[#343a40]">Tasks</h3><div className="flex items-center gap-2"><span className="rounded-full bg-[#e8eef4] px-3 py-1 text-xs font-semibold text-[#516f90]">{tasks.length} {tasks.length === 1 ? "task" : "tasks"}</span><button className="rounded-md bg-[#006b70] px-3 py-2 text-xs font-semibold text-white" type="button" onClick={onCreateTask}>+ Create task</button></div></div>{statusError ? <p className="mt-3 rounded-md border border-[#f5c2c7] bg-[#fdeced] px-3 py-2 text-xs font-semibold text-[#b02a37]" role="alert">{statusError}</p> : null}<div className="mt-4 space-y-2">{tasks.length ? tasks.map((task) => { const isDone = statusOf(task) === "COMPLETED"; return <article className={`flex cursor-pointer items-start gap-3 rounded-lg border border-[#dbe4ed] bg-white p-3 shadow-sm transition hover:border-[#8da4b8] ${isDone ? "opacity-60" : ""}`} key={task.id} onClick={(event) => { if ((event.target as HTMLElement).closest("input,button,select")) return; onEditTask(task); }}><input className="mt-1 h-4 w-4 accent-[#006b70]" type="checkbox" checked={isDone} disabled={savingId === task.id} onChange={() => void toggle(task)} aria-label={`Mark ${task.title} ${isDone ? "incomplete" : "complete"}`} /><div className="min-w-0 flex-1"><p className={`font-semibold text-[#213343] ${isDone ? "line-through" : ""}`}>{task.title}</p><div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#516f90]"><StatusDropdown value={statusOf(task)} disabled={savingId === task.id} onChange={(value) => void updateStatus(task, value)} /><span className="rounded bg-[#eef3f8] px-2 py-1">{task.dueAt ? new Date(task.dueAt).toLocaleString() : "No due date"}</span><span className="rounded bg-[#eef3f8] px-2 py-1">{taskTypeLabel(task.taskType)}</span><span className={`rounded px-2 py-1 font-bold ${priorityStyle(task.priority)}`}>Priority: {task.priority || "None"}</span><span className="rounded bg-[#eef3f8] px-2 py-1">{task.assignee?.name || "Unassigned"}</span></div>{task.notes ? <div className="prose prose-xs mt-2 line-clamp-3 max-w-none text-xs text-[#8293a6]" dangerouslySetInnerHTML={{ __html: sanitizeTaskNotes(task.notes) }} /> : null}</div></article>; }) : <div className="rounded-lg border border-dashed border-[#cbd6e2] p-5 text-sm text-[#516f90]">No tasks linked to this company yet.</div>}</div></section>;
}

function plainText(value: string) {
  return value.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

function sanitizeTaskNotes(value: string) {
  return value
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/\s+on[a-z]+\s*=\s*(['"]).*?\1/gi, "")
    .replace(/javascript:/gi, "")
    .replace(/<(?!\/?(?:strong|b|em|i|u|s|blockquote|p|br|div|ul|ol|li|a|input)(?:\s[^>]*)?>)[^>]*>/gi, "")
    .replace(/<input(?![^>]*type=["']checkbox["'])[^>]*>/gi, "");
}

function CreateTaskModal({ company, users, task, onClose, onSaved }: { company: CompanyRecord; users: Array<{ id: string; name: string }>; task?: CompanyTask | null; onClose: () => void; onSaved: () => Promise<void> }) {
  const [form, setForm] = useState({ title: task?.title || "", dueAt: toLocalDateTimeInput(task?.dueAt), reminderAt: toLocalDateTimeInput(task?.reminderAt), taskType: task?.taskType || "TODO", priority: task?.priority || "", queue: task?.queue || "", assigneeId: task?.assignee?.id || users[0]?.id || "", notes: task?.notes || "" });
  const [saving, setSaving] = useState(false); const [error, setError] = useState(""); const [active, setActive] = useState({ bold: false, italic: false, underline: false, bullet: false, number: false }); const editorRef = useRef<HTMLDivElement>(null); const rangeRef = useRef<Range | null>(null);
  const update = (field: keyof typeof form, value: string) => setForm((current) => ({ ...current, [field]: value }));
  useEffect(() => { if (editorRef.current) editorRef.current.innerHTML = form.notes || ""; }, [task?.id]);
  useEffect(() => { const buttons = document.querySelectorAll<HTMLButtonElement>('form button[type="submit"]'); const button = buttons[buttons.length - 1]; if (!button) return; const valid = form.title.trim().length > 0; button.classList.toggle("bg-[#006b70]", valid); button.classList.toggle("text-white", valid); button.classList.toggle("bg-[#f1f1f1]", !valid); button.classList.toggle("text-[#888]", !valid); button.textContent = saving ? (task ? "Saving..." : "Creating...") : (task ? "Save" : "Create task"); }, [form.title, saving, task]);
  const refreshState = () => { const selection = window.getSelection(); if (!selection?.rangeCount || !editorRef.current?.contains(selection.anchorNode)) return; const parent = selection.anchorNode?.parentElement; setActive({ bold: document.queryCommandState("bold"), italic: document.queryCommandState("italic"), underline: document.queryCommandState("underline"), bullet: Boolean(parent?.closest("ul")), number: Boolean(parent?.closest("ol")) }); rangeRef.current = selection.getRangeAt(0).cloneRange(); };
  useEffect(() => { const handler = () => refreshState(); document.addEventListener("selectionchange", handler); return () => document.removeEventListener("selectionchange", handler); }, []);
  const format = (command: string, value?: string) => {
    editorRef.current?.focus();
    const selection = window.getSelection();
    if (rangeRef.current && selection) { selection.removeAllRanges(); selection.addRange(rangeRef.current); }
    try {
      document.execCommand("styleWithCSS", false, "false");
      if (command === "insertUnorderedList") {
        document.execCommand("insertHTML", false, '<div><input type="checkbox" /> <span></span></div>');
      } else {
        document.execCommand(command, false, value);
      }
    } catch { /* unsupported */ }
    if (editorRef.current) update("notes", editorRef.current.innerHTML);
    refreshState();
  };
  const insertImage = (url: string) => { if (url.trim()) format("insertImage", url.trim()); };
  const submit = async (event: React.FormEvent) => { event.preventDefault(); if (saving) return; setSaving(true); setError(""); try { const response = await fetch(`${API_URL}/tasks${task ? `/${task.id}` : ""}`, { method: task ? "PATCH" : "POST", headers: createHeaders(createIdempotencyKey()), body: JSON.stringify({ ...form, notes: sanitizeTaskNotes(form.notes), companyId: company.id, dueAt: form.dueAt || null, reminderAt: form.reminderAt || null, priority: form.priority || null, queue: form.queue || null, assigneeId: form.assigneeId || null }) }); const payload = await response.json().catch(() => null) as { message?: string } | null; if (!response.ok) throw new Error(payload?.message || "Unable to save task"); await onSaved(); } catch (caught) { setError(caught instanceof Error ? caught.message : "Unable to save task"); } finally { setSaving(false); } };
  const tool = (isActive: boolean) => `rounded border px-2 py-1 text-sm font-semibold ${isActive ? "border-[#006b70] bg-[#d8eeee] text-[#005c5f] ring-1 ring-[#006b70]" : "border-transparent text-[#213343] hover:border-[#cbd6e2] hover:bg-[#f7f9fb]"}`;
  return <div className="fixed inset-0 z-[100] flex h-dvh items-center justify-center bg-black/30 p-3" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }} role="dialog" aria-modal="true"><form className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl" onMouseDown={(event) => event.stopPropagation()} onSubmit={submit}><div className="flex shrink-0 items-center justify-between border-b px-5 py-3"><h2 className="text-xl font-bold">Task</h2><button type="button" onClick={onClose} aria-label="Close task form"><X className="h-5 w-5" /></button></div><div className="min-h-0 flex-1 overflow-y-auto"><div className="p-5"><input className="w-full border-0 p-0 text-base font-semibold outline-none placeholder:text-[#666]" placeholder="Enter a task title" required value={form.title} onChange={(event) => update("title", event.target.value)} /><div className="mt-7 grid gap-5 sm:grid-cols-2"><label className="text-sm text-[#666]">Due date<input className="mt-2 w-full rounded border px-2 py-2 font-normal" type="datetime-local" value={form.dueAt} onChange={(event) => update("dueAt", event.target.value)} /></label><label className="text-sm text-[#666]">Reminder<select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.reminderAt} onChange={(event) => update("reminderAt", event.target.value)}><option value="">No reminder</option><option value="15">15 minutes before</option><option value="60">1 hour before</option></select></label></div></div><div className="grid grid-cols-2 gap-4 border-y px-5 py-4 sm:grid-cols-4"><label className="text-sm text-[#666]">Task Type<select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.taskType} onChange={(event) => update("taskType", event.target.value)}><option value="TODO">To-do</option><option value="CALL">Call</option><option value="EMAIL">Email</option></select></label><label className="text-sm text-[#666]">Priority<select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.priority} onChange={(event) => update("priority", event.target.value)}><option value="">None</option><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="URGENT">Urgent</option></select></label><label className="text-sm text-[#666]">Queue<select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.queue} onChange={(event) => update("queue", event.target.value)}><option value="">None</option><option>Sales</option><option>Support</option></select></label><label className="text-sm text-[#666]">Assigned to<select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.assigneeId} onChange={(event) => update("assigneeId", event.target.value)}><option value="">Unassigned</option>{users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}</select></label></div><div className="p-5"><div ref={editorRef} contentEditable suppressContentEditableWarning role="textbox" aria-label="Task notes" className="min-h-36 overflow-auto text-sm outline-none empty:before:text-[#aaa] empty:before:content-['Add_notes...']" onInput={(event) => { update("notes", event.currentTarget.innerHTML); refreshState(); }} onMouseUp={refreshState} onKeyUp={refreshState} onFocus={refreshState} /><div className="mt-4 flex flex-wrap items-center gap-1 border-t pt-3"><button className={tool(active.bold)} type="button" aria-label="Bold" aria-pressed={active.bold} onMouseDown={(event) => event.preventDefault()} onClick={() => format("bold")}><strong>B</strong></button><button className={tool(active.italic)} type="button" aria-label="Italic" aria-pressed={active.italic} onMouseDown={(event) => event.preventDefault()} onClick={() => format("italic")}><em>I</em></button><button className={tool(active.underline)} type="button" aria-label="Underline" aria-pressed={active.underline} onMouseDown={(event) => event.preventDefault()} onClick={() => format("underline")}><u>U</u></button><button className={tool(false)} type="button" aria-label="Remove formatting" onMouseDown={(event) => event.preventDefault()} onClick={() => format("removeFormat")}>T‚“</button><button className={tool(active.bullet)} type="button" aria-label="Bulleted list" aria-pressed={active.bullet} onMouseDown={(event) => event.preventDefault()} onClick={() => format("insertUnorderedList")}>€ List</button><button className={tool(active.number)} type="button" aria-label="Numbered list" aria-pressed={active.number} onMouseDown={(event) => event.preventDefault()} onClick={() => format("insertOrderedList")}>1. List</button><button className={tool(false)} type="button" aria-label="Insert link" onMouseDown={(event) => event.preventDefault()} onClick={() => format("createLink", window.prompt("Link URL") || "")}>—</button></div><p className="mt-4 border-t pt-4 text-sm font-bold">Associated with 1 record</p>{error ? <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}</div></div><div className="flex shrink-0 justify-end border-t px-5 py-4"><button className="rounded-full bg-[#f1f1f1] px-6 py-3 font-bold text-[#888] disabled:opacity-60" disabled={saving} type="submit">{saving ? "Creating..." : "Create task"}</button></div></form></div>;
}

function CreateTaskModalLegacyFormatting({ company, users, onClose, onSaved }: { company: CompanyRecord; users: Array<{ id: string; name: string }>; onClose: () => void; onSaved: () => Promise<void> }) {
  const [form, setForm] = useState({ title: "", dueAt: "", reminderAt: "", taskType: "TODO", priority: "", queue: "", assigneeId: users[0]?.id || "", notes: "" });
  const [dueOpen, setDueOpen] = useState(false); const [moreOpen, setMoreOpen] = useState(false); const [saving, setSaving] = useState(false); const [error, setError] = useState(""); const dueRef = useRef<HTMLDivElement>(null); const editorRef = useRef<HTMLDivElement>(null); const selectionRef = useRef<Range | null>(null);
  const update = (field: keyof typeof form, value: string) => setForm((current) => ({ ...current, [field]: value }));
  const addDays = (days: number, business = false) => { const date = new Date(); let added = 0; while (added < days) { date.setDate(date.getDate() + 1); if (!business || (date.getDay() !== 0 && date.getDay() !== 6)) added += 1; } date.setHours(8, 0, 0, 0); return date; };
  const toInput = (date: Date) => { const pad = (value: number) => String(value).padStart(2, "0"); return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`; };
  const dateOptions = [{ label: "Today", date: () => { const date = new Date(); date.setHours(8, 0, 0, 0); return date; } }, { label: "Tomorrow", date: () => addDays(1) }, { label: "In 1 business day", date: () => addDays(1, true) }, { label: "In 2 business days", date: () => addDays(2, true) }, { label: "In 3 business days", date: () => addDays(3, true) }, { label: "In 1 week", date: () => addDays(7) }, { label: "In 2 weeks", date: () => addDays(14) }, { label: "In 1 month", date: () => addDays(30) }, { label: "In 3 months", date: () => addDays(90) }, { label: "In 6 months", date: () => addDays(180) }];
  useEffect(() => { const close = (event: MouseEvent) => { if (dueRef.current && !dueRef.current.contains(event.target as Node)) setDueOpen(false); }; document.addEventListener("mousedown", close); return () => document.removeEventListener("mousedown", close); }, []);
  const selectedDate = form.dueAt ? new Date(form.dueAt) : null; const dueLabel = selectedDate ? selectedDate.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "short" }) : `In 3 business days (${addDays(3, true).toLocaleDateString(undefined, { weekday: "long" })})`;
  const remember = () => { const selection = window.getSelection(); if (selection?.rangeCount && editorRef.current?.contains(selection.anchorNode)) selectionRef.current = selection.getRangeAt(0).cloneRange(); };
  const format = (command: string, value?: string) => { editorRef.current?.focus(); const selection = window.getSelection(); if (selectionRef.current && selection) { selection.removeAllRanges(); selection.addRange(selectionRef.current); } try { document.execCommand(command, false, value); } catch { /* unsupported */ } if (editorRef.current) update("notes", editorRef.current.innerHTML); remember(); };
  const submit = async (event: React.FormEvent) => { event.preventDefault(); if (saving) return; setSaving(true); setError(""); try { const response = await fetch(`${API_URL}/tasks`, { method: "POST", headers: createHeaders(createIdempotencyKey()), body: JSON.stringify({ ...form, companyId: company.id, dueAt: form.dueAt || addDays(3, true).toISOString(), reminderAt: form.reminderAt || null, priority: form.priority || null, queue: form.queue || null, assigneeId: form.assigneeId || null }) }); const payload = await response.json().catch(() => null) as { message?: string } | null; if (!response.ok) throw new Error(payload?.message || "Unable to create task"); await onSaved(); } catch (caught) { setError(caught instanceof Error ? caught.message : "Unable to create task"); } finally { setSaving(false); } };
  const tool = "rounded px-2 py-1 text-sm font-semibold text-[#213343] hover:bg-[#f7f9fb]";
  return <div className="fixed inset-0 z-[100] flex h-dvh items-center justify-center bg-black/30 p-3" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }} role="dialog" aria-modal="true"><form className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl" onMouseDown={(event) => event.stopPropagation()} onSubmit={submit}><div className="flex shrink-0 items-center justify-between border-b px-5 py-3"><h2 className="text-xl font-bold">Task</h2><button type="button" onClick={onClose} aria-label="Close task form"><X className="h-5 w-5" /></button></div><div className="min-h-0 flex-1 overflow-y-auto"><div className="p-5"><input className="w-full border-0 p-0 text-base font-semibold outline-none placeholder:text-[#666]" placeholder="Enter a task title" required value={form.title} onChange={(event) => update("title", event.target.value)} /><div className="mt-7 grid gap-5 sm:grid-cols-2"><div ref={dueRef} className="relative"><p className="text-sm text-[#666]">Due date</p><button className="mt-2 font-bold text-[#343434]" type="button" onClick={() => setDueOpen((open) => !open)}>—· {dueLabel} <span className="ml-2 text-sm">{selectedDate ? selectedDate.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "8:00 AM"}</span></button>{dueOpen ? <div className="absolute left-0 top-full z-40 mt-2 w-80 rounded-lg border border-[#cbd6e2] bg-white p-2 shadow-xl">{dateOptions.map((option) => <button className="block w-full rounded px-3 py-2 text-left text-sm hover:bg-[#f7f9fb]" type="button" key={option.label} onClick={() => { update("dueAt", toInput(option.date())); setDueOpen(false); }}>{option.label} ({option.date().toLocaleDateString(undefined, { weekday: "long" })})</button>)}<label className="mt-1 block border-t px-3 pt-2 text-sm font-semibold">Custom date and time<input className="mt-1 w-full rounded border px-2 py-1 font-normal" type="datetime-local" value={form.dueAt} onChange={(event) => { update("dueAt", event.target.value); setDueOpen(false); }} /></label></div> : null}</div><div><p className="text-sm text-[#666]">Reminder</p><select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.reminderAt} onChange={(event) => update("reminderAt", event.target.value)}><option value="">No reminder</option><option value="15">15 minutes before</option><option value="60">1 hour before</option></select></div></div></div><div className="grid grid-cols-2 gap-4 border-y px-5 py-4 sm:grid-cols-4"><label className="text-sm text-[#666]">Task Type<select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.taskType} onChange={(event) => update("taskType", event.target.value)}><option value="TODO">To-do</option><option value="CALL">Call</option><option value="EMAIL">Email</option></select></label><label className="text-sm text-[#666]">Priority<select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.priority} onChange={(event) => update("priority", event.target.value)}><option value="">None</option><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="URGENT">Urgent</option></select></label><label className="text-sm text-[#666]">Queue<select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.queue} onChange={(event) => update("queue", event.target.value)}><option value="">None</option><option>Sales</option><option>Support</option></select></label><label className="text-sm text-[#666]">Assigned to<select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.assigneeId} onChange={(event) => update("assigneeId", event.target.value)}><option value="">Unassigned</option>{users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}</select></label></div><div className="p-5"><div ref={editorRef} contentEditable suppressContentEditableWarning role="textbox" aria-label="Task notes" data-placeholder="Add notes..." className="min-h-36 overflow-auto text-sm outline-none empty:before:text-[#aaa] empty:before:content-[attr(data-placeholder)]" onFocus={remember} onMouseUp={remember} onKeyUp={remember} onInput={(event) => update("notes", event.currentTarget.innerHTML)} /><div className="relative mt-4 flex flex-wrap items-center gap-1 border-t pt-3"><button className={tool} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => format("bold")}>B</button><button className={`${tool} italic`} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => format("italic")}>I</button><button className={`${tool} underline`} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => format("underline")}>U</button><button className={tool} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => format("removeFormat")}>T‚“</button><button className={tool} type="button" onClick={() => setMoreOpen((open) => !open)}>More</button>{moreOpen ? <div className="absolute bottom-10 left-20 z-20 rounded border bg-white p-1 shadow-lg"><button className="block px-3 py-1 text-left text-sm" type="button" onClick={() => format("strikeThrough")}>Strikethrough</button><button className="block px-3 py-1 text-left text-sm" type="button" onClick={() => format("formatBlock", "blockquote")}>Quote</button></div> : null}<button className={tool} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => format("createLink", window.prompt("Link URL") || "")}>—</button><button className={tool} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => { const url = window.prompt("Image URL"); if (url) format("insertImage", url); }}>–§</button><button className={tool} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => format("insertUnorderedList")}>˜·</button><button className={tool} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => format("insertOrderedList")}>1.</button></div><p className="mt-4 border-t pt-4 text-sm font-bold">Associated with 1 record</p>{error ? <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}</div></div><div className="flex shrink-0 justify-end border-t px-5 py-4"><button className="rounded-full bg-[#f1f1f1] px-6 py-3 font-bold text-[#888] disabled:opacity-60" disabled={saving} type="submit">{saving ? "Creating..." : "Create task"}</button></div></form></div>;
}

function CreateTaskModalLegacyStatic({ company, users, onClose, onSaved }: { company: CompanyRecord; users: Array<{ id: string; name: string }>; onClose: () => void; onSaved: () => Promise<void> }) {
  const [form, setForm] = useState({ title: "", dueAt: "", reminderAt: "", taskType: "TODO", priority: "", queue: "", assigneeId: users[0]?.id || "", notes: "" });
  const [saving, setSaving] = useState(false); const [error, setError] = useState(""); const [moreOpen, setMoreOpen] = useState(false); const editorRef = useRef<HTMLDivElement>(null); const selectionRef = useRef<Range | null>(null);
  const update = (field: keyof typeof form, value: string) => setForm((current) => ({ ...current, [field]: value }));
  const rememberSelection = () => { const selection = window.getSelection(); if (selection?.rangeCount && editorRef.current?.contains(selection.anchorNode)) selectionRef.current = selection.getRangeAt(0).cloneRange(); };
  const applyFormat = (command: string, value?: string) => { editorRef.current?.focus(); const selection = window.getSelection(); if (selectionRef.current && selection) { selection.removeAllRanges(); selection.addRange(selectionRef.current); } try { document.execCommand(command, false, value); } catch { /* unsupported browser command */ } if (editorRef.current) update("notes", editorRef.current.innerHTML); rememberSelection(); };
  const submit = async (event: React.FormEvent) => { event.preventDefault(); if (saving) return; setSaving(true); setError(""); try { const response = await fetch(`${API_URL}/tasks`, { method: "POST", headers: createHeaders(createIdempotencyKey()), body: JSON.stringify({ ...form, notes: sanitizeTaskNotes(form.notes), companyId: company.id, dueAt: form.dueAt || null, reminderAt: form.reminderAt || null, priority: form.priority || null, queue: form.queue || null, assigneeId: form.assigneeId || null }) }); const payload = await response.json().catch(() => null) as { message?: string } | null; if (!response.ok) throw new Error(payload?.message || "Unable to create task"); await onSaved(); } catch (caught) { setError(caught instanceof Error ? caught.message : "Unable to create task"); } finally { setSaving(false); } };
  const button = "rounded px-2 py-1 text-sm font-semibold text-[#213343] hover:bg-white";
  return <div className="fixed inset-0 z-[100] flex h-dvh items-center justify-center bg-black/30 p-3" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }} role="dialog" aria-modal="true"><form className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl" onMouseDown={(event) => event.stopPropagation()} onSubmit={submit}><div className="flex shrink-0 items-center justify-between border-b px-5 py-3"><h2 className="text-xl font-bold">Task</h2><button type="button" onClick={onClose} aria-label="Close task form"><X className="h-5 w-5" /></button></div><div className="min-h-0 flex-1 overflow-y-auto"><div className="p-5"><input className="w-full border-0 p-0 text-base font-semibold outline-none placeholder:text-[#666]" placeholder="Enter a task title" required value={form.title} onChange={(event) => update("title", event.target.value)} /><div className="mt-7 grid gap-5 sm:grid-cols-2"><div><p className="text-sm text-[#666]">Due date</p><p className="mt-2 font-bold text-[#343434]">{form.dueAt ? new Date(form.dueAt).toLocaleString() : "In 3 business days"}</p></div><div><p className="text-sm text-[#666]">Reminder</p><select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.reminderAt} onChange={(event) => update("reminderAt", event.target.value)}><option value="">No reminder</option><option value="15">15 minutes before</option><option value="60">1 hour before</option></select></div></div></div><div className="grid grid-cols-2 gap-4 border-y px-5 py-4 sm:grid-cols-4"><label className="text-sm text-[#666]">Task Type<select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.taskType} onChange={(event) => update("taskType", event.target.value)}><option value="TODO">To-do</option><option value="CALL">Call</option><option value="EMAIL">Email</option></select></label><label className="text-sm text-[#666]">Priority<select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.priority} onChange={(event) => update("priority", event.target.value)}><option value="">None</option><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="URGENT">Urgent</option></select></label><label className="text-sm text-[#666]">Queue<select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.queue} onChange={(event) => update("queue", event.target.value)}><option value="">None</option><option>Sales</option><option>Support</option></select></label><label className="text-sm text-[#666]">Assigned to<select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.assigneeId} onChange={(event) => update("assigneeId", event.target.value)}><option value="">Unassigned</option>{users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}</select></label></div><div className="p-5"><div ref={editorRef} contentEditable suppressContentEditableWarning role="textbox" aria-label="Task notes" data-placeholder="Add notes..." className="min-h-36 overflow-auto text-sm outline-none empty:before:text-[#aaa] empty:before:content-[attr(data-placeholder)]" onFocus={rememberSelection} onMouseUp={rememberSelection} onKeyUp={rememberSelection} onInput={(event) => update("notes", event.currentTarget.innerHTML)} /><div className="relative mt-4 flex flex-wrap items-center gap-1 border-t pt-3"><button className={button} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => applyFormat("bold")}><strong>B</strong></button><button className={`${button} italic`} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => applyFormat("italic")}>I</button><button className={`${button} underline`} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => applyFormat("underline")}>U</button><button className={button} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => applyFormat("removeFormat")}>T‚“</button><button className={button} type="button" onClick={() => setMoreOpen((open) => !open)}>More</button>{moreOpen ? <div className="absolute bottom-10 left-20 z-20 rounded border bg-white p-1 shadow-lg"><button className="block w-full px-3 py-1 text-left text-sm" type="button" onClick={() => applyFormat("strikeThrough")}>Strikethrough</button><button className="block w-full px-3 py-1 text-left text-sm" type="button" onClick={() => applyFormat("formatBlock", "blockquote")}>Quote</button></div> : null}<button className={button} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => applyFormat("createLink", window.prompt("Link URL") || "")}>—</button><button className={button} type="button" aria-label="Insert image" onMouseDown={(event) => event.preventDefault()} onClick={() => { const url = window.prompt("Image URL"); if (url) applyFormat("insertImage", url); }}>–§</button><button className={button} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => applyFormat("insertUnorderedList")}>˜·</button><button className={button} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => applyFormat("insertOrderedList")}>1.</button></div><p className="mt-4 border-t pt-4 text-sm font-bold">Associated with 1 record</p>{error ? <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}</div></div><div className="flex shrink-0 justify-end border-t px-5 py-4"><button className="rounded-full bg-[#f1f1f1] px-6 py-3 font-bold text-[#888] disabled:opacity-60" disabled={saving} type="submit">{saving ? "Creating..." : "Create task"}</button></div></form></div>;
}

function CreateTaskModalLegacyRich({ company, users, onClose, onSaved }: { company: CompanyRecord; users: Array<{ id: string; name: string }>; onClose: () => void; onSaved: () => Promise<void> }) {
  const [form, setForm] = useState({ title: "", dueAt: "", reminderAt: "", taskType: "TODO", priority: "", queue: "", assigneeId: users[0]?.id || "", notes: "" });
  const [dueOpen, setDueOpen] = useState(false); const [saving, setSaving] = useState(false); const [error, setError] = useState(""); const dueRef = useRef<HTMLDivElement>(null);
  const update = (field: keyof typeof form, value: string) => setForm((current) => ({ ...current, [field]: value }));
  const addDays = (days: number, business = false) => { const date = new Date(); let added = 0; while (added < days) { date.setDate(date.getDate() + 1); if (!business || (date.getDay() !== 0 && date.getDay() !== 6)) added += 1; } date.setHours(8, 0, 0, 0); return date; };
  const formatInput = (date: Date) => { const pad = (value: number) => String(value).padStart(2, "0"); return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`; };
  const options = [{ label: "Today", date: () => { const date = new Date(); date.setHours(8, 0, 0, 0); return date; } }, { label: "Tomorrow", date: () => addDays(1) }, { label: "In 1 business day", date: () => addDays(1, true) }, { label: "In 2 business days", date: () => addDays(2, true) }, { label: "In 3 business days", date: () => addDays(3, true) }, { label: "In 1 week", date: () => addDays(7) }, { label: "In 2 weeks", date: () => addDays(14) }, { label: "In 1 month", date: () => addDays(30) }, { label: "In 3 months", date: () => addDays(90) }, { label: "In 6 months", date: () => addDays(180) }];
  useEffect(() => { const close = (event: MouseEvent) => { if (dueRef.current && !dueRef.current.contains(event.target as Node)) setDueOpen(false); }; document.addEventListener("mousedown", close); return () => document.removeEventListener("mousedown", close); }, []);
  const selectedDate = form.dueAt ? new Date(form.dueAt) : null;
  const dateLabel = selectedDate ? selectedDate.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "short" }) : "In 3 business days (" + addDays(3, true).toLocaleDateString(undefined, { weekday: "long" }) + ")";
  const submit = async (event: React.FormEvent) => { event.preventDefault(); if (saving) return; setSaving(true); setError(""); try { const dueAt = form.dueAt || addDays(3, true).toISOString(); const response = await fetch(`${API_URL}/tasks`, { method: "POST", headers: createHeaders(createIdempotencyKey()), body: JSON.stringify({ ...form, companyId: company.id, dueAt, reminderAt: form.reminderAt || null, priority: form.priority || null, queue: form.queue || null, assigneeId: form.assigneeId || null }) }); const payload = await response.json().catch(() => null) as { message?: string } | null; if (!response.ok) throw new Error(payload?.message || "Unable to create task"); await onSaved(); } catch (caught) { setError(caught instanceof Error ? caught.message : "Unable to create task"); } finally { setSaving(false); } };
  return <div className="fixed inset-0 z-[100] flex h-dvh items-center justify-center bg-black/30 p-3" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }} role="dialog" aria-modal="true"><form className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl" onMouseDown={(event) => event.stopPropagation()} onSubmit={submit}><div className="flex shrink-0 items-center justify-between border-b px-5 py-3"><h2 className="text-xl font-bold">Task</h2><button type="button" onClick={onClose} aria-label="Close task form"><X className="h-5 w-5" /></button></div><div className="min-h-0 flex-1 overflow-y-auto"><div className="p-5"><input className="w-full border-0 p-0 text-base font-semibold outline-none placeholder:text-[#666]" placeholder="Enter a task title" required value={form.title} onChange={(event) => update("title", event.target.value)} /><div className="mt-7 grid gap-5 sm:grid-cols-2"><div ref={dueRef} className="relative"><p className="text-sm text-[#666]">Due date</p><button className="mt-2 font-bold text-[#343434]" type="button" onClick={() => setDueOpen((open) => !open)}>{dateLabel} <span className="ml-2 text-sm">—· {selectedDate ? selectedDate.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "8:00 AM"}</span></button>{dueOpen ? <div className="absolute left-0 top-full z-40 mt-2 w-72 rounded-lg border border-[#cbd6e2] bg-white p-2 shadow-xl">{options.map((option) => <button className="block w-full rounded px-3 py-2 text-left text-sm hover:bg-[#f7f9fb]" type="button" key={option.label} onClick={() => { update("dueAt", formatInput(option.date())); setDueOpen(false); }}>{option.label} ({option.date().toLocaleDateString(undefined, { weekday: "long" })})</button>)}<label className="mt-1 block border-t px-3 pt-2 text-sm font-semibold">Custom date and time<input className="mt-1 w-full rounded border px-2 py-1 font-normal" type="datetime-local" value={form.dueAt} onChange={(event) => { update("dueAt", event.target.value); setDueOpen(false); }} /></label></div> : null}</div><div><p className="text-sm text-[#666]">Reminder</p><select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.reminderAt} onChange={(event) => update("reminderAt", event.target.value)}><option value="">No reminder</option><option value="15">15 minutes before</option><option value="60">1 hour before</option></select></div></div></div><div className="grid grid-cols-2 gap-4 border-y px-5 py-4 sm:grid-cols-4"><label className="text-sm text-[#666]">Task Type<select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.taskType} onChange={(event) => update("taskType", event.target.value)}><option value="TODO">To-do</option><option value="CALL">Call</option><option value="EMAIL">Email</option></select></label><label className="text-sm text-[#666]">Priority<select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.priority} onChange={(event) => update("priority", event.target.value)}><option value="">None</option><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="URGENT">Urgent</option></select></label><label className="text-sm text-[#666]">Queue<select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.queue} onChange={(event) => update("queue", event.target.value)}><option value="">None</option><option>Sales</option><option>Support</option></select></label><label className="text-sm text-[#666]">Assigned to<select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.assigneeId} onChange={(event) => update("assigneeId", event.target.value)}><option value="">Unassigned</option>{users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}</select></label></div><div className="p-5"><textarea className="min-h-32 w-full resize-y border-0 text-sm outline-none placeholder:text-[#aaa]" placeholder="Add notes..." value={form.notes} onChange={(event) => update("notes", event.target.value)} /><p className="mt-3 border-t pt-3 text-sm font-semibold">Associated with 1 record</p>{error ? <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}</div></div><div className="flex shrink-0 justify-end border-t px-5 py-4"><button className="rounded-full bg-[#f1f1f1] px-6 py-3 font-bold text-[#888] disabled:opacity-60" disabled={saving} type="submit">{saving ? "Creating..." : "Create task"}</button></div></form></div>;
}

function CreateTaskModalLegacy({ company, users, onClose, onSaved }: { company: CompanyRecord; users: Array<{ id: string; name: string }>; onClose: () => void; onSaved: () => Promise<void> }) {
  const [form, setForm] = useState({ title: "", dueAt: "", reminderAt: "", taskType: "TODO", priority: "", queue: "", assigneeId: users[0]?.id || "", notes: "" });
  const [saving, setSaving] = useState(false); const [error, setError] = useState(""); const [repeat, setRepeat] = useState(false);
  const update = (field: keyof typeof form, value: string) => setForm((current) => ({ ...current, [field]: value }));
  const businessDate = (days: number) => { const date = new Date(); let added = 0; while (added < days) { date.setDate(date.getDate() + 1); if (date.getDay() !== 0 && date.getDay() !== 6) added += 1; } date.setHours(8, 0, 0, 0); return date; };
  const dueLabel = form.dueAt ? new Date(form.dueAt).toLocaleString([], { weekday: "long", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "In 3 business days (Tuesday)";
  const submit = async (event: React.FormEvent) => { event.preventDefault(); if (saving) return; setSaving(true); setError(""); try { const dueAt = form.dueAt || businessDate(3).toISOString(); const response = await fetch(`${API_URL}/tasks`, { method: "POST", headers: createHeaders(createIdempotencyKey()), body: JSON.stringify({ ...form, companyId: company.id, dueAt, reminderAt: form.reminderAt || null, priority: form.priority || null, queue: form.queue || null, assigneeId: form.assigneeId || null }) }); const payload = await response.json().catch(() => null) as { message?: string } | null; if (!response.ok) throw new Error(payload?.message || "Unable to create task"); await onSaved(); } catch (caught) { setError(caught instanceof Error ? caught.message : "Unable to create task"); } finally { setSaving(false); } };
  const format = (command: string, value?: string) => { document.execCommand(command, false, value); };
  return <div className="fixed inset-0 z-[100] flex h-dvh items-center justify-center bg-black/30 p-3" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }} role="dialog" aria-modal="true"><form className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl" onMouseDown={(event) => event.stopPropagation()} onSubmit={submit}><div className="flex shrink-0 items-center justify-between border-b px-5 py-3"><h2 className="text-xl font-bold">Task</h2><button type="button" onClick={onClose} aria-label="Close task form"><X className="h-5 w-5" /></button></div><div className="min-h-0 flex-1 overflow-y-auto"><div className="p-5"><input className="w-full border-0 p-0 text-base font-semibold outline-none placeholder:text-[#666]" placeholder="Enter a task title" required value={form.title} onChange={(event) => update("title", event.target.value)} /><div className="mt-7 grid gap-5 sm:grid-cols-2"><div><p className="text-sm text-[#666]">Due date</p><button className="mt-2 font-bold text-[#343434]" type="button" onClick={() => update("dueAt", businessDate(3).toISOString())}>{dueLabel}</button><span className="ml-3 text-sm font-semibold">—· 8:00 AM</span></div><div><p className="text-sm text-[#666]">Reminder</p><select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.reminderAt} onChange={(event) => update("reminderAt", event.target.value)}><option value="">No reminder</option><option value="15">15 minutes before</option><option value="60">1 hour before</option></select></div></div><label className="mt-6 flex items-center gap-3 text-sm font-semibold text-[#666]"><input className="h-6 w-6" type="checkbox" checked={repeat} onChange={(event) => setRepeat(event.target.checked)} />Set to repeat <span className="rounded-full border px-1 text-xs">i</span></label></div><div className="grid grid-cols-2 gap-4 border-y px-5 py-4 sm:grid-cols-4"><label className="text-sm text-[#666]">Task Type<select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.taskType} onChange={(event) => update("taskType", event.target.value)}><option value="TODO">To-do</option><option value="CALL">Call</option><option value="EMAIL">Email</option></select></label><label className="text-sm text-[#666]">Priority<select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.priority} onChange={(event) => update("priority", event.target.value)}><option value="">None</option><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="URGENT">Urgent</option></select></label><label className="text-sm text-[#666]">Queue<select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.queue} onChange={(event) => update("queue", event.target.value)}><option value="">None</option><option>Sales</option><option>Support</option></select></label><label className="text-sm text-[#666]">Assigned to<select className="mt-2 w-full border-0 p-0 font-bold outline-none" value={form.assigneeId} onChange={(event) => update("assigneeId", event.target.value)}><option value="">Soft Dev</option>{users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}</select></label></div><div className="p-5"><div contentEditable suppressContentEditableWarning className="min-h-36 text-sm outline-none empty:before:text-[#aaa] empty:before:content-['Add_notes...']" onInput={(event) => update("notes", event.currentTarget.innerText)}>{form.notes}</div><div className="mt-4 flex items-center gap-4 border-t pt-3 text-lg"><button type="button" onClick={() => format("bold")}><strong>B</strong></button><button className="italic" type="button" onClick={() => format("italic")}>I</button><button className="underline" type="button" onClick={() => format("underline")}>U</button><button type="button" onClick={() => format("strikeThrough")}>TÌ</button><button className="text-sm font-bold" type="button">More</button><button type="button" onClick={() => format("createLink", prompt("Link URL") || "")}>—</button><button type="button">–§</button><button type="button">˜·</button></div><p className="mt-4 border-t pt-4 text-sm font-bold">Associated with 1 record</p>{error ? <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}</div></div><div className="flex shrink-0 justify-end border-t px-5 py-4"><button className="rounded-full bg-[#f1f1f1] px-6 py-3 font-bold text-[#888] disabled:opacity-60" disabled={saving} type="submit">{saving ? "Creating..." : "Create task"}</button></div></form></div>;
}

function CreateTaskModalOld({ company, users, onClose, onSaved }: { company: CompanyRecord; users: Array<{ id: string; name: string }>; onClose: () => void; onSaved: () => Promise<void> }) {
  const [form, setForm] = useState({ title: "", dueAt: "", reminderAt: "", taskType: "TODO", priority: "", queue: "", assigneeId: users[0]?.id || "", notes: "" });
  const [saving, setSaving] = useState(false); const [error, setError] = useState("");
  const update = (field: keyof typeof form, value: string) => setForm((current) => ({ ...current, [field]: value }));
  const submit = async (event: React.FormEvent) => { event.preventDefault(); if (saving) return; setSaving(true); setError(""); try { const response = await fetch(`${API_URL}/tasks`, { method: "POST", headers: createHeaders(createIdempotencyKey()), body: JSON.stringify({ ...form, companyId: company.id, dueAt: form.dueAt || null, reminderAt: form.reminderAt || null, priority: form.priority || null, queue: form.queue || null, assigneeId: form.assigneeId || null }) }); const payload = await response.json().catch(() => null) as { message?: string } | null; if (!response.ok) throw new Error(payload?.message || "Unable to create task"); await onSaved(); } catch (caught) { setError(caught instanceof Error ? caught.message : "Unable to create task"); } finally { setSaving(false); } };
  const input = "h-10 w-full rounded-lg border border-[#b8c5d1] bg-white px-3 text-sm outline-none focus:border-[#005c5f]";
  return <div className="fixed inset-0 z-[100] flex h-dvh items-center justify-center bg-black/30 p-3" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }} role="dialog" aria-modal="true"><form className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl" onMouseDown={(event) => event.stopPropagation()} onSubmit={submit}><div className="flex shrink-0 items-center justify-between border-b px-5 py-4"><h2 className="text-xl font-bold">Task</h2><button type="button" onClick={onClose} aria-label="Close task form"><X className="h-5 w-5" /></button></div><div className="min-h-0 flex-1 overflow-y-auto p-5"><label className="block text-sm font-semibold">Enter a task title<input className={`${input} mt-2`} required value={form.title} onChange={(event) => update("title", event.target.value)} /></label><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold">Due date<input className={`${input} mt-2`} type="datetime-local" value={form.dueAt} onChange={(event) => update("dueAt", event.target.value)} /></label><label className="text-sm font-semibold">Reminder<select className={`${input} mt-2`} value={form.reminderAt} onChange={(event) => update("reminderAt", event.target.value)}><option value="">No reminder</option><option value="15">15 minutes before</option><option value="60">1 hour before</option></select></label><label className="text-sm font-semibold">Task Type<select className={`${input} mt-2`} value={form.taskType} onChange={(event) => update("taskType", event.target.value)}><option value="TODO">To-do</option><option value="CALL">Call</option><option value="EMAIL">Email</option></select></label><label className="text-sm font-semibold">Priority<select className={`${input} mt-2`} value={form.priority} onChange={(event) => update("priority", event.target.value)}><option value="">None</option><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="URGENT">Urgent</option></select></label><label className="text-sm font-semibold">Queue<select className={`${input} mt-2`} value={form.queue} onChange={(event) => update("queue", event.target.value)}><option value="">None</option><option>Sales</option><option>Support</option></select></label><label className="text-sm font-semibold">Assigned to<select className={`${input} mt-2`} value={form.assigneeId} onChange={(event) => update("assigneeId", event.target.value)}><option value="">Unassigned</option>{users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}</select></label></div><label className="mt-5 block text-sm font-semibold">Add notes<textarea className="mt-2 min-h-32 w-full resize-y rounded-lg border border-[#b8c5d1] p-3 text-sm outline-none focus:border-[#005c5f]" value={form.notes} onChange={(event) => update("notes", event.target.value)} /></label><p className="mt-4 rounded-md bg-[#f7f9fb] px-3 py-2 text-sm font-semibold text-[#516f90]">Associated with: {company.name}</p>{error ? <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}</div><div className="flex shrink-0 justify-end gap-2 border-t px-5 py-4"><button className="rounded-md border px-4 py-2" type="button" onClick={onClose}>Cancel</button><button className="rounded-md bg-[#006b70] px-5 py-2 font-semibold text-white disabled:opacity-60" disabled={saving} type="submit">{saving ? "Creating..." : "Create task"}</button></div></form></div>;
}

function FilterButton({ label }: { label: string }) {
  return (
    <button className="inline-flex items-center gap-1 rounded-md px-2 py-2 text-xs font-bold text-[#343a40]">
      {label}
      <ChevronDown className="h-4 w-4" />
    </button>
  );
}

const meetingOutcomeClass: Record<string, string> = { Scheduled: "border-blue-200 bg-blue-50 text-blue-700", Completed: "border-green-200 bg-green-50 text-green-700", Rescheduled: "border-amber-200 bg-amber-50 text-amber-700", Cancelled: "border-red-200 bg-red-50 text-red-700", "No show": "border-purple-200 bg-purple-50 text-purple-700" };

function TimelineCard({ title, date, body, outcome }: { title: string; date: string; body: string; outcome?: string | null }) {
  const [expanded, setExpanded] = useState(false);
  const isMeeting = title !== "Logged call" && title !== "Record Enriched";
  return (
    <article className="rounded-2xl border border-[#d0d7de] bg-white p-4 shadow-[0_8px_20px_rgba(33,51,67,0.08)]">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          {isMeeting ? <button type="button" className="shrink-0" aria-label={`${expanded ? "Collapse" : "Expand"} ${title}`} onClick={() => setExpanded((current) => !current)}><ChevronRight className={`h-4 w-4 text-[#516f90] transition-transform ${expanded ? "rotate-90" : ""}`} /></button> : <ChevronRight className="h-4 w-4 shrink-0 text-[#516f90]" />}
          <h4 className="truncate text-sm font-bold text-[#343a40]">{title}</h4>
        </div>
        <time className="shrink-0 text-xs text-[#516f90]">{date}</time>
      </div>
      <p className="mt-3 pl-7 text-sm leading-6 text-[#343a40]">{body}</p>
      {outcome ? <span className={`ml-7 mt-2 inline-block rounded-full border px-2 py-0.5 text-xs font-semibold ${meetingOutcomeClass[outcome] ?? "border-slate-200 bg-slate-50 text-slate-700"}`}>{outcome}</span> : null}
      {isMeeting && expanded ? <div className="mt-4 grid gap-3 border-t border-[#e7edf3] pl-7 pt-4 text-sm sm:grid-cols-2"><MeetingDetail label="Details" value={body} /><MeetingDetail label="Status" value={outcome ?? "No outcome"} /></div> : null}
    </article>
  );
}

function MeetingDetail({ label, value }: { label: string; value: string }) {
  return <div><span className="block text-xs font-semibold uppercase tracking-wide text-[#8293a6]">{label}</span><span className="mt-1 block text-[#213343]">{value}</span></div>;
}

function _ActionButton({ active, icon: Icon, label }: { active?: boolean; icon: typeof Mail; label: string }) {
  return (
    <button
      className={`inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold ${
        active ? "border-[#ff5c35] bg-[#ff5c35] text-white" : "border-[#dbe4ed] bg-white text-[#213343] hover:bg-[#f7f9fb]"
      }`}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}

function AddButton() {
  return (
    <button className="inline-flex items-center gap-1 rounded-md border border-[#dbe4ed] px-3 py-1.5 text-sm font-semibold">
      <Plus className="h-4 w-4" />
      Add
    </button>
  );
}

function Panel({ title, children, action, icon }: { title: string; children: React.ReactNode; action?: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-[#dbe4ed] bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-bold text-[#213343]">
          {icon}
          {title}
        </h2>
        {action ?? <Ellipsis className="h-4 w-4 text-[#516f90]" />}
      </div>
      {children}
    </section>
  );
}

function _InsightCard({ title, body, suggestion }: { title: string; body: string; suggestion: string }) {
  return (
    <Panel
      title={title}
      action={
        <span className="inline-flex items-center gap-1 rounded-md bg-[#ffe8dc] px-3 py-1.5 text-xs font-bold text-[#f75c2f]">
          <Sparkles className="h-3.5 w-3.5" />
          AI
        </span>
      }
      icon={title === "Account insights" ? <Sparkles className="h-4 w-4 text-[#ff5c35]" /> : <MessageSquarePlus className="h-4 w-4" />}
    >
      <div className="rounded-lg bg-[#fff4ef] p-4">
        <p className="mb-3 flex items-center gap-2 text-xs text-[#516f90]">
          Generated October 12, 2026, 1:31 PM
          <RefreshCw className="h-3.5 w-3.5 text-[#ff5c35]" />
        </p>
        <p className="text-sm leading-6 text-[#213343]">
          <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-[#ff5c35]" />
          <strong>{body.split(":")[0]}:</strong>
          {body.includes(":") ? body.slice(body.indexOf(":") + 1) : body}
        </p>
        <p className="mt-2 pl-4 text-xs leading-5 text-[#516f90]">{suggestion}</p>
        <div className="mt-4 border-t border-[#f3c7b8] pt-3 text-center text-xs font-bold text-[#213343]">See more insights</div>
      </div>
      {title === "Account insights" ? (
        <button className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#ff8f70] px-4 py-2 text-sm font-bold text-[#bd4b26]">
          <Bot className="h-4 w-4" />
          Ask a question
        </button>
      ) : null}
    </Panel>
  );
}

// ---------------------------------------------------------------------------
// Account attachments
// ---------------------------------------------------------------------------

type CompanyAttachment = {
  id: string;
  filename: string;
  mimeType: string;
  size: number;
  createdAt: string;
  hasThumbnail: boolean;
  viewToken: string;
  uploadedBy?: { id: string; name?: string | null } | null;
};

// A row that exists only in the browser while its bytes are still going up.
type PendingUpload = { key: string; filename: string; size: number; progress: number; error?: string };

const ATTACHMENT_MAX_BYTES = 25 * 1024 * 1024;

const formatBytes = (bytes: number) => {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const isPreviewableImage = (mimeType: string) => /^image\/(png|jpeg|gif|webp|avif|bmp)$/i.test(mimeType);
const isPdf = (mimeType: string) => mimeType === "application/pdf";

const attachmentUrl = (companyId: string, attachment: CompanyAttachment, variant: "raw" | "thumbnail", download = false) =>
  `${API_URL}/companies/${encodeURIComponent(companyId)}/attachments/${encodeURIComponent(attachment.id)}/${variant}?t=${encodeURIComponent(attachment.viewToken)}${download ? "&download=1" : ""}`;

/**
 * Shrinks an image in the browser before upload and returns a small JPEG.
 *
 * This is what keeps the card fast: the list renders ~20 KB thumbnails instead
 * of pulling down full-size photos, and the work happens on the uploader's
 * machine rather than adding an image library to the API. Anything that is not
 * an image, or that the browser cannot decode, resolves to null and the card
 * falls back to a file-type icon.
 */
async function buildThumbnail(file: File): Promise<Blob | null> {
  if (!isPreviewableImage(file.type)) return null;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 320 / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();
    return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.72));
  } catch {
    return null;
  }
}

/**
 * Posts one file with upload progress. fetch() still cannot report how much of
 * a request body has been sent, so this uses XMLHttpRequest.
 */
function uploadAttachment(
  companyId: string,
  file: File,
  thumbnail: Blob | null,
  onProgress: (fraction: number) => void,
): Promise<CompanyAttachment> {
  return new Promise((resolve, reject) => {
    const body = new FormData();
    body.append("file", file, file.name);
    if (thumbnail) body.append("thumbnail", thumbnail, "thumbnail.jpg");

    const request = new XMLHttpRequest();
    request.open("POST", `${API_URL}/companies/${encodeURIComponent(companyId)}/attachments`);
    request.withCredentials = true;
    const token = typeof window !== "undefined" ? window.localStorage.getItem("accessToken") : null;
    if (token) request.setRequestHeader("Authorization", `Bearer ${token}`);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total);
    };
    request.onload = () => {
      let payload: unknown = null;
      try {
        payload = JSON.parse(request.responseText);
      } catch {
        payload = null;
      }
      if (request.status >= 200 && request.status < 300) resolve(payload as CompanyAttachment);
      else reject(new Error((payload as { message?: string } | null)?.message || `Upload failed (${request.status})`));
    };
    request.onerror = () => reject(new Error("Upload failed. Check your connection and try again."));
    request.onabort = () => reject(new Error("Upload cancelled"));
    request.send(body);
  });
}

function AttachmentIcon({ mimeType, className }: { mimeType: string; className?: string }) {
  if (isPreviewableImage(mimeType)) return <ImageIcon className={className} />;
  if (isPdf(mimeType)) return <FileText className={className} />;
  if (/sheet|excel|csv/i.test(mimeType)) return <FileSpreadsheet className={className} />;
  return <FileIcon className={className} />;
}

function AttachmentsPanel({ companyId, collapsed, onToggle, showToast }: { companyId: string | null; collapsed?: boolean; onToggle: () => void; showToast: (text: string, tone?: ToastMessage["tone"]) => void }) {
  const [attachments, setAttachments] = useState<CompanyAttachment[]>([]);
  const [pending, setPending] = useState<PendingUpload[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState<CompanyAttachment | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!companyId) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    void fetch(`${API_URL}/companies/${encodeURIComponent(companyId)}/attachments`, { headers: createHeaders(createIdempotencyKey()) })
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        if (!response.ok) throw new Error((payload as { message?: string } | null)?.message || "Unable to load attachments");
        return Array.isArray(payload) ? (payload as CompanyAttachment[]) : [];
      })
      .then((rows) => {
        if (!cancelled) setAttachments(rows);
      })
      .catch((loadError) => {
        if (!cancelled) setError(loadError instanceof Error ? loadError.message : "Unable to load attachments");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [companyId]);

  const addFiles = async (files: FileList | File[] | null) => {
    if (!companyId || !files) return;
    const list = Array.from(files);
    if (!list.length) return;
    setError("");

    // Every file goes up in its own request, all at once. One oversized or
    // rejected file therefore fails on its own and the rest still land.
    const results = await Promise.all(
      list.map(async (file) => {
        const key = `${file.name}-${file.size}-${Math.random().toString(36).slice(2)}`;
        if (file.size > ATTACHMENT_MAX_BYTES) {
          setError(`${file.name} is larger than ${formatBytes(ATTACHMENT_MAX_BYTES)} and was skipped.`);
          return { ok: false as const, filename: file.name };
        }
        setPending((current) => [...current, { key, filename: file.name, size: file.size, progress: 0 }]);
        try {
          const thumbnail = await buildThumbnail(file);
          const saved = await uploadAttachment(companyId, file, thumbnail, (fraction) => {
            setPending((current) => current.map((item) => (item.key === key ? { ...item, progress: fraction } : item)));
          });
          setAttachments((current) => [saved, ...current]);
          setPending((current) => current.filter((item) => item.key !== key));
          return { ok: true as const, filename: file.name };
        } catch (uploadError) {
          const message = uploadError instanceof Error ? uploadError.message : "Upload failed";
          setPending((current) => current.filter((item) => item.key !== key));
          setError(message);
          return { ok: false as const, filename: file.name };
        }
      }),
    );

    // One toast for the whole drop rather than one per file, so dragging ten
    // documents in does not fire ten notifications. The inline red strip still
    // carries the reason when something was refused.
    const added = results.filter((item) => item.ok);
    const failed = results.length - added.length;
    if (added.length === 1 && !failed) showToast(`"${added[0].filename}" was attached to this account.`, "success");
    else if (added.length > 1 && !failed) showToast(`${added.length} files were attached to this account.`, "success");
    else if (added.length && failed) showToast(`${added.length} of ${results.length} files were attached. ${failed} could not be uploaded.`, "error");
    else if (failed === 1) showToast(`"${results[0].filename}" could not be uploaded.`, "error");
    else if (failed) showToast(`${failed} files could not be uploaded.`, "error");
  };

  const remove = async (attachment: CompanyAttachment) => {
    if (!companyId) return;
    setRemovingId(attachment.id);
    try {
      const response = await fetch(`${API_URL}/companies/${encodeURIComponent(companyId)}/attachments/${encodeURIComponent(attachment.id)}`, {
        method: "DELETE",
        headers: createHeaders(createIdempotencyKey()),
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error((payload as { message?: string } | null)?.message || "Unable to remove the file");
      }
      setAttachments((current) => current.filter((item) => item.id !== attachment.id));
      setPreview((current) => (current?.id === attachment.id ? null : current));
      showToast(`"${attachment.filename}" was deleted.`, "success");
    } catch (removeError) {
      const message = removeError instanceof Error ? removeError.message : "Unable to remove the file";
      setError(message);
      showToast(`"${attachment.filename}" could not be deleted.`, "error");
    } finally {
      setRemovingId(null);
    }
  };

  const visible = showAll ? attachments : attachments.slice(0, 3);

  return (
    <>
      <CollapsiblePanel
        title={`Attachments${attachments.length ? ` (${attachments.length})` : ""}`}
        action={
          <button
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm font-bold text-[#007a8a] transition hover:bg-[#eef6f6]"
            type="button"
            disabled={!companyId}
            onClick={() => inputRef.current?.click()}
          >
            <Plus className="h-4 w-4" /> Add
          </button>
        }
        icon={<FileUp className="h-4 w-4" />}
        collapsed={collapsed}
        onToggle={onToggle}
      >
        <input className="hidden" ref={inputRef} type="file" multiple onChange={(event) => { void addFiles(event.target.files); event.target.value = ""; }} />

        <div
          className={`rounded-xl border-2 border-dashed p-3 transition ${dragging ? "border-[#007a8a] bg-[#eef6f6]" : "border-[#d7e0e9] bg-white"}`}
          onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => { event.preventDefault(); setDragging(false); void addFiles(event.dataTransfer.files); }}
        >
          {error ? (
            <p className="mb-2 rounded-md bg-[#fff1f0] px-3 py-2 text-xs font-semibold text-[#b42318]">{error}</p>
          ) : null}

          {loading && !attachments.length ? (
            <div className="space-y-2 py-1">
              {[0, 1].map((row) => <div className="h-12 animate-pulse rounded-lg bg-[#eef2f6]" key={row} />)}
            </div>
          ) : null}

          {pending.map((item) => (
            <div className="mb-2 rounded-lg border border-[#dbe4ed] bg-white px-3 py-2" key={item.key}>
              <p className="truncate text-sm font-semibold text-[#213343]">{item.filename}</p>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#e7edf3]">
                <div className="h-full rounded-full bg-[#007a8a] transition-all" style={{ width: `${Math.round(item.progress * 100)}%` }} />
              </div>
              <p className="mt-1 text-[11px] text-[#8293a6]">{Math.round(item.progress * 100)}% of {formatBytes(item.size)}</p>
            </div>
          ))}

          {visible.length ? (
            <ul className="space-y-2">
              {visible.map((attachment) => {
                const openable = isPreviewableImage(attachment.mimeType) || isPdf(attachment.mimeType);
                return (
                  <li className="group flex items-center gap-3 rounded-lg border border-[#dbe4ed] bg-white px-2.5 py-2 transition hover:border-[#8da4b8]" key={attachment.id}>
                    <button
                      className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-md border border-[#e7edf3] bg-[#f7f9fb] text-[#516f90]"
                      type="button"
                      title={openable ? `Preview ${attachment.filename}` : attachment.filename}
                      onClick={() => (openable ? setPreview(attachment) : window.open(attachmentUrl(companyId ?? "", attachment, "raw", true), "_blank"))}
                    >
                      {attachment.hasThumbnail ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img alt="" className="h-full w-full object-cover" loading="lazy" decoding="async" src={attachmentUrl(companyId ?? "", attachment, "thumbnail")} />
                      ) : (
                        <AttachmentIcon className="h-5 w-5" mimeType={attachment.mimeType} />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <button
                        className="block w-full truncate text-left text-sm font-semibold text-[#007a8a] hover:underline"
                        type="button"
                        title={attachment.filename}
                        onClick={() => (openable ? setPreview(attachment) : window.open(attachmentUrl(companyId ?? "", attachment, "raw", true), "_blank"))}
                      >
                        {attachment.filename}
                      </button>
                      <p className="truncate text-xs text-[#8293a6]">
                        {new Date(attachment.createdAt).toLocaleDateString()} · {formatBytes(attachment.size)}
                        {attachment.uploadedBy?.name ? ` · ${attachment.uploadedBy.name}` : ""}
                      </p>
                    </div>
                    <a
                      className="grid h-7 w-7 shrink-0 place-items-center rounded text-[#516f90] opacity-0 transition hover:bg-[#f1f5f9] focus:opacity-100 group-hover:opacity-100"
                      href={attachmentUrl(companyId ?? "", attachment, "raw", true)}
                      title={`Download ${attachment.filename}`}
                    >
                      <Download className="h-4 w-4" />
                    </a>
                    <button
                      className="grid h-7 w-7 shrink-0 place-items-center rounded text-[#516f90] opacity-0 transition hover:bg-[#fff1f0] hover:text-[#b42318] focus:opacity-100 group-hover:opacity-100 disabled:opacity-40"
                      type="button"
                      disabled={removingId === attachment.id}
                      title={`Remove ${attachment.filename}`}
                      onClick={() => void remove(attachment)}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : !loading && !pending.length ? (
            <div className="py-4 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#eef5fb] text-[#7c98b6]">
                <FileUp className="h-5 w-5" />
              </div>
              <p className="mx-auto mt-3 max-w-[230px] text-sm leading-6 text-[#516f90]">
                Drop files here, or <button className="font-bold text-[#007a8a] hover:underline" type="button" onClick={() => inputRef.current?.click()}>browse</button> to attach quotations, drawings or purchase orders.
              </p>
            </div>
          ) : null}
        </div>

        {attachments.length > 3 ? (
          <button className="mt-3 block w-full text-center text-sm font-bold text-[#007a8a] hover:underline" type="button" onClick={() => setShowAll((open) => !open)}>
            {showAll ? "Show fewer attachments" : `View all ${attachments.length} attachments`}
          </button>
        ) : null}
      </CollapsiblePanel>

      {preview && companyId ? <AttachmentPreviewModal companyId={companyId} attachment={preview} onClose={() => setPreview(null)} /> : null}
    </>
  );
}

function AttachmentPreviewModal({ companyId, attachment, onClose }: { companyId: string; attachment: CompanyAttachment; onClose: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const source = attachmentUrl(companyId, attachment, "raw");
  return (
    <div className="fixed inset-0 z-[120] grid place-items-center bg-[#111827]/70 p-4" onClick={onClose}>
      <div className="flex max-h-[92vh] w-full max-w-[920px] flex-col overflow-hidden rounded-xl bg-white shadow-2xl" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-center justify-between gap-3 border-b border-[#dbe4ed] px-5 py-3">
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-[#213343]">{attachment.filename}</h2>
            <p className="text-xs text-[#8293a6]">{formatBytes(attachment.size)} · {new Date(attachment.createdAt).toLocaleString()}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <a className="inline-flex items-center gap-1.5 rounded-md border border-[#cbd6e2] px-3 py-1.5 text-sm font-semibold text-[#213343] hover:bg-[#f7f9fb]" href={attachmentUrl(companyId, attachment, "raw", true)}>
              <Download className="h-4 w-4" /> Download
            </a>
            <button className="grid h-9 w-9 place-items-center rounded-md text-[#516f90] hover:bg-[#f1f5f9]" type="button" onClick={onClose} aria-label="Close preview">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-auto bg-[#f7f9fb] p-4">
          {isPreviewableImage(attachment.mimeType) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img alt={attachment.filename} className="mx-auto max-h-[72vh] w-auto max-w-full rounded-md object-contain shadow" src={source} />
          ) : isPdf(attachment.mimeType) ? (
            <iframe className="h-[72vh] w-full rounded-md border border-[#dbe4ed] bg-white" src={source} title={attachment.filename} />
          ) : (
            <p className="py-10 text-center text-sm text-[#516f90]">This file type has no preview. Use Download to open it.</p>
          )}
        </div>
      </div>
    </div>
  );
}
