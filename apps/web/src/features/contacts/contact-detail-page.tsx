"use client";

import { AppShell } from "@/components/layout/app-shell";
import { CrmCard, RecordDetailHeader } from "@/components/ui/crm-page-template";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { MeetingModal, type Option } from "@/features/meetings/meetings-page";
import { useAuth } from "@/features/auth/auth-provider";
import {
  TaskFormModal,
  type TaskFormOption,
} from "@/features/tasks/task-form-modal";
import { DetailLoadingSkeleton } from "@/components/ui/loading-skeleton";
import { createHeaders, createIdempotencyKey } from "@/lib/idempotency";
import {
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Ellipsis,
  ExternalLink,
  FileUp,
  Mail,
  MessageSquarePlus,
  Phone,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
  Target,
  UserRound,
  UsersRound,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
type Contact = {
  id: string;
  salutation?: string | null;
  firstName: string;
  lastName?: string | null;
  email?: string | null;
  phone?: string | null;
  mobile?: string | null;
  title?: string | null;
  department?: string | null;
  authorityLevel?: string | null;
  roleInPurchase?: string | null;
  lifecycleStage?: string | null;
  leadStatus?: string | null;
  contactSource?: string | null;
  description?: string | null;
  sameAsCompanyAddress?: boolean | null;
  mailingCountry?: string | null;
  mailingStreet?: string | null;
  mailingAddress2?: string | null;
  mailingCity?: string | null;
  mailingState?: string | null;
  mailingPostalCode?: string | null;
  lastContactedAt?: string | null;
  nextFollowUpAt?: string | null;
  createdAt: string;
  updatedAt: string;
  owner?: { id: string; name: string } | null;
  company?: {
    id: string;
    name: string;
    industry?: string | null;
    phone?: string | null;
    city?: string | null;
    state?: string | null;
    country?: string | null;
    ownerName?: string | null;
    owner?: { id: string; name: string } | null;
    regions?: string[];
  } | null;
  deals: Deal[];
  activities: Activity[];
  notes: NoteRecord[];
  meetings: MeetingRecord[];
  tasks: TaskRecord[];
};
type Deal = {
  id: string;
  name: string;
  stage: string;
  pipeline: string;
  amount?: number | string | null;
  closeDate?: string | null;
};
type Activity = {
  id: string;
  type: string;
  subject: string;
  body?: string | null;
  createdAt: string;
  user?: { name: string } | null;
};
type NoteRecord = {
  id: string;
  title?: string | null;
  body: string;
  createdAt: string;
  author?: { name: string } | null;
};
type MeetingRecord = {
  id: string;
  name: string;
  activityAt: string;
  type?: string | null;
  outcome?: string | null;
  location?: string | null;
  createdAt: string;
  owner?: { name: string } | null;
};
type TaskRecord = {
  id: string;
  title: string;
  dueAt?: string | null;
  status: string;
  priority?: string | null;
  doneAt?: string | null;
  createdAt: string;
  updatedAt: string;
  assignee?: { name: string } | null;
};
const display = (value?: string | null) => value || "--";
const initials = (contact: Contact) =>
  `${contact.firstName[0] ?? ""}${contact.lastName?.[0] ?? ""}`.toUpperCase() ||
  "C";
const contactName = (contact: Contact) =>
  [contact.firstName, contact.lastName].filter(Boolean).join(" ");
const companyOwnerName = (company: NonNullable<Contact["company"]>) =>
  company.ownerName || company.owner?.name || "No owner";
const companyRegionName = (company: NonNullable<Contact["company"]>) =>
  company.regions?.length
    ? company.regions.join(", ")
    : [company.city, company.state, company.country]
        .filter(Boolean)
        .join(" - ") || "No region";

export function ContactDetailPage() {
  const { user } = useAuth();
  const params = useParams<{ slug: string }>();
  const [contact, setContact] = useState<Contact | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("Activities");
  const [compact, setCompact] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const [meetingOpen, setMeetingOpen] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);
  const [taskUsers, setTaskUsers] = useState<TaskFormOption[]>([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [meetingOptions, setMeetingOptions] = useState<{
    users: Option[];
    contacts: Option[];
    deals: Option[];
    companies: Option[];
  }>({ users: [], contacts: [], deals: [], companies: [] });
  const openMeeting = async () => {
    const read = async (path: string) => {
      const response = await fetch(`${API_URL}${path}`, {
        headers: createHeaders(createIdempotencyKey()),
      });
      if (!response.ok) return [];
      const payload = (await response.json()) as { data?: Option[] };
      return Array.isArray(payload) ? payload : (payload.data ?? []);
    };
    const [users, contacts, deals, rawCompanies] = await Promise.all([
      read("/users/assignable"),
      read("/contacts?limit=100"),
      read("/deals?limit=100"),
      read("/companies?limit=100"),
    ]);
    const companies = rawCompanies.map((company) => ({
      ...company,
      owner:
        company.ownerName || company.owner?.name
          ? { name: company.ownerName || company.owner?.name || "No owner" }
          : null,
      regions: company.regions?.length
        ? company.regions
        : [company.city, company.state, company.country].filter(
            (value): value is string => Boolean(value),
          ),
    }));
    setMeetingOptions({ users, contacts, deals, companies });
    setMeetingOpen(true);
  };
  const openTask = async () => {
    const response = await fetch(`${API_URL}/users?limit=200`, {
      headers: createHeaders(createIdempotencyKey()),
    });
    const payload = await response.json().catch(() => []);
    const users = Array.isArray(payload) ? payload : (payload.data ?? []);
    setTaskUsers(users as TaskFormOption[]);
    setTaskOpen(true);
  };
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    fetch(`${API_URL}/contacts/${encodeURIComponent(params.slug)}`, {
      headers: createHeaders(createIdempotencyKey()),
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok)
          throw new Error(
            response.status === 404
              ? "Contact not found"
              : "Unable to load contact",
          );
        setContact((await response.json()) as Contact);
      })
      .catch((caught) => {
        if (caught instanceof DOMException && caught.name === "AbortError")
          return;
        setError(
          caught instanceof Error ? caught.message : "Unable to load contact",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [params.slug, reloadKey]);
  useEffect(() => {
    const update = () => setCompact(window.scrollY > 48);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  if (loading)
    return (
      <AppShell>
        <div className="mx-auto max-w-[1240px] pb-6">
          <DetailLoadingSkeleton label="Loading contact" />
        </div>
      </AppShell>
    );
  if (error || !contact)
    return (
      <AppShell>
        <div className="mx-auto max-w-[1240px] p-8 text-center text-sm text-red-700">
          {error || "Contact not found"}
        </div>
      </AppShell>
    );

  return (
    <AppShell>
      <div className="mx-auto max-w-[1240px] pb-6">
        <div className="mb-3 flex items-center gap-2 px-1 text-sm text-[#516f90]">
          <Link
            className="inline-flex items-center gap-2 hover:text-[#ff5c35]"
            href="/contacts"
          >
            <ChevronLeft className="h-4 w-4" />
            Contacts
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="font-semibold text-[#213343]">
            {contactName(contact)}
          </span>
        </div>
        <ContactRecordHeader
          contact={contact}
          compact={compact}
          onMeeting={openMeeting}
          onTask={openTask}
        />
        <section className="mt-4 space-y-3">
          <div
            className={`relative grid gap-4 pt-2 ${rightCollapsed ? "xl:grid-cols-[minmax(0,1fr)_0px]" : "xl:grid-cols-[minmax(0,1fr)_380px]"}`}
          >
            <main className="min-w-0">
              <ContactActivities contact={contact} onMeeting={openMeeting} />
            </main>
            <button
              className={`absolute top-8 z-10 hidden h-9 w-9 place-items-center rounded-full border border-[#9fb3c8] bg-white shadow-sm xl:grid ${rightCollapsed ? "right-0" : "right-[368px]"}`}
              onClick={() => setRightCollapsed((value) => !value)}
              type="button"
              aria-label="Toggle related records"
            >
              <ChevronRight
                className={`h-4 w-4 transition ${rightCollapsed ? "rotate-180" : ""}`}
              />
            </button>
            {rightCollapsed ? null : <ContactRelatedPanels contact={contact} />}
          </div>
        </section>
      </div>
      {meetingOpen ? (
        <MeetingModal
          meeting={null}
          users={meetingOptions.users}
          currentUserId={user?.id}
          contacts={meetingOptions.contacts}
          deals={meetingOptions.deals}
          companies={meetingOptions.companies}
          initialCompanyId={contact.company?.id ?? ""}
          initialCompanyName={contact.company?.name ?? ""}
          initialContactId={contact.id}
          onClose={() => setMeetingOpen(false)}
          onSaved={async () => {
            setMeetingOpen(false);
            setReloadKey((value) => value + 1);
          }}
        />
      ) : null}
      {taskOpen ? (
        <TaskFormModal
          mode="company"
          company={
            contact.company
              ? { id: contact.company.id, name: contact.company.name }
              : undefined
          }
          contactId={contact.id}
          users={taskUsers}
          onClose={() => setTaskOpen(false)}
          onSaved={async () => {
            setTaskOpen(false);
            setReloadKey((value) => value + 1);
          }}
        />
      ) : null}
    </AppShell>
  );
}

function ContactRecordHeader({
  contact,
  compact,
  onMeeting,
  onTask,
}: {
  contact: Contact;
  compact: boolean;
  onMeeting: () => void;
  onTask: () => void;
}) {
  const name = contactName(contact);
  const properties = [
    ["Salutation", display(contact.salutation), UserRound],
    ["First Name", display(contact.firstName), UserRound],
    ["Last Name", display(contact.lastName), UserRound],
    ["Email", display(contact.email), Mail],
    ["Phone Number", display(contact.phone), Phone],
    ["Mobile Number", display(contact.mobile), Phone],
    ["Account Name / Company", display(contact.company?.name), Building2],
    ["Job Title / Designation", display(contact.title), UserRound],
    ["Department", display(contact.department), UsersRound],
    ["Authority Level", display(contact.authorityLevel), Target],
    ["Role in Purchase", display(contact.roleInPurchase), UserRound],
    ["Lifecycle Stage", display(contact.lifecycleStage), Target],
    ["Lead Status", display(contact.leadStatus), Target],
    ["Contact Source", display(contact.contactSource), FileUp],
    ["Contact owner", display(contact.owner?.name), UserRound],
    [
      "Last Contacted",
      contact.lastContactedAt
        ? new Date(contact.lastContactedAt).toLocaleDateString()
        : "--",
      CalendarDays,
    ],
    [
      "Next Follow-up",
      contact.nextFollowUpAt
        ? new Date(contact.nextFollowUpAt).toLocaleDateString()
        : "--",
      CalendarDays,
    ],
    ["Mailing Country", display(contact.mailingCountry), Building2],
    [
      "Mailing Street / Address Line 1",
      display(contact.mailingStreet),
      Building2,
    ],
    ["Mailing Address Line 2", display(contact.mailingAddress2), Building2],
    ["Mailing City", display(contact.mailingCity), Building2],
    ["Mailing State / Province", display(contact.mailingState), Building2],
    [
      "Mailing ZIP / Postal Code",
      display(contact.mailingPostalCode),
      Building2,
    ],
    [
      "Same as Company Address",
      contact.sameAsCompanyAddress ? "Yes" : "No",
      Building2,
    ],
    ["Description / Notes", display(contact.description), FileUp],
  ] as const;
  const quickActions = [
    ["Note", MessageSquarePlus],
    ["Email", Mail],
    ["Call", Phone],
    ["Task", Target],
    ["Meeting", CalendarDays],
    ["More", Ellipsis],
  ] as const;
  return (
    <RecordDetailHeader compact={compact}>
      <div className="relative min-h-[82px] px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-[#fff0e9] text-lg font-black text-[#ff5c35]">
            {initials(contact)}
          </span>
          <div>
            <h1 className="text-2xl font-bold text-[#111827]">{name}</h1>
            <div
              className={`mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-bold text-[#007a8a] ${compact ? "hidden" : ""}`}
            >
              <span>{display(contact.email)}</span>
              {contact.title || contact.department ? (
                <>
                  <span className="text-[#516f90]">-</span>
                  <span className="text-[#516f90]">
                    {[contact.title, contact.department]
                      .filter(Boolean)
                      .join(" - ")}
                  </span>
                </>
              ) : null}
              <ExternalLink className="h-3.5 w-3.5" />
              <Copy className="h-3.5 w-3.5 text-[#516f90]" />
            </div>
            {contact.company ? (
              <Link
                className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#516f90] hover:text-[#ff5c35]"
                href={`/companies/${contact.company.id}`}
              >
                <Building2 className="h-3 w-3" />
                {contact.company.name}
              </Link>
            ) : null}
          </div>
        </div>
        <div className="absolute right-4 top-3 flex items-start gap-4">
          <button className="hidden items-center gap-2 rounded-md border border-[#cbd6e2] px-4 py-2 text-sm font-bold lg:inline-flex">
            Actions <ChevronDown className="h-4 w-4" />
          </button>
          <div className="grid grid-cols-6 gap-2 text-center text-[11px]">
            {quickActions.map(([label, Icon]) => (
              <button
                aria-label={`Create ${label.toLowerCase()} for ${name}`}
                className="min-w-0"
                key={label}
                type="button"
                onClick={
                  label === "Meeting"
                    ? onMeeting
                    : label === "Task"
                      ? onTask
                      : undefined
                }
              >
                <span className="mx-auto grid h-9 w-9 place-items-center rounded-full border border-[#9fb3c8]">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="mt-1 block truncate">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      {compact ? null : (
        <div className="border-t border-[#dbe4ed] px-4 py-3">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">Key information</h2>
            <Ellipsis className="h-4 w-4 text-[#516f90]" />
          </div>
          <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-4">
            {properties.map(([label, value, Icon]) => (
              <div className="flex min-w-0 gap-2" key={label}>
                <Icon className="mt-5 h-4 w-4 shrink-0 text-[#516f90]" />
                <div className="min-w-0">
                  <p className="text-xs text-[#516f90]">{label}</p>
                  <p className="mt-1 truncate text-sm font-semibold">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </RecordDetailHeader>
  );
}

function ContactActivities({
  contact,
  onMeeting,
}: {
  contact: Contact;
  onMeeting: () => void;
}) {
  const [createType, setCreateType] = useState<
    "NOTE" | "CALL" | "EMAIL" | null
  >(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const timeline = [
    {
      id: `contact-created-${contact.id}`,
      type: "CONTACT CREATED",
      subject: "Contact created",
      body: `Created for ${contactName(contact)}`,
      date: contact.createdAt,
      user: contact.owner?.name || "System",
    },
    ...(contact.updatedAt !== contact.createdAt
      ? [
          {
            id: `contact-updated-${contact.id}`,
            type: "CONTACT UPDATED",
            subject: "Contact updated",
            body: `Last edited for ${contactName(contact)}`,
            date: contact.updatedAt,
            user: contact.owner?.name || "System",
          },
        ]
      : []),
    ...contact.activities.map((item) => ({
      id: `activity-${item.id}`,
      type: item.type,
      subject: item.subject,
      body: item.body,
      date: item.createdAt,
      user: item.user?.name,
    })),
    ...contact.notes.map((item) => ({
      id: `note-${item.id}`,
      type: "NOTE",
      subject: item.title || "Note",
      body: item.body,
      date: item.createdAt,
      user: item.author?.name,
    })),
    ...contact.meetings.map((item) => ({
      id: `meeting-${item.id}`,
      type: "MEETING",
      subject: item.name,
      body:
        [item.type, item.location, item.outcome].filter(Boolean).join(" - ") ||
        null,
      date: item.activityAt,
      user: item.owner?.name,
    })),
    ...contact.tasks.map((item) => ({
      id: `task-${item.id}`,
      type: "TASK",
      subject: item.title,
      body:
        [
          item.status,
          item.priority ? `Priority: ${item.priority}` : "",
          item.assignee?.name ? `Assigned to ${item.assignee.name}` : "",
        ]
          .filter(Boolean)
          .join(" - ") || null,
      date: item.dueAt || item.createdAt,
      user: item.assignee?.name,
    })),
  ].sort(
    (left, right) =>
      new Date(right.date).getTime() - new Date(left.date).getTime(),
  );
  const createActivity = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!createType) return;
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch(
        `${API_URL}/contacts/${contact.id}/activities`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: createType,
            subject: form.get("subject"),
            body: form.get("body"),
          }),
        },
      );
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          message?: string;
        } | null;
        throw new Error(payload?.message || "Unable to save activity");
      }
      window.location.reload();
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Unable to save activity",
      );
      setSaving(false);
    }
  };
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2">
          <ChevronDown className="h-5 w-5" />
          <h2 className="text-2xl font-bold">Activities</h2>
        </div>
      </div>
      <CrmCard className="p-4">
        {timeline.length ? (
          <div className="space-y-3">
            {timeline.map((item) => (
              <article
                className="rounded-lg border border-[#dbe4ed] p-4"
                key={item.id}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="font-bold capitalize text-[#006d70]">
                    {item.type.toLowerCase()}
                  </p>
                  <time className="text-xs text-[#516f90]">
                    {new Date(item.date).toLocaleString()}
                  </time>
                </div>
                <p className="mt-2 text-sm font-semibold">{item.subject}</p>
                {item.body ? (
                  <p className="mt-1 whitespace-pre-wrap text-sm text-[#516f90]">
                    {item.body}
                  </p>
                ) : null}
                {item.user ? (
                  <p className="mt-3 text-xs text-[#516f90]">
                    Assigned to {item.user}
                  </p>
                ) : null}
              </article>
            ))}
          </div>
        ) : (
          <p className="py-10 text-center text-sm text-[#516f90]">
            No activities recorded for this contact.
          </p>
        )}
      </CrmCard>
      {createType ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <form
            className="w-full max-w-lg rounded-xl bg-white p-5 shadow-2xl"
            onSubmit={createActivity}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">
                {createType === "NOTE"
                  ? "Add note"
                  : `Log ${createType.toLowerCase()}`}
              </h3>
              <button
                type="button"
                className="text-2xl"
                onClick={() => setCreateType(null)}
                aria-label="Close"
              >
                x
              </button>
            </div>
            <label className="mt-4 block text-sm font-semibold">
              Subject
              <input
                className="mt-1 w-full rounded-md border border-[#b8c5d1] px-3 py-2"
                name="subject"
                required
              />
            </label>
            <label className="mt-3 block text-sm font-semibold">
              Details
              <textarea
                className="mt-1 min-h-28 w-full rounded-md border border-[#b8c5d1] px-3 py-2"
                name="body"
              />
            </label>
            {error ? (
              <p className="mt-3 text-sm text-red-700">{error}</p>
            ) : null}
            <div className="mt-4 flex justify-end gap-2">
              <button
                className="rounded-md border px-4 py-2"
                type="button"
                onClick={() => setCreateType(null)}
              >
                Cancel
              </button>
              <button
                className="rounded-md bg-[#006d70] px-4 py-2 font-semibold text-white"
                disabled={saving}
                type="submit"
              >
                {saving ? "Saving..." : "Save activity"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </section>
  );
}

function ContactRelatedPanels({ contact }: { contact: Contact }) {
  const panels = [
    [
      "Tickets (0)",
      MessageSquarePlus,
      "Track the customer requests associated with this record.",
    ],
    [
      "Attachments",
      FileUp,
      "See the files attached to your activities or uploaded to this record.",
    ],
  ] as const;
  return (
    <aside className="space-y-4">
      {contact.company ? (
        <CrmCard className="p-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 text-lg font-bold">
              <Building2 className="h-5 w-5" />
              Account
            </h3>
          </div>
          <Link
            className="mt-5 block rounded-lg border border-[#dbe4ed] p-3 hover:border-[#ff5c35]"
            href={`/companies/${contact.company.id}`}
          >
            <p className="font-bold text-[#006d70]">{contact.company.name}</p>
            <p className="mt-1 text-sm text-[#516f90]">
              {[
                contact.company.industry,
                contact.company.city,
                contact.company.state,
                contact.company.country,
              ]
                .filter(Boolean)
                .join(" - ") || "Account details"}
            </p>
            <p className="mt-1 text-sm text-[#516f90]">
              Phone: {display(contact.company.phone)}
            </p>
            <p className="mt-1 text-sm text-[#516f90]">
              Owner: {display(contact.company.owner?.name)}
            </p>
          </Link>
        </CrmCard>
      ) : (
        <CrmCard className="p-4">
          <h3 className="flex items-center gap-2 text-lg font-bold">
            <Building2 className="h-5 w-5" />
            Account
          </h3>
          <p className="py-8 text-center text-sm text-[#516f90]">
            This contact is not linked to a company.
          </p>
        </CrmCard>
      )}
      <CrmCard className="p-4">
        <h3 className="flex items-center gap-2 text-lg font-bold">
          <Target className="h-5 w-5" />
          Deals ({contact.deals.length})
        </h3>
        {contact.deals.length ? (
          <div className="mt-3 space-y-2">
            {contact.deals.map((deal) => (
              <Link
                className="block rounded border border-[#dbe4ed] p-2 hover:border-[#ff5c35]"
                href={`/deals/${deal.id}`}
                key={deal.id}
              >
                <p className="font-semibold">{deal.name}</p>
                <p className="text-xs text-[#516f90]">
                  {deal.stage} - {deal.pipeline}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-[#516f90]">
            No deals are associated with this contact.
          </p>
        )}
      </CrmCard>
      {panels.map(([title, Icon, text]) => (
        <CrmCard className="p-4" key={title}>
          <div className="flex items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 text-lg font-bold">
              <Icon className="h-5 w-5" />
              {title}
            </h3>
            <button className="inline-flex items-center gap-1 rounded-md border border-[#cbd6e2] px-3 py-1.5 text-sm font-semibold">
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>
          <div className="py-8 text-center">
            <Icon className="mx-auto h-8 w-8 text-[#7c98b6]" />
            <p className="mx-auto mt-3 max-w-[260px] text-sm text-[#516f90]">
              {text}
            </p>
          </div>
        </CrmCard>
      ))}
    </aside>
  );
}

function ContactPlaceholder({ title }: { title: string }) {
  return (
    <CrmCard className="p-8 text-center">
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-2 text-sm text-[#516f90]">
        This contact workspace is ready for the next CRM module.
      </p>
    </CrmCard>
  );
}
