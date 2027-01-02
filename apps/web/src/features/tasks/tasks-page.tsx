"use client";
import { fetchAllCompanies } from "@/lib/companies";

import { AppShell } from "@/components/layout/app-shell";
import { CrmPageFrame } from "@/components/ui/crm-page-template";
import Select from "react-select";
import type { StylesConfig } from "react-select";
import {
  AlertTriangle,
  Building2,
  CalendarDays,
  CheckSquare,
  Edit3,
  Plus,
  RefreshCw,
  Search,
  Tag,
  Trash2,
  UserRound,
  Grid2X2,
  Columns2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/features/auth/auth-provider";
import {
  TaskFormModal,
  type SharedTask,
  type TaskFormOption,
} from "./task-form-modal";
import "./task-card-click";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
type Status = "TODO" | "IN_PROGRESS" | "WAITING" | "COMPLETED";
const columns: Array<{
  status: Status;
  label: string;
  color: string;
  tint: string;
}> = [
  { status: "TODO", label: "To Do", color: "#1683ff", tint: "#f1f7ff" },
  {
    status: "IN_PROGRESS",
    label: "In Progress",
    color: "#18a566",
    tint: "#f0faf5",
  },
  { status: "WAITING", label: "Waiting", color: "#f59e0b", tint: "#fff8ed" },
  {
    status: "COMPLETED",
    label: "Completed",
    color: "#008f6b",
    tint: "#f0faf6",
  },
];
const typeFilterOptions: FilterOption[] = [
  { value: "all", label: "All types" },
  { value: "FOLLOW_UP", label: "Follow-ups only" },
  { value: "CALL", label: "Calls" },
  { value: "EMAIL", label: "Emails" },
  { value: "TODO", label: "To-dos" },
];
const taskTypeLabels: Record<string, string> = { TODO: "To-do", TASK: "To-do", CALL: "Call", EMAIL: "Email" };
const taskTypeLabel = (value?: string | null) =>
  taskTypeLabels[String(value ?? "").toUpperCase()] ?? (value || "To-do");
const statusOf = (task: SharedTask): Status =>
  task.status || (task.doneAt ? "COMPLETED" : "TODO");
const unwrap = (value: unknown): unknown[] =>
  Array.isArray(value)
    ? value
    : Array.isArray((value as { data?: unknown })?.data)
      ? (value as { data: unknown[] }).data
      : [];
type FilterOption = { value: string; label: string };
const filterSelectStyles: StylesConfig<FilterOption, false> = {
  control: (base, state) => ({
    ...base,
    minHeight: 40,
    height: 40,
    borderColor: state.isFocused ? "#007c78" : "#bdc8d3",
    borderRadius: 8,
    backgroundColor: "white",
    boxShadow: state.isFocused ? "0 0 0 1px #007c78" : "none",
    "&:hover": { borderColor: "#007c78" },
  }),
  valueContainer: (base) => ({ ...base, padding: "0 10px" }),
  indicatorsContainer: (base) => ({ ...base, height: 38 }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isFocused ? "#edf7f6" : "white",
    color: state.isFocused ? "#007c78" : "#213343",
    cursor: "pointer",
  }),
  menu: (base) => ({ ...base, zIndex: 50 }),
  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
};

export function TasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<SharedTask[]>([]);
  const [companies, setCompanies] = useState<TaskFormOption[]>([]);
  const [users, setUsers] = useState<TaskFormOption[]>([]);
  const [view, setView] = useState<"board" | "table">("board");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [companyFilter, setCompanyFilter] = useState("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [modalTask, setModalTask] = useState<SharedTask | null | undefined>(
    undefined,
  );
  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const [taskResponse, companyRecords, userResponse] = await Promise.all([
        fetch(`${API_URL}/tasks`, { cache: "no-store" }),
        // Paged through in full: a single request returns at most 100 accounts,
        // which silently hid the rest from the task's account picker.
        fetchAllCompanies<TaskFormOption & { isArchived?: boolean }>().catch(
          () => [] as Array<TaskFormOption & { isArchived?: boolean }>,
        ),
        fetch(`${API_URL}/users/assignable`, { cache: "no-store" }),
      ]);
      if (!taskResponse.ok) throw new Error("Unable to load tasks");
      setTasks(unwrap(await taskResponse.json()) as SharedTask[]);
      setCompanies(companyRecords.filter((item) => !item.isArchived));
      setUsers(
        unwrap(await userResponse.json().catch(() => [])) as TaskFormOption[],
      );
      setError("");
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Unable to load tasks",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  const visible = useMemo(() => {
    const text = query.trim().toLowerCase();
    return tasks.filter((task) => {
      const haystack = [
        task.title,
        task.company?.name,
        task.assignee?.name,
        task.notes,
      ]
        .join(" ")
        .toLowerCase();
      return (
        (!text || haystack.includes(text)) &&
        (statusFilter === "all" || statusOf(task) === statusFilter) &&
        (companyFilter === "all" ||
          task.company?.id === companyFilter ||
          task.companyId === companyFilter) &&
        (assigneeFilter === "all" ||
          task.assignee?.id === assigneeFilter ||
          task.assigneeId === assigneeFilter) &&
        (priorityFilter === "all" || task.priority === priorityFilter) &&
        (typeFilter === "all" ||
          (typeFilter === "FOLLOW_UP"
            ? Boolean(task.origin)
            : String(task.taskType ?? "TODO").toUpperCase() === typeFilter))
      );
    });
  }, [
    tasks,
    query,
    statusFilter,
    companyFilter,
    assigneeFilter,
    priorityFilter,
    typeFilter,
  ]);
  const updateStatus = async (task: SharedTask, status: Status) => {
    const previous = tasks;
    setTasks((current) =>
      current.map((item) =>
        item.id === task.id
          ? {
              ...item,
              status,
              doneAt: status === "COMPLETED" ? new Date().toISOString() : null,
            }
          : item,
      ),
    );
    const response = await fetch(`${API_URL}/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) {
      setTasks(previous);
      setError("Unable to update task status");
    }
  };
  const remove = async (task: SharedTask) => {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    if ((await fetch(`${API_URL}/tasks/${task.id}`, { method: "DELETE" })).ok)
      await load();
  };
  return (
    <AppShell compact>
      <CrmPageFrame className="flex h-[calc(100dvh-52px)] max-h-[calc(100dvh-52px)] flex-col overflow-hidden p-2">
        <div className="flex flex-wrap items-end justify-between gap-2 px-1 py-1">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#1d2b39]">
              Tasks
            </h1>
            <p className="mt-0.5 text-xs text-[#53616f]">
              Manage tasks across all companies.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg border border-[#cbd5df] bg-white p-1">
              <button
                className={`grid h-9 w-9 place-items-center rounded-md ${view === "board" ? "bg-[#fff4ef] text-[#ff6848]" : "text-[#213343]"}`}
                type="button"
                aria-label="Board view"
                onClick={() => setView("board")}
              >
                <Grid2X2 className="h-5 w-5" />
              </button>
              <button
                className={`grid h-9 w-9 place-items-center rounded-md ${view === "table" ? "bg-[#fff4ef] text-[#ff6848]" : "text-[#213343]"}`}
                type="button"
                aria-label="Table view"
                onClick={() => setView("table")}
              >
                <Columns2 className="h-5 w-5" />
              </button>
            </div>
            <button
              className="inline-flex items-center gap-2 rounded-full bg-[#007c78] px-6 py-3 text-base font-bold text-white shadow-sm transition hover:bg-[#006b68]"
              type="button"
              onClick={() => setModalTask(null)}
            >
              <Plus className="h-4 w-4" />
              Create task
            </button>
          </div>
        </div>
        <div className="mt-2 flex min-w-0 flex-nowrap items-center gap-2 overflow-x-auto rounded-xl border border-[#d5dee7] bg-[#fbfcfd] p-1.5">
          <label className="flex h-10 min-w-[220px] flex-1 items-center gap-3 rounded-lg border border-[#bdc8d3] bg-white px-3 text-[#7187a3] shadow-sm">
            <Search className="h-4 w-4" />
            <input
              className="min-w-0 flex-1 outline-none"
              placeholder="Search tasks..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <Select<FilterOption, false>
            className="w-[145px] shrink-0"
            classNamePrefix="task-filter"
            isClearable={false}
            openMenuOnFocus={false}
            menuPortalTarget={typeof document === "undefined" ? undefined : document.body}
            menuPosition="fixed"
            styles={filterSelectStyles}
            placeholder="All status"
            options={[
              { value: "all", label: "All status" },
              ...columns.map((column) => ({ value: column.status, label: column.label })),
            ]}
            value={[
              { value: "all", label: "All status" },
              ...columns.map((column) => ({ value: column.status, label: column.label })),
            ].find((option) => option.value === statusFilter) ?? null}
            onChange={(selected) => setStatusFilter(selected?.value ?? "all")}
          />
          <Select<FilterOption, false>
            className="w-[145px] shrink-0"
            classNamePrefix="task-filter"
            isClearable={false}
            openMenuOnFocus={false}
            menuPortalTarget={typeof document === "undefined" ? undefined : document.body}
            menuPosition="fixed"
            styles={filterSelectStyles}
            placeholder="All priority"
            options={[
              { value: "all", label: "All priority" },
              ...["LOW", "MEDIUM", "HIGH", "URGENT"].map((value) => ({ value, label: value })),
            ]}
            value={[
              { value: "all", label: "All priority" },
              ...["LOW", "MEDIUM", "HIGH", "URGENT"].map((value) => ({ value, label: value })),
            ].find((option) => option.value === priorityFilter) ?? null}
            onChange={(selected) => setPriorityFilter(selected?.value ?? "all")}
          />
          <Select<FilterOption, false>
            className="w-[165px] shrink-0"
            classNamePrefix="task-filter"
            isClearable={false}
            openMenuOnFocus={false}
            menuPortalTarget={typeof document === "undefined" ? undefined : document.body}
            menuPosition="fixed"
            styles={filterSelectStyles}
            placeholder="All types"
            options={typeFilterOptions}
            value={typeFilterOptions.find((option) => option.value === typeFilter) ?? null}
            onChange={(selected) => setTypeFilter(selected?.value ?? "all")}
          />
          <Select<FilterOption, false>
            className="w-[190px] shrink-0"
            classNamePrefix="task-filter"
            isClearable={false}
            openMenuOnFocus={false}
            menuPortalTarget={typeof document === "undefined" ? undefined : document.body}
            menuPosition="fixed"
            styles={filterSelectStyles}
            placeholder="All companies"
            options={[
              { value: "all", label: "All companies" },
              ...companies.map((item) => ({ value: item.id, label: item.name })),
            ]}
            value={[
              { value: "all", label: "All companies" },
              ...companies.map((item) => ({ value: item.id, label: item.name })),
            ].find((option) => option.value === companyFilter) ?? null}
            onChange={(selected) => setCompanyFilter(selected?.value ?? "all")}
          />
          <Select<FilterOption, false>
            className="w-[190px] shrink-0"
            classNamePrefix="task-filter"
            isClearable={false}
            openMenuOnFocus={false}
            menuPortalTarget={typeof document === "undefined" ? undefined : document.body}
            menuPosition="fixed"
            styles={filterSelectStyles}
            placeholder="All assignees"
            options={[
              { value: "all", label: "All assignees" },
              ...users.map((item) => ({ value: item.id, label: item.name })),
            ]}
            value={[
              { value: "all", label: "All assignees" },
              ...users.map((item) => ({ value: item.id, label: item.name })),
            ].find((option) => option.value === assigneeFilter) ?? null}
            onChange={(selected) => setAssigneeFilter(selected?.value ?? "all")}
          />
          <button
            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-[#bdc8d3] bg-white shadow-sm"
            type="button"
            onClick={() => {
              setQuery("");
              setStatusFilter("all");
              setPriorityFilter("all");
              setCompanyFilter("all");
              setAssigneeFilter("all");
            }}
            aria-label="Reset filters"
            title="Reset filters"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
        {error ? (
          <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
        {loading ? (
          <p className="py-12 text-center">Loading tasks...</p>
        ) : view === "board" ? (
          <Board
            tasks={visible}
            onStatusChange={updateStatus}
            onEdit={setModalTask}
            onDelete={remove}
          />
        ) : (
          <Table
            tasks={visible}
            onStatusChange={updateStatus}
            onEdit={setModalTask}
            onDelete={remove}
          />
        )}
        {modalTask !== undefined ? (
          <TaskFormModal
            mode="global"
            task={modalTask}
            companies={companies}
            users={users}
            currentUserId={user?.id}
            onClose={() => setModalTask(undefined)}
            onSaved={async () => {
              setModalTask(undefined);
              await load();
            }}
          />
        ) : null}
      </CrmPageFrame>
    </AppShell>
  );
}

function Board({
  tasks,
  onStatusChange,
  onEdit,
  onDelete,
}: {
  tasks: SharedTask[];
  onStatusChange: (task: SharedTask, status: Status) => Promise<void>;
  onEdit: (task: SharedTask) => void;
  onDelete: (task: SharedTask) => Promise<void>;
}) {
  const [dragged, setDragged] = useState<string | null>(null);
  const [target, setTarget] = useState<Status | null>(null);
  return (
    <div className="mt-2 grid min-h-0 min-w-0 flex-1 gap-3 overflow-x-auto overflow-y-hidden pb-1 md:grid-cols-2 xl:grid-cols-4">
      {columns.map((column) => (
        <section
          key={column.status}
          className={`flex h-full min-h-0 min-w-[270px] flex-col overflow-hidden rounded-2xl border border-black/5 p-0 shadow-sm ${target === column.status ? "ring-2 ring-[#1683ff]" : ""}`}
          style={{ backgroundColor: column.tint }}
          onDragOver={(event) => {
            event.preventDefault();
            setTarget(column.status);
          }}
          onDrop={(event) => {
            event.preventDefault();
            const task = tasks.find(
              (item) => item.id === event.dataTransfer.getData("task-id"),
            );
            if (task && statusOf(task) !== column.status)
              void onStatusChange(task, column.status);
            setTarget(null);
            setDragged(null);
          }}
        >
          <header
            className="flex items-center justify-between border-b border-black/5 px-5 py-5 text-xl font-bold"
            style={{ color: column.color, backgroundColor: column.tint }}
          >
            {column.label}
            <span className="rounded-full bg-white/70 px-4 py-1 text-base text-[#3f4b58]">
              {tasks.filter((task) => statusOf(task) === column.status).length}
            </span>
          </header>
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
            {!tasks.some((task) => statusOf(task) === column.status) ? (
              <div className="grid min-h-[280px] place-items-center rounded-b-2xl text-center">
                <div>
                  <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-white/70 text-[#627284]">
                    <ClipboardEmptyIcon status={column.status} />
                  </div>
                  <p className="mt-4 text-base font-medium text-[#53616f]">
                    No tasks
                  </p>
                </div>
              </div>
            ) : null}
            {tasks
              .filter((task) => statusOf(task) === column.status)
              .map((task) => {
                const overdue =
                  task.dueAt &&
                  new Date(task.dueAt) < new Date() &&
                  statusOf(task) !== "COMPLETED";
                return (
                  <article
                    key={task.id}
                    draggable
                    className={`cursor-grab rounded-2xl border border-[#d7e0e8] bg-white p-3 shadow-md transition hover:-translate-y-0.5 hover:shadow-lg ${dragged === task.id ? "opacity-40" : ""}`}
                    onDragStart={(event) => {
                      event.dataTransfer.setData("task-id", task.id);
                      setDragged(task.id);
                    }}
                    onDragEnd={() => setDragged(null)}
                  >
                    <div className="flex items-start gap-2.5">
                      <button
                        className="mt-0.5 shrink-0 rounded-md text-[#526579] hover:text-[#006b70]"
                        type="button"
                        onClick={() =>
                          void onStatusChange(
                            task,
                            statusOf(task) === "COMPLETED"
                              ? "TODO"
                              : "COMPLETED",
                          )
                        }
                        aria-label={`Mark ${task.title} ${statusOf(task) === "COMPLETED" ? "incomplete" : "complete"}`}
                      >
                        <CheckSquare className="h-5 w-5" />
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h2
                            className={`text-base font-bold leading-5 text-[#213343] ${statusOf(task) === "COMPLETED" ? "line-through opacity-60" : ""}`}
                          >
                            {task.title}
                          </h2>
                          <span
                            className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide"
                            style={{
                              color: column.color,
                              backgroundColor: column.tint,
                            }}
                          >
                            {column.label}
                          </span>
                        </div>
                        <div className="mt-2 space-y-1 text-xs text-[#536b84]">
                          <p
                            className={`flex items-center gap-2 font-semibold ${overdue ? "text-[#d61f45]" : ""}`}
                          >
                            <CalendarDays className="h-4 w-4 shrink-0" />
                            {task.dueAt
                              ? new Date(task.dueAt).toLocaleString([], {
                                  dateStyle: "medium",
                                  timeStyle: "short",
                                })
                              : "No due date"}
                            {overdue ? (
                              <AlertTriangle
                                className="h-3.5 w-3.5"
                                aria-label="Overdue"
                              />
                            ) : null}
                          </p>
                          <p className="flex items-center gap-2">
                            <Building2 className="h-4 w-4 shrink-0" />
                            {task.company?.name || "No company"}
                          </p>
                          <p className="flex items-center gap-2">
                            <UserRound className="h-4 w-4 shrink-0" />
                            {task.assignee?.name || "Unassigned"}
                          </p>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#eef3f8] px-2 py-0.5 text-[11px] font-semibold text-[#526579]">
                            <Tag className="h-3 w-3" />
                            {taskTypeLabel(task.taskType)}
                          </span>
                          {task.origin ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#eef6f6] px-2 py-0.5 text-[11px] font-bold text-[#007a8a]">
                              Follow-up from {task.origin.toLowerCase()}
                            </span>
                          ) : null}
                          {task.priority ? (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${task.priority === "URGENT" || task.priority === "HIGH" ? "bg-[#fff0f0] text-[#c52b3d]" : "bg-[#fff7df] text-[#a56600]"}`}
                            >
                              Priority: {task.priority}
                            </span>
                          ) : null}
                        </div>
                        {task.notes ? (
                          <p className="mt-2 line-clamp-2 border-t border-[#edf1f5] pt-2 text-xs leading-4 text-[#718096]">
                            {task.notes.replace(/<[^>]+>/g, " ")}
                          </p>
                        ) : null}
                      </div>
                    </div>
                    <div className="mt-3 flex justify-end gap-1.5 border-t border-[#edf1f5] pt-2">
                      <button
                        className="inline-flex items-center gap-1 rounded-md border border-[#cbd6e2] px-2 py-1 text-xs font-semibold text-[#31516e] hover:bg-[#f5f8fb]"
                        type="button"
                        onClick={() => onEdit(task)}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        className="inline-flex items-center gap-1 rounded-md border border-[#f3c5ca] px-2 py-1 text-xs font-semibold text-[#c52b3d] hover:bg-[#fff3f3]"
                        type="button"
                        onClick={() => void onDelete(task)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </article>
                );
              })}
          </div>
        </section>
      ))}
    </div>
  );
}

function Table({
  tasks,
  onStatusChange,
  onEdit,
  onDelete,
}: {
  tasks: SharedTask[];
  onStatusChange: (task: SharedTask, status: Status) => Promise<void>;
  onEdit: (task: SharedTask) => void;
  onDelete: (task: SharedTask) => Promise<void>;
}) {
  return (
    <div className="mt-5 overflow-x-auto rounded-xl border">
      <table className="w-full min-w-[900px] text-left text-sm">
        <thead className="bg-[#f7f9fb]">
          <tr>
            {[
              "Task",
              "Type",
              "Account",
              "Assigned to",
              "Due date",
              "Status",
              "Actions",
            ].map((heading) => (
              <th className="px-4 py-3" key={heading}>
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr className="border-t" key={task.id}>
              <td className="px-4 py-3 font-semibold">{task.title}</td>
              <td className="px-4 py-3">
                <span className="rounded-full bg-[#eef3f8] px-2 py-0.5 text-xs font-semibold text-[#526579]">
                  {taskTypeLabel(task.taskType)}
                </span>
                {task.origin ? (
                  <span className="ml-1 rounded-full bg-[#eef6f6] px-2 py-0.5 text-xs font-bold text-[#007a8a]">
                    Follow-up
                  </span>
                ) : null}
              </td>
              <td className="px-4 py-3">{task.company?.name || "—"}</td>
              <td className="px-4 py-3">
                {task.assignee?.name || "Unassigned"}
              </td>
              <td className="px-4 py-3">
                {task.dueAt ? new Date(task.dueAt).toLocaleDateString() : "—"}
              </td>
              <td className="px-4 py-3">
                <select
                  className="rounded border px-2 py-1"
                  value={statusOf(task)}
                  onChange={(event) =>
                    void onStatusChange(task, event.target.value as Status)
                  }
                >
                  <option value="TODO">To Do</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="WAITING">Waiting</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </td>
              <td className="px-4 py-3">
                <button
                  className="mr-2"
                  type="button"
                  onClick={() => onEdit(task)}
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  className="text-red-600"
                  type="button"
                  onClick={() => void onDelete(task)}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ClipboardEmptyIcon({ status }: { status: Status }) {
  return (
    <CheckSquare
      className="h-8 w-8"
      style={{
        color:
          status === "TODO"
            ? "#1683ff"
            : status === "IN_PROGRESS"
              ? "#18a566"
              : status === "WAITING"
                ? "#f59e0b"
                : "#008f6b",
      }}
    />
  );
}
