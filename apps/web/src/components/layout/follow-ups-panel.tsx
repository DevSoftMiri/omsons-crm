"use client";

import {
  CheckSquare,
  ChevronDown,
  Mail,
  Phone,
  RefreshCw,
  Settings2,
  SquareCheck,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createHeaders, createIdempotencyKey } from "@/lib/idempotency";

export type PanelTask = {
  id: string;
  title: string;
  dueAt?: string | null;
  status?: string | null;
  doneAt?: string | null;
  taskType?: string | null;
  priority?: string | null;
  /** Derived by the API from the task's notes: where the follow-up came from. */
  origin?: "NOTE" | "CALL" | "EMAIL" | null;
  companyId?: string | null;
  company?: { id: string; name: string } | null;
  assignee?: { id: string; name: string } | null;
};

type Preferences = {
  type: "all" | "CALL" | "EMAIL" | "TODO";
  owner: "mine" | "all";
  followUpsOnly: boolean;
  showCompleted: boolean;
  grouped: boolean;
};

const DEFAULT_PREFERENCES: Preferences = {
  type: "all",
  owner: "mine",
  followUpsOnly: false,
  showCompleted: false,
  grouped: true,
};

const PREFERENCES_KEY = "omsons.followUps.preferences";

const readPreferences = (): Preferences => {
  if (typeof window === "undefined") return DEFAULT_PREFERENCES;
  try {
    const stored = window.localStorage.getItem(PREFERENCES_KEY);
    return stored
      ? { ...DEFAULT_PREFERENCES, ...(JSON.parse(stored) as Partial<Preferences>) }
      : DEFAULT_PREFERENCES;
  } catch {
    return DEFAULT_PREFERENCES;
  }
};

const normalisedType = (task: PanelTask) =>
  String(task.taskType ?? "TODO").toUpperCase() === "CALL"
    ? "CALL"
    : String(task.taskType ?? "TODO").toUpperCase() === "EMAIL"
      ? "EMAIL"
      : "TODO";

const typeLabels: Record<string, string> = {
  CALL: "Call",
  EMAIL: "Email",
  TODO: "To-do",
};

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/** Overdue first, then nearest due date; undated work sits at the end. */
const GROUP_ORDER = [
  "Overdue",
  "Today",
  "Tomorrow",
  "This week",
  "Later",
  "No due date",
] as const;

type GroupName = (typeof GROUP_ORDER)[number];

const groupFor = (task: PanelTask): GroupName => {
  if (!task.dueAt) return "No due date";
  const due = new Date(task.dueAt);
  if (Number.isNaN(due.getTime())) return "No due date";
  const now = new Date();
  const today = startOfDay(now);
  const dueDay = startOfDay(due);
  if (due.getTime() < now.getTime() && dueDay <= today) return "Overdue";
  if (dueDay === today) return "Today";
  if (dueDay === today + 86400000) return "Tomorrow";
  if (dueDay <= today + 7 * 86400000) return "This week";
  return "Later";
};

const dueLabel = (value?: string | null) => {
  if (!value) return "No due date";
  const due = new Date(value);
  if (Number.isNaN(due.getTime())) return "No due date";
  const sameDay = startOfDay(due) === startOfDay(new Date());
  return due.toLocaleString([], {
    ...(sameDay ? {} : { day: "numeric", month: "short" }),
    hour: "numeric",
    minute: "2-digit",
  });
};

const isCompleted = (task: PanelTask) =>
  Boolean(task.doneAt) || String(task.status ?? "").toUpperCase() === "COMPLETED";

export function FollowUpsPanel({ apiUrl }: { apiUrl: string }) {
  const [open, setOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tasks, setTasks] = useState<PanelTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES);
  const panelRef = useRef<HTMLDivElement>(null);

  // Preferences are read after mount so the server and client render the same
  // markup; they are saved again on every change.
  useEffect(() => setPreferences(readPreferences()), []);
  const update = (patch: Partial<Preferences>) =>
    setPreferences((current) => {
      const next = { ...current, ...patch };
      try {
        window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(next));
      } catch {
        // A full or blocked storage quota must not break the panel.
      }
      return next;
    });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "300" });
      if (!preferences.showCompleted) params.set("open", "true");
      if (preferences.owner === "mine") params.set("assigneeId", "me");
      if (preferences.followUpsOnly) params.set("followUpsOnly", "true");
      const response = await fetch(`${apiUrl}/tasks?${params}`, {
        headers: createHeaders(createIdempotencyKey()),
        cache: "no-store",
      });
      if (!response.ok) throw new Error("Unable to load follow-ups");
      const payload = (await response.json()) as
        | PanelTask[]
        | { data?: PanelTask[] };
      setTasks(Array.isArray(payload) ? payload : (payload.data ?? []));
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load follow-ups");
    } finally {
      setLoading(false);
    }
  }, [apiUrl, preferences.owner, preferences.followUpsOnly, preferences.showCompleted]);

  // The badge has to be right before the panel is ever opened, so the first
  // load happens on mount and then quietly repeats.
  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 120000);
    return () => window.clearInterval(timer);
  }, [load]);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setOpen(false);
        setSettingsOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (settingsOpen) setSettingsOpen(false);
      else setOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open, settingsOpen]);

  const visible = useMemo(() => {
    const todayStart = startOfDay(new Date());
    return tasks
      .filter((task) => {
        if (preferences.type !== "all" && normalisedType(task) !== preferences.type)
          return false;
        if (preferences.followUpsOnly && !task.origin) return false;
        if (!isCompleted(task)) return true;
        // Completed work is only ever shown for the current day, so the panel
        // stays a list of what still needs doing.
        if (!preferences.showCompleted) return false;
        return task.doneAt ? startOfDay(new Date(task.doneAt)) === todayStart : false;
      })
      .sort((left, right) => {
        if (isCompleted(left) !== isCompleted(right)) return isCompleted(left) ? 1 : -1;
        const leftDue = left.dueAt ? new Date(left.dueAt).getTime() : Number.MAX_SAFE_INTEGER;
        const rightDue = right.dueAt ? new Date(right.dueAt).getTime() : Number.MAX_SAFE_INTEGER;
        return leftDue - rightDue;
      });
  }, [tasks, preferences.type, preferences.followUpsOnly, preferences.showCompleted]);

  const dueCount = useMemo(
    () =>
      tasks.filter((task) => {
        if (isCompleted(task) || !task.dueAt) return false;
        const due = new Date(task.dueAt);
        return !Number.isNaN(due.getTime()) && startOfDay(due) <= startOfDay(new Date());
      }).length,
    [tasks],
  );

  const groups = useMemo(() => {
    if (!preferences.grouped) return [["All follow-ups" as GroupName, visible]] as const;
    const buckets = new Map<GroupName, PanelTask[]>();
    for (const task of visible) {
      const name = isCompleted(task) ? ("Today" as GroupName) : groupFor(task);
      buckets.set(name, [...(buckets.get(name) ?? []), task]);
    }
    return GROUP_ORDER.filter((name) => buckets.get(name)?.length).map(
      (name) => [name, buckets.get(name) as PanelTask[]] as const,
    );
  }, [visible, preferences.grouped]);

  const complete = async (task: PanelTask) => {
    const previous = tasks;
    const done = isCompleted(task);
    setBusyId(task.id);
    setTasks((current) =>
      current.map((item) =>
        item.id === task.id
          ? {
              ...item,
              status: done ? "TODO" : "COMPLETED",
              doneAt: done ? null : new Date().toISOString(),
            }
          : item,
      ),
    );
    try {
      const response = await fetch(`${apiUrl}/tasks/${task.id}`, {
        method: "PATCH",
        headers: createHeaders(createIdempotencyKey()),
        body: JSON.stringify({ status: done ? "TODO" : "COMPLETED" }),
      });
      if (!response.ok) throw new Error("Unable to update this follow-up");
      setError("");
    } catch (caught) {
      setTasks(previous);
      setError(caught instanceof Error ? caught.message : "Unable to update this follow-up");
    } finally {
      setBusyId("");
    }
  };

  const TypeIcon = ({ task }: { task: PanelTask }) => {
    const type = normalisedType(task);
    const Icon = type === "CALL" ? Phone : type === "EMAIL" ? Mail : SquareCheck;
    const tone =
      type === "CALL"
        ? "bg-[#eef6f6] text-[#007a8a]"
        : type === "EMAIL"
          ? "bg-[#eaf3fb] text-[#1b6fb8]"
          : "bg-[#fff3e0] text-[#e65100]";
    return (
      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${tone}`}>
        <Icon className="h-3.5 w-3.5" />
      </span>
    );
  };

  const toggleRow = (
    label: string,
    checked: boolean,
    onChange: (value: boolean) => void,
  ) => (
    <label className="flex items-center justify-between gap-3 px-3 py-2 text-sm text-[#213343]">
      {label}
      <input
        type="checkbox"
        className="h-4 w-4 accent-[#007a8a]"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  );

  return (
    <div className="relative hidden sm:block" ref={panelRef}>
      <button
        className="relative rounded-md p-1.5 text-white/90 hover:bg-white/10"
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-label={`Follow-ups${dueCount ? `, ${dueCount} due or overdue` : ""}`}
      >
        <CheckSquare className="h-4 w-4" />
        {dueCount ? (
          <span className="absolute -right-0.5 -top-0.5 grid h-3.5 min-w-3.5 place-items-center rounded-full bg-[#ff5c35] px-0.5 text-[9px] font-bold text-white">
            {dueCount > 9 ? "9+" : dueCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 top-11 z-50 w-[24rem] overflow-hidden rounded-2xl border border-[#e2e7ec] bg-white text-[#213343] shadow-[0_20px_50px_-12px_rgba(33,51,67,0.35)]">
          <div className="flex items-center justify-between gap-2 border-b border-[#eef1f4] px-4 py-3">
            <div>
              <strong className="text-[15px] tracking-tight">Follow-ups</strong>
              <p className="text-xs text-[#6b7a89]">
                {dueCount
                  ? `${dueCount} due or overdue`
                  : visible.length
                    ? `${visible.length} scheduled`
                    : "Nothing scheduled"}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                className="rounded-md p-1.5 text-[#516f90] hover:bg-[#f2f5f8] disabled:opacity-50"
                type="button"
                onClick={() => void load()}
                disabled={loading}
                aria-label="Refresh follow-ups"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button
                className={`rounded-md p-1.5 hover:bg-[#f2f5f8] ${settingsOpen ? "bg-[#eef6f6] text-[#007a8a]" : "text-[#516f90]"}`}
                type="button"
                onClick={() => setSettingsOpen((current) => !current)}
                aria-expanded={settingsOpen}
                aria-label="Follow-up settings"
              >
                <Settings2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {settingsOpen ? (
            <div className="border-b border-[#eef1f4] bg-[#f9fbfc] py-2">
              <div className="px-3 pb-1 pt-1">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#8293a6]">
                  Type
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {(
                    [
                      ["all", "All"],
                      ["CALL", "Calls"],
                      ["EMAIL", "Emails"],
                      ["TODO", "To-dos"],
                    ] as const
                  ).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                        preferences.type === value
                          ? "border-[#007a8a] bg-[#007a8a] text-white"
                          : "border-[#cbd6e2] bg-white text-[#213343]"
                      }`}
                      onClick={() => update({ type: value })}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="px-3 pb-1 pt-2">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#8293a6]">
                  Owner
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {(
                    [
                      ["mine", "Assigned to me"],
                      ["all", "Everyone I can see"],
                    ] as const
                  ).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                        preferences.owner === value
                          ? "border-[#007a8a] bg-[#007a8a] text-white"
                          : "border-[#cbd6e2] bg-white text-[#213343]"
                      }`}
                      onClick={() => update({ owner: value })}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-1 border-t border-[#eef1f4] pt-1">
                {toggleRow("Follow-ups only", preferences.followUpsOnly, (value) =>
                  update({ followUpsOnly: value }),
                )}
                {toggleRow("Show completed today", preferences.showCompleted, (value) =>
                  update({ showCompleted: value }),
                )}
                {toggleRow("Group by due date", preferences.grouped, (value) =>
                  update({ grouped: value }),
                )}
              </div>
            </div>
          ) : null}

          {error ? (
            <p className="border-b border-[#f5c2c7] bg-[#fdeced] px-4 py-2 text-xs font-semibold text-[#b02a37]">
              {error}
            </p>
          ) : null}

          <div className="max-h-[22rem] overflow-y-auto">
            {loading && !tasks.length ? (
              <p className="px-4 py-8 text-center text-sm text-[#6b7a89]">
                Loading follow-ups...
              </p>
            ) : groups.length ? (
              groups.map(([name, items]) => (
                <section key={name}>
                  <p className="sticky top-0 z-10 bg-[#f5f7f9] px-4 py-1.5 text-[11px] font-bold uppercase tracking-wide text-[#6b7a89]">
                    {name} ({items.length})
                  </p>
                  <ul>
                    {items.map((task) => {
                      const done = isCompleted(task);
                      const overdue =
                        !done &&
                        Boolean(task.dueAt) &&
                        new Date(task.dueAt as string).getTime() < Date.now();
                      return (
                        <li
                          key={task.id}
                          className="flex items-start gap-3 border-b border-[#f1f4f7] px-4 py-3 last:border-b-0 hover:bg-[#f9fbfc]"
                        >
                          <input
                            type="checkbox"
                            className="mt-1 h-4 w-4 shrink-0 accent-[#007a8a]"
                            checked={done}
                            disabled={busyId === task.id}
                            onChange={() => void complete(task)}
                            aria-label={`Mark ${task.title} ${done ? "not complete" : "complete"}`}
                          />
                          <TypeIcon task={task} />
                          <div className="min-w-0 flex-1">
                            <p
                              className={`truncate text-sm font-semibold ${done ? "text-[#8293a6] line-through" : "text-[#213343]"}`}
                              title={task.title}
                            >
                              {task.title}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#6b7a89]">
                              <span
                                className={`font-semibold ${overdue ? "text-[#b02a37]" : ""}`}
                              >
                                {dueLabel(task.dueAt)}
                              </span>
                              <span>·</span>
                              <span>{typeLabels[normalisedType(task)]}</span>
                              {task.company ? (
                                <>
                                  <span>·</span>
                                  <Link
                                    className="truncate font-semibold text-[#007a8a] hover:underline"
                                    href={`/companies/${task.company.id}`}
                                    onClick={() => setOpen(false)}
                                  >
                                    {task.company.name}
                                  </Link>
                                </>
                              ) : null}
                              {task.assignee ? (
                                <>
                                  <span>·</span>
                                  <span className="truncate">{task.assignee.name}</span>
                                </>
                              ) : null}
                            </div>
                            {task.origin ? (
                              <span className="mt-1.5 inline-block rounded-full bg-[#eef3f8] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#516f90]">
                                Follow-up from {task.origin.toLowerCase()}
                              </span>
                            ) : null}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))
            ) : (
              <div className="px-4 py-10 text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#eef6f6] text-[#007a8a]">
                  <CheckSquare className="h-5 w-5" />
                </span>
                <p className="mt-3 text-sm font-semibold text-[#213343]">
                  You are all caught up.
                </p>
                <p className="mt-1 text-xs text-[#6b7a89]">
                  Follow-ups you schedule from a note, call or email appear here.
                </p>
              </div>
            )}
          </div>

          <Link
            className="flex items-center justify-between border-t border-[#eef1f4] px-4 py-3 text-sm font-semibold text-[#007a8a] hover:bg-[#f9fbfc]"
            href="/tasks"
            onClick={() => setOpen(false)}
          >
            Go to all tasks
            <ChevronDown className="h-4 w-4 -rotate-90" />
          </Link>
        </div>
      ) : null}
    </div>
  );
}
