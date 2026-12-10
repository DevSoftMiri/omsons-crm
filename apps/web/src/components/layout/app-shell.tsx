"use client";

import {
  Bell,
  BarChart3,
  CalendarDays,
  CheckSquare,
  ClipboardList,
  ChevronDown,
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

const navigationItems = [
  ["Contacts", Phone, "/contacts"],
  ["Accounts", Store, "/companies"],
  ["Leads", CheckSquare, "/deals"],
  ["Tasks", ClipboardList, "/tasks"],
  ["Products", Store, "/products"],
  ["Meetings", CalendarDays, "/meetings"],
  ["Segments", CalendarDays, "/segments"],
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
  const [showSetupPrompt] = useState(false);
  const createMenuRef = useRef<HTMLDivElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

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

  if (loading)
    return (
      <div className="grid min-h-screen place-items-center text-sm text-[#516f90]">
        Checking session…
      </div>
    );
  if (!user) return null;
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
            className={`mb-4 flex items-center rounded-md py-2.5 text-sm ${sidebarCollapsed ? "justify-center px-2" : "gap-3 px-3"} ${pathname === "/" ? "bg-[#666666] text-white" : "text-white/85 hover:bg-white/10"}`}
            href="/"
            onClick={() => setMobileNavOpen(false)}
          >
            <Home className="h-4 w-4" />
            {!sidebarCollapsed ? "Home" : null}
          </Link>

          <div className="border-t border-white/25 py-3">
            <div className="space-y-1">
              {[...navigationItems, ...adminNavigation].map(
                ([label, Icon, href]) => {
                  const active =
                    href === "/deals"
                      ? pathname.startsWith("/deals")
                      : href === "/companies"
                        ? pathname.startsWith("/companies")
                        : href === "/products"
                          ? pathname.startsWith("/products")
                          : href === "/meetings"
                            ? pathname.startsWith("/meetings")
                          : href === "/reports"
                            ? pathname.startsWith("/reports")
                            : href === "/tasks"
                              ? pathname.startsWith("/tasks")
                              : href === "/segments"
                                ? pathname.startsWith("/segments")
                                : href === "/users"
                                  ? pathname.startsWith("/users")
                                  : false;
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
            {[Phone, Store, CheckSquare, Settings].map((Icon, index) => (
              <button
                className="relative hidden rounded-md p-1.5 text-white/90 hover:bg-white/10 sm:block"
                key={index}
                aria-label="Toolbar action"
              >
                <Icon className="h-4 w-4" />
              </button>
            ))}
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
                <div className="absolute right-0 top-10 z-50 w-80 rounded-xl border border-[#e2e7ec] bg-white p-3 text-[#213343] shadow-2xl">
                  <div className="flex items-center justify-between border-b pb-2">
                    <strong>Notifications</strong>
                    {reminders.length ? (
                      <span className="text-xs text-[#718096]">
                        {reminders.length} reminder
                        {reminders.length === 1 ? "" : "s"}
                      </span>
                    ) : null}
                  </div>
                  {reminders.length ? (
                    <div className="max-h-80 overflow-y-auto">
                      {reminders.map((item) => {
                        const contactName = item.contact
                          ? `${item.contact.firstName ?? ""} ${item.contact.lastName ?? ""}`.trim()
                          : "";
                        return (
                          <div className="border-b px-1 py-3 last:border-0" key={item.id}>
                            <Link
                              className="block hover:bg-[#f7f9fb]"
                              href={item.kind === "meeting" ? "/meetings" : "/tasks"}
                              onClick={() => setNotificationsOpen(false)}
                            >
                              <p className="text-sm font-semibold">
                                {item.kind === "meeting" ? "Meeting: " : "Task: "}
                                {item.title}
                              </p>
                              <p className="mt-1 text-xs text-[#718096]">
                                {item.kind === "meeting" ? "Scheduled" : "Reminder due"}
                                {item.dueAt
                                  ? ` · ${new Date(item.dueAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}`
                                  : ""}
                              </p>
                              {item.company?.name || contactName || item.location ? (
                                <p className="mt-1 text-xs text-[#718096]">
                                  {[item.company?.name, contactName, item.location]
                                    .filter(Boolean)
                                    .join(" · ")}
                                </p>
                              ) : null}
                            </Link>
                            {item.kind === "meeting" && item.meetingId ? (
                              <button
                                className="mt-2 text-xs font-semibold text-[#d94720] hover:underline"
                                type="button"
                                onClick={async () => {
                                  await fetch(`${apiUrl}/meetings/${item.meetingId}/reminders/dismiss`, { method: "POST" });
                                  setReminders((current) => current.filter((reminder) => reminder.meetingId !== item.meetingId));
                                }}
                              >
                                Don’t remind me again
                              </button>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="py-6 text-center text-sm text-[#718096]">
                      No pending reminders
                    </p>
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
                <span className="grid h-6 w-6 place-items-center rounded-full bg-[#dbe4ed] text-xs font-semibold text-[#516f90]">
                  {(user.name || user.email || "U").charAt(0).toUpperCase()}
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
