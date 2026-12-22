"use client";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/features/auth/auth-provider";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  IndianRupee,
  Layers,
  RefreshCw,
  Target,
  TrendingUp,
  UserRound,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
const isAbortError = (error: unknown) =>
  error instanceof Error && error.name === "AbortError";

type StageRow = {
  name: string;
  count: number;
  amount: number;
  weightedAmount: number;
};
type TaskRow = {
  id: string;
  title?: string;
  dueAt?: string | null;
  priority?: string | null;
  status?: string | null;
  company?: { id: string; name: string } | null;
};
type MeetingRow = {
  id: string;
  name?: string;
  activityAt?: string | null;
  type?: string | null;
  location?: string | null;
  company?: { id: string; name: string } | null;
  contact?: { id: string; firstName?: string; lastName?: string | null } | null;
};
type DealRow = {
  id: string;
  name?: string;
  amount?: number | null;
  stage?: string;
  closeDate?: string | null;
  expectedCloseDate?: string | null;
  company?: { id: string; name: string } | null;
};
type CompanyRow = {
  id: string;
  name?: string;
  regions?: string[];
  customerType?: string | null;
  updatedAt?: string;
  owner?: { id: string; name: string } | null;
  openDealValue?: number;
  openDealCount?: number;
};
type ActivityRow = {
  id: string;
  type?: string;
  action?: string;
  subject?: string;
  occurredAt?: string;
  companyId?: string | null;
  companyName?: string | null;
  user?: { name?: string };
};
type Dashboard = {
  period: string;
  range: { start: string; end: string };
  metrics: Record<string, number>;
  pipeline: StageRow[];
  recentCompanies: CompanyRow[];
  pendingWork: {
    overdueTasks?: TaskRow[];
    todayTasks?: TaskRow[];
    upcomingMeetings?: MeetingRow[];
    closingDeals?: DealRow[];
  };
  recentActivity: ActivityRow[];
  insights: {
    byRegion: StageRow[];
    byCustomerType: StageRow[];
    byProductCategory: StageRow[];
  };
};

// Indian money reads in lakh/crore, but only once the number is big enough to
// warrant it — the old formatter turned every amount into "₹0.1L".
const money = (value = 0) => {
  const amount = Number(value) || 0;
  if (Math.abs(amount) >= 10000000)
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  if (Math.abs(amount) >= 100000) return `₹${(amount / 100000).toFixed(2)} L`;
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
};
const shortDate = (value?: string | null) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      })
    : "—";
const relative = (value?: string | null) => {
  if (!value) return "";
  const diff = Date.now() - new Date(value).getTime();
  const minutes = Math.round(Math.abs(diff) / 60000);
  const ahead = diff < 0;
  const label =
    minutes < 1
      ? "just now"
      : minutes < 60
        ? `${minutes} min`
        : minutes < 1440
          ? `${Math.round(minutes / 60)} hr`
          : `${Math.round(minutes / 1440)} d`;
  if (minutes < 1) return label;
  return ahead ? `in ${label}` : `${label} ago`;
};

export function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [period, setPeriod] = useState("current-quarter");
  const [data, setData] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const hasData = useRef(false);
  const load = useCallback(
    async (signal?: AbortSignal) => {
      if (hasData.current) setRefreshing(true);
      else setLoading(true);
      setError("");
      try {
        let response: Response | undefined;
        let lastError: unknown;
        for (let attempt = 0; attempt < 3; attempt += 1) {
          if (signal?.aborted) return;
          try {
            response = await fetch(
              `${API_URL}/dashboard/summary?period=${period}`,
              { signal },
            );
            if (
              response.ok ||
              (response.status < 500 && response.status !== 503)
            )
              break;
            lastError = new Error(`Dashboard API returned ${response.status}`);
          } catch (caught) {
            if (signal?.aborted || isAbortError(caught)) return;
            lastError = caught;
          }
          if (attempt < 2) {
            await new Promise<void>((resolve) => {
              const timeout = window.setTimeout(resolve, 350 * (attempt + 1));
              signal?.addEventListener(
                "abort",
                () => {
                  window.clearTimeout(timeout);
                  resolve();
                },
                { once: true },
              );
            });
            if (signal?.aborted) return;
          }
        }
        if (signal?.aborted) return;
        if (!response?.ok)
          throw lastError ?? new Error("Unable to load dashboard");
        const nextData = (await response.json()) as Dashboard;
        if (signal?.aborted) return;
        hasData.current = true;
        setData(nextData);
      } catch (caught) {
        if (signal?.aborted || isAbortError(caught)) return;
        setError(
          caught instanceof TypeError
            ? "API server is unavailable"
            : caught instanceof Error
              ? caught.message
              : "Unable to load dashboard",
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [period],
  );
  useEffect(() => {
    if (authLoading || !user) return;
    void load();
  }, [authLoading, user, load]);
  return (
    <AppShell>
      <main className="mx-auto max-w-[1450px] px-3 py-5 sm:px-5">
        <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#ff5c35]">
              Sales workspace
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-[#172235]">
              Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
            </h1>
            <p className="text-sm text-[#718096]">
              Pipeline, accounts, follow-ups and everything moving today.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span
              aria-live="polite"
              className={`text-xs text-[#718096] transition-opacity ${refreshing ? "opacity-100" : "opacity-0"}`}
            >
              Updating…
            </span>
            <select
              className="h-9 rounded-lg border border-[#dbe4ed] bg-white px-3 text-sm outline-none focus:border-[#005b5d]"
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
            >
              <option value="current-month">This month</option>
              <option value="current-quarter">This quarter</option>
              <option value="current-year">This year</option>
            </select>
            <button
              className="flex h-9 items-center gap-2 rounded-lg border border-[#dbe4ed] bg-white px-3 text-sm font-medium transition hover:border-[#005b5d] disabled:opacity-50"
              disabled={refreshing}
              onClick={() => void load()}
              type="button"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
          </div>
        </header>
        {loading ? (
          <DashboardSkeleton />
        ) : error || !data ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-10 text-center text-sm text-red-700">
            {error || "No dashboard data"}
            <br />
            <button
              className="mt-3 rounded-lg bg-[#ff5c35] px-4 py-2 text-xs font-semibold text-white"
              onClick={() => void load()}
              type="button"
            >
              Retry
            </button>
          </div>
        ) : (
          <DashboardContent data={data} />
        )}
      </main>
    </AppShell>
  );
}

function DashboardSkeleton() {
  return (
    <div
      aria-label="Loading dashboard"
      className="animate-pulse space-y-4"
      role="status"
    >
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div
            className="h-[104px] rounded-xl border border-[#e4e9ee] bg-white p-4"
            key={index}
          >
            <div className="h-7 w-7 rounded-lg bg-[#e8edf2]" />
            <div className="mt-3 h-2.5 w-24 rounded bg-[#edf1f5]" />
            <div className="mt-2.5 h-5 w-16 rounded bg-[#e1e8ee]" />
          </div>
        ))}
      </div>
      {Array.from({ length: 3 }, (_, index) => (
        <div className="grid gap-4 lg:grid-cols-2" key={index}>
          <SkeletonPanel rows={4} />
          <SkeletonPanel rows={4} />
        </div>
      ))}
    </div>
  );
}

function SkeletonPanel({ rows }: { rows: number }) {
  return (
    <div className="min-h-[200px] rounded-xl border border-[#e4e9ee] bg-white p-4">
      <div className="mb-5 h-3 w-36 rounded bg-[#e8edf2]" />
      <div className="space-y-4">
        {Array.from({ length: rows }, (_, index) => (
          <div className="flex items-center justify-between" key={index}>
            <div
              className="h-2.5 rounded bg-[#edf1f5]"
              style={{ width: `${45 + index * 10}%` }}
            />
            <div className="h-3 w-10 rounded bg-[#e1e8ee]" />
          </div>
        ))}
      </div>
    </div>
  );
}

function DashboardContent({ data }: { data: Dashboard }) {
  const m = data.metrics ?? {};
  const overdue = data.pendingWork?.overdueTasks ?? [];
  const todayTasks = data.pendingWork?.todayTasks ?? [];
  const meetings = data.pendingWork?.upcomingMeetings ?? [];
  const closing = data.pendingWork?.closingDeals ?? [];
  const attention = [
    {
      label: "Overdue tasks",
      value: m.overdueTasks ?? 0,
      href: "/tasks",
      tone: "danger" as const,
    },
    {
      label: "Tasks due today",
      value: m.tasksDueToday ?? 0,
      href: "/tasks",
      tone: "warn" as const,
    },
    {
      label: "Meetings in the next 7 days",
      value: m.meetingsThisWeek ?? 0,
      href: "/meetings",
      tone: "info" as const,
    },
    {
      label: "Leads closing this month",
      value: m.dealsClosingThisMonth ?? 0,
      href: "/deals",
      tone: "info" as const,
    },
  ];
  const allClear = attention.every((item) => !item.value);
  const topStageAmount = Math.max(
    1,
    ...(data.pipeline ?? []).map((stage) => stage.amount || 0),
  );
  const cards: Array<{
    label: string;
    value: string | number;
    hint?: string;
    icon: typeof TrendingUp;
    accent?: boolean;
  }> = [
    {
      label: "Open pipeline",
      value: money(m.openPipelineValue),
      hint: `${m.openDealCount ?? 0} open leads`,
      icon: IndianRupee,
      accent: true,
    },
    {
      label: "Weighted pipeline",
      value: money(m.weightedPipelineValue),
      hint: "By stage probability",
      icon: Target,
    },
    {
      label: "Closing this month",
      value: m.dealsClosingThisMonth ?? 0,
      hint: money(m.closingThisMonthValue),
      icon: CalendarDays,
    },
    {
      label: "Overdue tasks",
      value: m.overdueTasks ?? 0,
      hint: `${m.tasksDueToday ?? 0} due today`,
      icon: AlertTriangle,
    },
    {
      label: "Meetings this week",
      value: m.meetingsThisWeek ?? 0,
      hint: "Next 7 days",
      icon: Clock,
    },
    {
      label: "New leads",
      value: m.newDeals ?? 0,
      hint: "This period",
      icon: TrendingUp,
    },
    {
      label: "New accounts",
      value: m.newCompanies ?? 0,
      hint: "This period",
      icon: Building2,
    },
    {
      label: "New contacts",
      value: m.newContacts ?? 0,
      hint: "This period",
      icon: UserRound,
    },
  ];
  return (
    <>
      <section className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map((card) => (
          <div
            className={`rounded-xl border bg-white p-4 transition hover:shadow-sm ${card.accent ? "border-[#ffad97] bg-gradient-to-b from-[#fff7f4] to-white" : "border-[#e4e9ee]"}`}
            key={card.label}
          >
            <span
              className={`grid h-7 w-7 place-items-center rounded-lg ${card.accent ? "bg-[#ffe6de] text-[#d94720]" : "bg-[#f1f5f8] text-[#5b7189]"}`}
            >
              <card.icon className="h-4 w-4" />
            </span>
            <p className="mt-2.5 text-xs font-medium text-[#7b8795]">
              {card.label}
            </p>
            <strong className="block text-xl leading-7 tracking-tight text-[#172235]">
              {card.value}
            </strong>
            {card.hint ? (
              <p className="text-[11px] text-[#9aa7b4]">{card.hint}</p>
            ) : null}
          </div>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Panel
            title="Pipeline by stage"
            icon={<Layers className="h-4 w-4" />}
            action="Open board"
            href="/deals"
          >
            {data.pipeline?.length ? (
              <div className="space-y-2.5">
                {data.pipeline.map((stage) => (
                  <div key={stage.name}>
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="font-semibold text-[#26364a]">
                        {stage.name}
                      </span>
                      <span className="text-[#7b8795]">
                        <strong className="text-[#172235]">
                          {stage.count}
                        </strong>{" "}
                        · {money(stage.amount)}
                      </span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#eef1f5]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#ff6848] to-[#ffa183]"
                        style={{
                          width: `${Math.max(3, ((stage.amount || 0) / topStageAmount) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyBlock
                text="No open leads yet"
                href="/deals"
                cta="Go to leads"
              />
            )}
          </Panel>
        </div>
        <div className="lg:col-span-2">
          <Panel title="Needs attention" icon={<AlertTriangle className="h-4 w-4" />}>
            <div className="space-y-1.5">
              {attention.map((item) => (
                <Link
                  className={`flex items-center justify-between rounded-lg border px-3 py-2 text-sm transition hover:border-[#c3ccd6] ${item.value ? "border-[#e4e9ee] bg-white" : "border-transparent bg-[#fafbfc] text-[#9aa7b4]"}`}
                  href={item.href}
                  key={item.label}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${!item.value ? "bg-[#d6dde4]" : item.tone === "danger" ? "bg-[#e04b2a]" : item.tone === "warn" ? "bg-[#f0a202]" : "bg-[#2b6cb0]"}`}
                    />
                    {item.label}
                  </span>
                  <strong className="text-[#172235]">{item.value}</strong>
                </Link>
              ))}
            </div>
            {allClear ? (
              <div className="mt-3 flex items-start gap-2 rounded-lg bg-[#edf9f2] p-3 text-xs text-[#17844b]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <strong className="block">You’re all caught up</strong>
                  Nothing is overdue or due today.
                </span>
              </div>
            ) : null}
          </Panel>
        </div>
      </section>

      <section className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel
          title="Work queue"
          icon={<ClipboardList className="h-4 w-4" />}
          action="All tasks"
          href="/tasks"
        >
          {overdue.length || todayTasks.length || meetings.length ? (
            <div className="space-y-1.5">
              {overdue.slice(0, 4).map((task) => (
                <WorkRow
                  key={task.id}
                  href="/tasks"
                  title={task.title || "Task"}
                  meta={task.company?.name}
                  badge={`Overdue · ${shortDate(task.dueAt)}`}
                  tone="danger"
                />
              ))}
              {todayTasks.slice(0, 3).map((task) => (
                <WorkRow
                  key={task.id}
                  href="/tasks"
                  title={task.title || "Task"}
                  meta={task.company?.name}
                  badge="Due today"
                  tone="warn"
                />
              ))}
              {meetings.slice(0, 3).map((meeting) => (
                <WorkRow
                  key={meeting.id}
                  href="/meetings"
                  title={meeting.name || "Meeting"}
                  meta={
                    meeting.company?.name ||
                    (meeting.contact
                      ? `${meeting.contact.firstName ?? ""} ${meeting.contact.lastName ?? ""}`.trim()
                      : meeting.location) ||
                    undefined
                  }
                  badge={`${shortDate(meeting.activityAt)} · ${relative(meeting.activityAt)}`}
                  tone="info"
                />
              ))}
            </div>
          ) : (
            <EmptyBlock
              text="Nothing pending — no overdue tasks or upcoming meetings"
              href="/tasks"
              cta="Create a task"
            />
          )}
        </Panel>
        <Panel
          title="Closing this month"
          icon={<Target className="h-4 w-4" />}
          action="All leads"
          href="/deals"
        >
          {closing.length ? (
            <div className="divide-y divide-[#f1f4f7]">
              {closing.slice(0, 6).map((deal) => (
                <Link
                  className="flex items-center justify-between gap-3 py-2.5 text-sm transition hover:bg-[#fafbfc]"
                  href="/deals"
                  key={deal.id}
                >
                  <span className="min-w-0">
                    <strong className="block truncate text-[#172235]">
                      {deal.name || "Untitled lead"}
                    </strong>
                    <small className="text-[#8290a0]">
                      {deal.company?.name || "No account"} · {deal.stage}
                    </small>
                  </span>
                  <span className="shrink-0 text-right">
                    <strong className="block text-[#172235]">
                      {money(deal.amount ?? 0)}
                    </strong>
                    <small className="text-[#8290a0]">
                      {shortDate(deal.closeDate || deal.expectedCloseDate)}
                    </small>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyBlock
              text="No leads are scheduled to close this month"
              href="/deals"
              cta="Open the board"
            />
          )}
        </Panel>
      </section>

      <section className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel
          title="Recent accounts"
          icon={<Building2 className="h-4 w-4" />}
          action="All accounts"
          href="/companies"
        >
          {data.recentCompanies?.length ? (
            <div className="divide-y divide-[#f1f4f7]">
              {data.recentCompanies.slice(0, 6).map((company) => (
                <Link
                  className="flex items-center justify-between gap-3 py-2.5 text-sm transition hover:bg-[#fafbfc]"
                  href={`/companies/${company.id}`}
                  key={company.id}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#e9f0f7] text-xs font-bold text-[#2b6cb0]">
                      {company.name?.[0]?.toUpperCase() || "C"}
                    </span>
                    <span className="min-w-0">
                      <strong className="block truncate text-[#172235]">
                        {company.name || "Unnamed account"}
                      </strong>
                      <small className="text-[#8290a0]">
                        {[
                          company.customerType,
                          company.regions?.[0],
                          company.owner?.name,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "No details"}
                      </small>
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <strong className="block text-[#172235]">
                      {money(company.openDealValue ?? 0)}
                    </strong>
                    <small className="text-[#8290a0]">
                      {company.openDealCount ?? 0} open
                    </small>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyBlock
              text="No accounts yet"
              href="/companies"
              cta="Add an account"
            />
          )}
        </Panel>
        <Panel title="Recent activity" icon={<Clock className="h-4 w-4" />}>
          {data.recentActivity?.length ? (
            <div className="space-y-2.5">
              {data.recentActivity.slice(0, 7).map((item) => (
                <Link
                  className="flex gap-2.5 rounded-lg px-1 py-1 text-sm transition hover:bg-[#fafbfc]"
                  href={
                    item.companyId ? `/companies/${item.companyId}` : "/companies"
                  }
                  key={item.id}
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff6848]" />
                  <span className="min-w-0">
                    <span className="block truncate text-[#172235]">
                      <strong>{item.user?.name || "Someone"}</strong>{" "}
                      {item.action || "updated"}{" "}
                      {(item.type || "record").toLowerCase()}{" "}
                      <strong>{item.subject || ""}</strong>
                    </span>
                    <small className="text-[#8290a0]">
                      {[item.companyName, relative(item.occurredAt)]
                        .filter(Boolean)
                        .join(" · ")}
                    </small>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyBlock
              text="No activity recorded yet"
              href="/companies"
              cta="Open accounts"
            />
          )}
        </Panel>
      </section>

      <section className="mt-4">
        <Panel
          title="Pipeline breakdown"
          icon={<TrendingUp className="h-4 w-4" />}
        >
          <div className="grid gap-5 sm:grid-cols-3">
            {(
              [
                ["By region", data.insights?.byRegion],
                ["By customer type", data.insights?.byCustomerType],
                ["By product category", data.insights?.byProductCategory],
              ] as Array<[string, StageRow[] | undefined]>
            ).map(([title, items]) => (
              <div key={title}>
                <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wide text-[#ff6848]">
                  {title}
                </h3>
                {items?.length ? (
                  items.slice(0, 5).map((item) => (
                    <div
                      className="flex items-center justify-between border-b border-[#f1f4f7] py-1.5 text-sm last:border-0"
                      key={item.name}
                    >
                      <span className="truncate text-[#26364a]">
                        {item.name || "Unknown"}
                      </span>
                      <span className="shrink-0 pl-2 text-[#7b8795]">
                        <strong className="text-[#172235]">{item.count}</strong>{" "}
                        · {money(item.amount)}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="py-2 text-sm text-[#9aa7b4]">No data</p>
                )}
              </div>
            ))}
          </div>
        </Panel>
      </section>
    </>
  );
}

function WorkRow({
  href,
  title,
  meta,
  badge,
  tone,
}: {
  href: string;
  title: string;
  meta?: string | null;
  badge: string;
  tone: "danger" | "warn" | "info";
}) {
  return (
    <Link
      className="flex items-center justify-between gap-3 rounded-lg border border-[#e4e9ee] px-3 py-2 text-sm transition hover:border-[#c3ccd6] hover:bg-[#fafbfc]"
      href={href}
    >
      <span className="min-w-0">
        <strong className="block truncate text-[#172235]">{title}</strong>
        {meta ? <small className="text-[#8290a0]">{meta}</small> : null}
      </span>
      <span
        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${tone === "danger" ? "bg-[#fdeceb] text-[#b23c17]" : tone === "warn" ? "bg-[#fff6e5] text-[#9a6700]" : "bg-[#eaf1fb] text-[#2b6cb0]"}`}
      >
        {badge}
      </span>
    </Link>
  );
}

function Panel({
  title,
  icon,
  action,
  href,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  action?: string;
  href?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="h-full rounded-xl border border-[#e4e9ee] bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-bold text-[#26364a]">
          <span className="text-[#5c7187]">{icon}</span>
          {title}
        </h2>
        {action && href ? (
          <Link
            className="rounded-lg border border-[#e4e9ee] px-2.5 py-1 text-xs font-medium text-[#607286] transition hover:border-[#c3ccd6] hover:text-[#26364a]"
            href={href}
          >
            {action}
          </Link>
        ) : null}
      </div>
      {children}
    </div>
  );
}

function EmptyBlock({
  text,
  href,
  cta,
}: {
  text: string;
  href: string;
  cta: string;
}) {
  return (
    <div className="py-8 text-center">
      <p className="text-sm text-[#718096]">{text}</p>
      <Link
        className="mt-3 inline-block rounded-lg bg-[#005b5d] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#00494b]"
        href={href}
      >
        {cta}
      </Link>
    </div>
  );
}
