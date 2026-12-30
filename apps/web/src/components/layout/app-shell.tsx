"use client";

import {
  Bell,
  BarChart3,
  BellOff,
  CalendarDays,
  Check,
  CheckSquare,
  ClipboardList,
  ChevronDown,
  FileText,
  Clock,
  Home,
  Menu,
  Phone,
  Plus,
  Search,
  Settings,
  Store,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/features/auth/auth-provider";
import { createHeaders, createIdempotencyKey } from "@/lib/idempotency";
import { FollowUpsPanel } from "./follow-ups-panel";

const SNOOZE_PRESETS = [
  ["15 min", 15],
  ["1 hour", 60],
  ["3 hours", 180],
] as const;

const STATUS_PRESETS = [
  ["To do", "TODO"],
  ["In progress", "IN_PROGRESS"],
  ["Waiting", "WAITING"],
] as const;

// "/" is the login route, which sends a signed-in user on to /dashboard, so
// Home has to match both. Every other entry matches its own page and anything
// nested under it, and placeholder "#" entries never match.
const isActivePath = (pathname: string, href: string) => {
  if (href === "/dashboard") return pathname === "/" || pathname === "/dashboard";
  if (!href || href === "#") return false;
  return pathname === href || pathname.startsWith(`${href}/`);
};

const toLocalInputValue = (date: Date) => {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const describeDue = (value?: string | null) => {
  if (!value) return { label: "No time set", overdue: false };
  const target = new Date(value);
  if (Number.isNaN(target.getTime())) return { label: "No time set", overdue: false };
  const diff = target.getTime() - Date.now();
  const overdue = diff < 0;
  const minutes = Math.round(Math.abs(diff) / 60000);
  const amount =
    minutes < 1
      ? "just now"
      : minutes < 60
        ? `${minutes} min`
        : minutes < 1440
          ? `${Math.round(minutes / 60)} hr`
          : `${Math.round(minutes / 1440)} day${Math.round(minutes / 1440) === 1 ? "" : "s"}`;
  if (minutes < 1) return { label: "Due now", overdue };
  return { label: overdue ? `Overdue by ${amount}` : `In ${amount}`, overdue };
};

const navigationItems = [
  ["Contacts", Phone, "/contacts"],
  ["Accounts", Store, "/companies"],
  ["Leads", CheckSquare, "/deals"],
  ["Tasks", ClipboardList, "/tasks"],
  ["Products", Store, "/products"],
  ["Quotations", FileText, "/sales-documents"],
  ["Meetings", CalendarDays, "/meetings"],
  ["Events", CalendarDays, "#"],
  ["Reports", BarChart3, "/reports"],
  ["Buyer Intent", Store, "#"],
  ["Brand", Settings, "#"],
] as const;

export function AppShell({
  children,
  compact = false,
}: {
  children: React.ReactNode;
  compact?: boolean;
}) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const displayRole = user?.roles?.some(
    (role) => role.toLowerCase() === "admin",
  )
    ? "Admin"
    : user?.designation?.trim() || "Staff";
  const isAdmin = user?.roles?.some(
    (role) => role.toLowerCase() === "admin",
  );
  const adminNavigation = user?.roles?.some(
    (role) => role.toLowerCase() === "admin",
  )
    ? ([["Users", Users, "/users"]] as const)
    : [];
  const [createOpen, setCreateOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [reminders, setReminders] = useState<
    Array<{
      id: string;
      kind: "task" | "meeting";
      title: string;
      dueAt?: string | null;
      remindAt?: string | null;
      meetingId?: string;
      location?: string | null;
      contact?: { firstName?: string; lastName?: string | null } | null;
      company?: { name?: string } | null;
    }>
  >([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [busyReminderId, setBusyReminderId] = useState<string | null>(null);
  const [reminderError, setReminderError] = useState("");
  const [openPanel, setOpenPanel] = useState<{
    id: string;
    type: "snooze" | "status";
  } | null>(null);
  const [customSnooze, setCustomSnooze] = useState("");
  const [showSetupPrompt] = useState(false);
  const createMenuRef = useRef<HTMLDivElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    // The session check finished and nobody is signed in: go to the login
    // route instead of sitting on an empty protected page.
    if (loading || user || pathname === "/") return;
    router.replace("/");
  }, [loading, user, pathname, router]);

  useEffect(() => {
    // Safety net: never let the session check hang forever. If the API has not
    // answered in time, send the browser to the login screen.
    if (!loading) return;
    const timer = window.setTimeout(() => {
      if (window.location.pathname !== "/") window.location.replace("/");
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [loading]);

  useEffect(() => {
    // Prevent browser/Next scroll restoration from leaving a newly loaded page
    // vertically or horizontally offset from the top-left position.
    window.history.scrollRestoration = "manual";
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);

  useEffect(() => {
    const closeCreateMenu = (event: MouseEvent) => {
      if (
        createMenuRef.current &&
        !createMenuRef.current.contains(event.target as Node)
      ) {
        setCreateOpen(false);
      }
    };
    const closeProfileMenu = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      )
        setProfileOpen(false);
    };
    const closeNotifications = (event: MouseEvent) => {
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target as Node)
      )
        setNotificationsOpen(false);
    };
    document.addEventListener("mousedown", closeCreateMenu);
    document.addEventListener("mousedown", closeProfileMenu);
    document.addEventListener("mousedown", closeNotifications);
    return () => {
      document.removeEventListener("mousedown", closeCreateMenu);
      document.removeEventListener("mousedown", closeProfileMenu);
      document.removeEventListener("mousedown", closeNotifications);
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    const loadReminders = async () => {
      try {
        const [taskResponse, meetingResponse] = await Promise.all([
          fetch(`${apiUrl}/tasks/reminders`, { cache: "no-store" }),
          fetch(`${apiUrl}/meetings/reminders`, { cache: "no-store" }),
        ]);
        const taskReminders = taskResponse.ok ? await taskResponse.json() : [];
        const meetingReminders = meetingResponse.ok
          ? await meetingResponse.json()
          : [];
        if (active)
          setReminders([
            ...((Array.isArray(taskReminders) ? taskReminders : []) as Array<{
              id: string;
              title: string;
              dueAt?: string | null;
              company?: { name?: string } | null;
            }>).map((item) => ({ ...item, kind: "task" as const })),
            ...((Array.isArray(meetingReminders) ? meetingReminders : []) as Array<{
              id: string;
              title: string;
              dueAt?: string | null;
              remindAt?: string | null;
              meetingId: string;
              location?: string | null;
              contact?: { firstName?: string; lastName?: string | null } | null;
              company?: { name?: string } | null;
            }>).map((item) => ({ ...item, kind: "meeting" as const })),
          ]);
      } catch {
        /* Notifications remain available when the API reconnects. */
      }
    };
    void loadReminders();
    const timer = window.setInterval(loadReminders, 30000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [user]);

  useEffect(() => {
    if (!notificationsOpen) {
      setOpenPanel(null);
      setReminderError("");
    }
  }, [notificationsOpen]);

  // A reminder row can be completed, re-scheduled or moved to another status
  // without leaving the panel. Each of these is a PATCH on the task; the row is
  // dropped locally so the list matches what the next poll will return.
  const patchTask = async (id: string, body: Record<string, unknown>) => {
    setBusyReminderId(id);
    setReminderError("");
    try {
      const response = await fetch(`${apiUrl}/tasks/${id}`, {
        method: "PATCH",
        headers: createHeaders(createIdempotencyKey()),
        body: JSON.stringify(body),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        const message = Array.isArray(payload?.message)
          ? payload.message.join(", ")
          : payload?.message;
        throw new Error(message || "Unable to update this task");
      }
      setReminders((current) =>
        current.filter((item) => !(item.kind === "task" && item.id === id)),
      );
      setOpenPanel(null);
      setCustomSnooze("");
    } catch (caught) {
      setReminderError(
        caught instanceof Error ? caught.message : "Unable to update this task",
      );
    } finally {
      setBusyReminderId(null);
    }
  };

  const snoozeTask = (id: string, minutes: number) =>
    patchTask(id, {
      reminderAt: new Date(Date.now() + minutes * 60000).toISOString(),
    });

  const snoozeTaskUntil = (id: string, value: string) => {
    const target = new Date(value);
    if (Number.isNaN(target.getTime())) {
      setReminderError("Pick a valid date and time");
      return;
    }
    if (target.getTime() <= Date.now()) {
      setReminderError("Pick a time in the future");
      return;
    }
    return patchTask(id, { reminderAt: target.toISOString() });
  };

  const dismissMeeting = async (meetingId: string) => {
    setBusyReminderId(meetingId);
    try {
      await fetch(`${apiUrl}/meetings/${meetingId}/reminders/dismiss`, {
        method: "POST",
        headers: createHeaders(createIdempotencyKey()),
      });
      setReminders((current) =>
        current.filter((reminder) => reminder.meetingId !== meetingId),
      );
    } catch {
      setReminderError("Unable to dismiss this reminder");
    } finally {
      setBusyReminderId(null);
    }
  };

  if (loading || !user)
    return (
      <div className="grid min-h-screen place-items-center gap-3 text-sm text-[#516f90]">
        <p>{loading ? "Checking session…" : "Redirecting to sign in…"}</p>
        {/* Escape hatch: a session check should never leave anyone stranded on
            this screen with no way forward. */}
        <a className="underline" href="/?signedout=1">
          Back to sign in
        </a>
      </div>
    );
  return (
    <div className="min-h-screen bg-[#f5f6f8] text-[#213343]">
      {mobileNavOpen ? (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-black/45 xl:hidden"
          onClick={() => setMobileNavOpen(false)}
          type="button"
        />
      ) : null}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-white/5 bg-[#232528] text-white shadow-2xl transition-all duration-200 xl:translate-x-0 xl:shadow-none ${sidebarCollapsed ? "w-[240px] xl:w-[68px]" : "w-[240px] xl:w-[190px]"} ${mobileNavOpen ? "translate-x-0" : "-translate-x-full xl:flex"}`}
        style={{
          background:
            "linear-gradient(to bottom, #232528 0%, #232528 72%, #303438 100%)",
        }}
      >
        <div
          className={`flex h-[58px] items-center gap-2 ${sidebarCollapsed ? "justify-center px-2" : "px-5"}`}
        >
          <img
            className="h-8 w-8 object-contain"
            src="/Omsons Logo.png"
            alt="Omsons logo"
          />
          {!sidebarCollapsed ? (
            <span className="text-sm font-semibold tracking-wide">CRM</span>
          ) : null}
        </div>

        <nav className="min-h-0 flex-1 overflow-y-auto px-2 pb-4 [scrollbar-color:#5b5f64_transparent] [scrollbar-width:thin]">
          <Link
            className={`mb-4 flex items-center rounded-md py-2.5 text-sm transition ${sidebarCollapsed ? "justify-center px-2" : "gap-3 px-3"} ${isActivePath(pathname, "/dashboard") ? "bg-[#666666] text-white" : "text-white/85 hover:bg-white/10"}`}
            href="/dashboard"
            onClick={() => setMobileNavOpen(false)}
          >
            <Home className="h-4 w-4" />
            {!sidebarCollapsed ? "Home" : null}
          </Link>

          <div className="border-t border-white/25 py-3">
            <div className="space-y-1">
              {[...navigationItems, ...adminNavigation].map(
                ([label, Icon, href]) => {
                  const active = isActivePath(pathname, href);
                  return (
                    <Link
                      className={`flex items-center rounded-md py-2.5 text-sm transition ${sidebarCollapsed ? "justify-center px-2" : "gap-3 px-3"} ${
                        active
                          ? "bg-[#666666] text-white"
                          : "text-white/85 hover:bg-white/10"
                      }`}
                      href={href}
                      key={label}
                      onClick={(event) => {
                        setMobileNavOpen(false);
                        if (href === "/reports") {
                          event.preventDefault();
                          router.push("/reports");
                        }
                      }}
                    >
                      <Icon className="h-4 w-4" />
                      {!sidebarCollapsed ? label : null}
                    </Link>
                  );
                },
              )}
            </div>
          </div>
        </nav>

        {showSetupPrompt ? (
          <div className="mx-2 mb-3 shrink-0 rounded-md border border-white/10 bg-[#2d3034] p-3">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
              <span className="text-[#ff5c35]">▥</span>
              Get more from CRM
            </div>
            <p className="text-xs leading-4 text-white/60">
              Complete your setup to reach your goals faster.
            </p>
            <button className="mt-3 w-full rounded-md bg-[#ff5c35] px-3 py-2 text-xs font-semibold text-white">
              Continue Setup
            </button>
          </div>
        ) : null}
      </aside>

      <div
        className={`bg-[#232528] ${sidebarCollapsed ? "xl:pl-[68px]" : "xl:pl-[190px]"}`}
      >
        <header className="sticky top-0 z-50 flex h-[52px] items-center justify-between border-b border-black/10 bg-[#2f2f2f] px-3 text-white shadow-sm lg:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <button
              className="rounded-md p-2 hover:bg-white/10"
              aria-label="Toggle navigation"
              onClick={() => {
                if (window.matchMedia("(min-width: 1280px)").matches)
                  setSidebarCollapsed((collapsed) => !collapsed);
                else setMobileNavOpen(true);
              }}
              type="button"
            >
              <Menu className="h-5 w-5" />
            </button>
            <label className="flex h-10 w-[min(520px,42vw)] items-center gap-3 rounded-full border border-white/40 bg-transparent px-5 text-sm text-white/80">
              <input
                className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-white/80"
                placeholder="Find in Omsons CRM"
              />
              <Search className="h-5 w-5 shrink-0 text-white" />
            </label>
            <button className="hidden items-center gap-2 px-3 text-base font-semibold text-white lg:flex">
              <span className="text-[#ff5c35]">✦</span>
              Om Assistant
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button className="hidden">
              <span className="grid h-4 w-4 place-items-center rounded-full border border-white text-[10px]">
                ↑
              </span>
            </button>
            <div className="relative" ref={createMenuRef}>
              <button
                className="flex h-9 items-center gap-2 rounded-md bg-white/10 px-3 text-base font-medium text-white hover:bg-white/15"
                onClick={() => setCreateOpen((open) => !open)}
                aria-label="Create"
                type="button"
              >
                <Plus className="h-6 w-6 rounded-full bg-[#ff5c35] p-1 text-white" />
                New
              </button>
              {createOpen ? (
                <div className="absolute left-0 top-11 z-50 w-52 rounded-lg bg-[#2f2f2f] py-4 text-white shadow-2xl">
                  {["Contact", "Account", "Lead", "Ticket", "Task"].map(
                    (item) => (
                      <button
                        className="block w-full px-8 py-3 text-left text-lg hover:bg-white/10"
                        key={item}
                        type="button"
                      >
                        {item}
                      </button>
                    ),
                  )}
                </div>
              ) : null}
            </div>
            {[Phone, Store].map((Icon, index) => (
              <button
                className="relative hidden rounded-md p-1.5 text-white/90 hover:bg-white/10 sm:block"
                key={index}
                aria-label="Toolbar action"
              >
                <Icon className="h-4 w-4" />
              </button>
            ))}
            <FollowUpsPanel apiUrl={apiUrl} />
            <Link
              className="relative hidden rounded-md p-1.5 text-white/90 hover:bg-white/10 sm:block"
              href="/settings/email"
              aria-label="Email settings"
            >
              <Settings className="h-4 w-4" />
            </Link>
            <div className="relative hidden sm:block" ref={notificationsRef}>
              <button
                className="relative rounded-md p-1.5 text-white/90 hover:bg-white/10"
                onClick={() => setNotificationsOpen((open) => !open)}
                aria-label={`Notifications${reminders.length ? `, ${reminders.length} unread` : ""}`}
                aria-expanded={notificationsOpen}
                type="button"
              >
                <Bell className="h-4 w-4" />
                {reminders.length ? (
                  <span className="absolute -right-0.5 -top-0.5 grid h-3.5 min-w-3.5 place-items-center rounded-full bg-[#ff5c35] px-0.5 text-[9px] font-bold text-white">
                    {reminders.length > 9 ? "9+" : reminders.length}
                  </span>
                ) : null}
              </button>
              {notificationsOpen ? (
                <div className="absolute right-0 top-11 z-50 w-[22rem] overflow-hidden rounded-2xl border border-[#e2e7ec] bg-white text-[#213343] shadow-[0_20px_50px_-12px_rgba(33,51,67,0.35)]">
                  <div className="flex items-center justify-between border-b border-[#eef1f4] px-4 py-3">
                    <strong className="text-[15px] tracking-tight">
                      Notifications
                    </strong>
                    {reminders.length ? (
                      <span className="rounded-full bg-[#eef6f6] px-2 py-0.5 text-[11px] font-semibold text-[#005b5d]">
                        {reminders.length} reminder
                        {reminders.length === 1 ? "" : "s"}
                      </span>
                    ) : null}
                  </div>
                  {reminderError ? (
                    <p className="border-b border-[#fadcd4] bg-[#fef3f0] px-4 py-2 text-xs font-medium text-[#b23c17]">
                      {reminderError}
                    </p>
                  ) : null}
                  {reminders.length ? (
                    <div className="max-h-[26rem] overflow-y-auto">
                      {reminders.map((item) => {
                        const contactName = item.contact
                          ? `${item.contact.firstName ?? ""} ${item.contact.lastName ?? ""}`.trim()
                          : "";
                        const isMeeting = item.kind === "meeting";
                        const timing = describeDue(item.dueAt);
                        const busy = busyReminderId === (isMeeting ? item.meetingId : item.id);
                        const panel =
                          openPanel?.id === item.id ? openPanel.type : null;
                        const meta = [item.company?.name, contactName, item.location]
                          .filter(Boolean)
                          .join(" · ");
                        return (
                          <div
                            className={`group border-b border-[#f1f4f7] px-4 py-3 transition last:border-0 ${busy ? "opacity-60" : "hover:bg-[#fafbfc]"}`}
                            key={item.id}
                          >
                            <div className="flex gap-3">
                              <span
                                className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg ${isMeeting ? "bg-[#eaf1fb] text-[#2b6cb0]" : "bg-[#eef6f6] text-[#005b5d]"}`}
                              >
                                {isMeeting ? (
                                  <CalendarDays className="h-4 w-4" />
                                ) : (
                                  <ClipboardList className="h-4 w-4" />
                                )}
                              </span>
                              <div className="min-w-0 flex-1">
                                <Link
                                  className="block"
                                  href={isMeeting ? "/meetings" : "/tasks"}
                                  onClick={() => setNotificationsOpen(false)}
                                >
                                  <p className="truncate text-sm font-semibold leading-5">
                                    {item.title}
                                  </p>
                                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                    <span
                                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${timing.overdue ? "bg-[#fdeceb] text-[#b23c17]" : "bg-[#eef1f4] text-[#516f90]"}`}
                                    >
                                      {timing.label}
                                    </span>
                                    <span className="text-[11px] text-[#718096]">
                                      {item.dueAt
                                        ? new Date(item.dueAt).toLocaleString("en-IN", {
                                            dateStyle: "medium",
                                            timeStyle: "short",
                                          })
                                        : isMeeting
                                          ? "Scheduled"
                                          : "Reminder due"}
                                    </span>
                                  </div>
                                  {meta ? (
                                    <p className="mt-1 truncate text-[11px] text-[#718096]">
                                      {meta}
                                    </p>
                                  ) : null}
                                </Link>
                                {isMeeting ? (
                                  item.meetingId ? (
                                    <button
                                      className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-[#dfe3e8] px-2.5 py-1 text-[11px] font-semibold text-[#516f90] transition hover:border-[#f0b9a8] hover:bg-[#fef3f0] hover:text-[#b23c17] disabled:cursor-not-allowed"
                                      type="button"
                                      disabled={busy}
                                      onClick={() => dismissMeeting(item.meetingId!)}
                                    >
                                      <BellOff className="h-3.5 w-3.5" />
                                      Don’t remind me again
                                    </button>
                                  ) : null
                                ) : (
                                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                    <button
                                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#005b5d] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-[#00494b] disabled:cursor-not-allowed disabled:opacity-60"
                                      type="button"
                                      disabled={busy}
                                      onClick={() =>
                                        patchTask(item.id, { status: "COMPLETED" })
                                      }
                                    >
                                      <Check className="h-3.5 w-3.5" />
                                      Complete
                                    </button>
                                    <button
                                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition disabled:cursor-not-allowed ${panel === "snooze" ? "border-[#005b5d] bg-[#eef6f6] text-[#005b5d]" : "border-[#dfe3e8] text-[#516f90] hover:border-[#c3ccd6] hover:bg-[#f7f9fb]"}`}
                                      type="button"
                                      disabled={busy}
                                      onClick={() => {
                                        setReminderError("");
                                        setCustomSnooze(
                                          toLocalInputValue(
                                            new Date(Date.now() + 60 * 60 * 1000),
                                          ),
                                        );
                                        setOpenPanel(
                                          panel === "snooze"
                                            ? null
                                            : { id: item.id, type: "snooze" },
                                        );
                                      }}
                                    >
                                      <Clock className="h-3.5 w-3.5" />
                                      Snooze
                                    </button>
                                    <button
                                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition disabled:cursor-not-allowed ${panel === "status" ? "border-[#005b5d] bg-[#eef6f6] text-[#005b5d]" : "border-[#dfe3e8] text-[#516f90] hover:border-[#c3ccd6] hover:bg-[#f7f9fb]"}`}
                                      type="button"
                                      disabled={busy}
                                      onClick={() => {
                                        setReminderError("");
                                        setOpenPanel(
                                          panel === "status"
                                            ? null
                                            : { id: item.id, type: "status" },
                                        );
                                      }}
                                    >
                                      Status
                                      <ChevronDown className="h-3 w-3" />
                                    </button>
                                  </div>
                                )}
                                {panel === "snooze" ? (
                                  <div className="mt-2 rounded-xl border border-[#e2e7ec] bg-[#fafbfc] p-2">
                                    <div className="flex flex-wrap gap-1.5">
                                      {SNOOZE_PRESETS.map(([label, minutes]) => (
                                        <button
                                          className="rounded-full border border-[#dfe3e8] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#516f90] transition hover:border-[#005b5d] hover:text-[#005b5d]"
                                          key={label}
                                          type="button"
                                          disabled={busy}
                                          onClick={() => snoozeTask(item.id, minutes)}
                                        >
                                          {label}
                                        </button>
                                      ))}
                                      <button
                                        className="rounded-full border border-[#dfe3e8] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#516f90] transition hover:border-[#005b5d] hover:text-[#005b5d]"
                                        type="button"
                                        disabled={busy}
                                        onClick={() => {
                                          const target = new Date();
                                          target.setDate(target.getDate() + 1);
                                          target.setHours(9, 0, 0, 0);
                                          void snoozeTaskUntil(
                                            item.id,
                                            toLocalInputValue(target),
                                          );
                                        }}
                                      >
                                        Tomorrow 9 am
                                      </button>
                                    </div>
                                    <div className="mt-2 flex items-center gap-1.5">
                                      <input
                                        className="min-w-0 flex-1 rounded-lg border border-[#dfe3e8] bg-white px-2 py-1 text-[11px] outline-none focus:border-[#005b5d]"
                                        type="datetime-local"
                                        min={toLocalInputValue(new Date())}
                                        value={customSnooze}
                                        onChange={(event) =>
                                          setCustomSnooze(event.target.value)
                                        }
                                      />
                                      <button
                                        className="rounded-lg bg-[#005b5d] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-[#00494b] disabled:opacity-60"
                                        type="button"
                                        disabled={busy || !customSnooze}
                                        onClick={() =>
                                          void snoozeTaskUntil(item.id, customSnooze)
                                        }
                                      >
                                        Set
                                      </button>
                                    </div>
                                  </div>
                                ) : null}
                                {panel === "status" ? (
                                  <div className="mt-2 flex flex-wrap gap-1.5 rounded-xl border border-[#e2e7ec] bg-[#fafbfc] p-2">
                                    {STATUS_PRESETS.map(([label, value]) => (
                                      <button
                                        className="rounded-full border border-[#dfe3e8] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#516f90] transition hover:border-[#005b5d] hover:text-[#005b5d]"
                                        key={value}
                                        type="button"
                                        disabled={busy}
                                        onClick={() =>
                                          // The reminder has been acted on, so it
                                          // is cleared along with the status —
                                          // otherwise the past reminderAt would
                                          // bring this row back on the next poll.
                                          patchTask(item.id, {
                                            status: value,
                                            reminderAt: null,
                                          })
                                        }
                                      >
                                        {label}
                                      </button>
                                    ))}
                                  </div>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="px-4 py-10 text-center">
                      <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-[#eef1f4] text-[#516f90]">
                        <Bell className="h-5 w-5" />
                      </span>
                      <p className="mt-2 text-sm font-semibold">You’re all caught up</p>
                      <p className="text-xs text-[#718096]">No pending reminders</p>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
            <span className="hidden h-8 w-px bg-white/35 sm:block" />
            <div className="relative" ref={profileMenuRef}>
              <button
                className="flex items-center gap-2 rounded-md p-1 hover:bg-white/10"
                onClick={() => setProfileOpen((open) => !open)}
                type="button"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
              >
                <span className="relative grid h-6 w-6 place-items-center overflow-hidden rounded-full bg-[#dbe4ed] text-xs font-semibold text-[#516f90]">
                  {(user.name || user.email || "U").charAt(0).toUpperCase()}
                  {isAdmin && user.id ? (
                    // eslint-disable-next-next-line @next/next/no-img-element
                    <img
                      className="absolute inset-0 h-full w-full object-cover"
                      src={`${apiUrl}/users/admin/${user.id}/profile-image`}
                      alt=""
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  ) : null}
                </span>
                <span className="hidden text-left sm:inline">
                  <span className="block text-base font-bold">
                    {user.name || user.email}
                  </span>
                  <span className="block text-[10px] font-normal text-white/70">
                    {displayRole}
                  </span>
                </span>
                <ChevronDown className="h-4 w-4 text-white" />
              </button>
              {profileOpen ? (
                <div
                  className="absolute right-0 top-11 z-50 w-60 rounded-lg border border-white/10 bg-[#2f2f2f] p-2 text-white shadow-2xl"
                  role="menu"
                >
                  <div className="border-b border-white/10 px-3 py-2">
                    <p className="truncate text-sm font-semibold">
                      {user.name || user.email}
                    </p>
                    <p className="truncate text-xs text-white/60">
                      {displayRole}
                    </p>
                  </div>
                  {isAdmin ? (
                    <Link
                      className="mt-1 block w-full rounded-md px-3 py-2 text-left text-sm text-white/85 hover:bg-white/10"
                      href="/settings/admin"
                      onClick={() => setProfileOpen(false)}
                      role="menuitem"
                    >
                      Admin profile & signature
                    </Link>
                  ) : null}
                  <button
                    className="mt-1 w-full rounded-md px-3 py-2 text-left text-sm text-white/85 hover:bg-white/10"
                    onClick={() => void logout()}
                    type="button"
                    role="menuitem"
                  >
                    Logout
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </header>
        <main
          className={`${compact ? "h-[calc(100dvh-52px)] min-h-0 overflow-hidden" : "min-h-screen overflow-visible"} rounded-tl-[22px] bg-white p-0`}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
