"use client";
import { createHeaders, createIdempotencyKey } from "@/lib/idempotency";
import { X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
export type SharedTask = {
  id: string;
  title: string;
  companyId?: string | null;
  contactId?: string | null;
  dueAt?: string | null;
  reminderAt?: string | null;
  taskType?: string | null;
  priority?: string | null;
  queue?: string | null;
  notes?: string | null;
  status?: "TODO" | "IN_PROGRESS" | "WAITING" | "COMPLETED";
  doneAt?: string | null;
  company?: { id: string; name: string } | null;
  assignee?: { id: string; name: string } | null;
  assigneeId?: string | null;
  createdAt?: string | null;
  createdById?: string | null;
  createdBy?: { id: string; name: string; designation?: string | null } | null;
  /** Set by the API when this task was scheduled as a follow-up. */
  origin?: "NOTE" | "CALL" | "EMAIL" | null;
};
export type TaskFormOption = {
  id: string;
  name: string;
  ownerId?: string | null;
  designation?: string | null;
};
type ReminderMode = "" | "0" | "30" | "60" | "1440" | "10080" | "custom";
const localValue = (value?: string | null) => {
  if (!value) return "";
  const d = new Date(value);
  const p = (n: number) => String(n).padStart(2, "0");
  return Number.isNaN(d.getTime())
    ? ""
    : `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};
const apiValue = (value: string) =>
  value ? new Date(value).toISOString() : null;
const formatDate = (d: Date | null) =>
  d && !Number.isNaN(d.getTime())
    ? d.toLocaleString([], {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "Set a due date first";
export function TaskFormModal({
  task,
  company,
  contactId = "",
  companies = [],
  users,
  currentUserId,
  mode,
  onClose,
  onSaved,
}: {
  task?: SharedTask | null;
  company?: TaskFormOption;
  contactId?: string;
  companies?: TaskFormOption[];
  users: TaskFormOption[];
  currentUserId?: string;
  mode: "company" | "global";
  onClose: () => void;
  onSaved: (savedTask?: SharedTask) => Promise<void>;
}) {
  const [title, setTitle] = useState(task?.title || "");
  const [dueAt, setDueAt] = useState(
    localValue(task?.dueAt) || localValue(new Date(Date.now() + 60 * 60 * 1000).toISOString()),
  );
  const [modeValue, setModeValue] = useState<ReminderMode>(
    task?.reminderAt ? "custom" : "",
  );
  const [customReminder, setCustomReminder] = useState(
    localValue(task?.reminderAt),
  );
  const [assigneeId, setAssigneeId] = useState(
    task?.assigneeId ||
      task?.assignee?.id ||
      company?.ownerId ||
      currentUserId ||
      "",
  );
  const [companyId, setCompanyId] = useState(
    company?.id || task?.companyId || "",
  );
  const [taskType, setTaskType] = useState(task?.taskType || "TODO");
  const [priority, setPriority] = useState(task?.priority || "");
  const [queue, setQueue] = useState(task?.queue || "");
  const [status, setStatus] = useState(task?.status || "TODO");
  const [notes, setNotes] = useState(task?.notes || "");
  const editorRef = useRef<HTMLDivElement>(null);
  const selectionRef = useRef<Range | null>(null);
  const [activeFormat, setActiveFormat] = useState({
    bold: false,
    italic: false,
    underline: false,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const dueDate = useMemo(() => (dueAt ? new Date(dueAt) : null), [dueAt]);
  // An existing task carries its creator from the API. A task being created now
  // will be owned by the signed-in user, so the ribbon can show that up front.
  // Tasks saved before creators were tracked have neither, and say so.
  const creator = useMemo(() => {
    if (task) {
      if (task.createdBy) return task.createdBy;
      const known = users.find((item) => item.id === task.createdById);
      return known ?? null;
    }
    return users.find((item) => item.id === currentUserId) ?? null;
  }, [currentUserId, task, users]);
  const createdLabel = task?.createdAt
    ? new Date(task.createdAt).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "";
  const reminderDate = useMemo(
    () =>
      modeValue === "custom"
        ? new Date(customReminder)
        : modeValue && dueDate
          ? new Date(dueDate.getTime() - Number(modeValue) * 60000)
          : null,
    [customReminder, dueDate, modeValue],
  );
  const preview = (minutes: number) =>
    formatDate(dueDate ? new Date(dueDate.getTime() - minutes * 60000) : null);
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch(
        `${API_URL}/tasks${task ? `/${task.id}` : ""}`,
        {
          method: task ? "PATCH" : "POST",
          headers: createHeaders(createIdempotencyKey()),
          body: JSON.stringify({
            title,
            dueAt: apiValue(dueAt),
            reminderAt:
              reminderDate && !Number.isNaN(reminderDate.getTime())
                ? reminderDate.toISOString()
                : null,
            companyId: mode === "company" ? company?.id : companyId,
            contactId: contactId || task?.contactId || null,
            assigneeId: assigneeId || currentUserId || null,
            taskType,
            priority: priority || null,
            queue: queue || null,
            status,
            notes,
          }),
        },
      );
      const payload = await response.json().catch(() => null);
      if (!response.ok)
        throw new Error(payload?.message || "Unable to save task");
      await onSaved(payload?.id ? payload : undefined);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Unable to save task",
      );
    } finally {
      setSaving(false);
    }
  };
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  const minDateTime = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const minDate = minDateTime.slice(0, 10);
  const customDate = customReminder.slice(0, 10);
  const customTime = customReminder.slice(11, 16) || "08:00";
  const dueDateValue = dueDate
    ? `${dueDate.getFullYear()}-${pad(dueDate.getMonth() + 1)}-${pad(dueDate.getDate())}`
    : undefined;
  const dueTimeValue = dueDate
    ? `${pad(dueDate.getHours())}:${pad(dueDate.getMinutes())}`
    : undefined;
  useEffect(() => {
    if (editorRef.current) editorRef.current.innerHTML = notes || "";
  }, [task?.id]);
  const rememberSelection = () => {
    const selection = window.getSelection();
    if (
      selection?.rangeCount &&
      editorRef.current?.contains(selection.anchorNode)
    ) {
      selectionRef.current = selection.getRangeAt(0).cloneRange();
    }
  };
  const refreshFormat = () => {
    setActiveFormat({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
    });
    rememberSelection();
  };
  const format = (command: string, value?: string) => {
    editorRef.current?.focus();
    const selection = window.getSelection();
    if (selectionRef.current && selection) {
      selection.removeAllRanges();
      selection.addRange(selectionRef.current);
    }
    try {
      document.execCommand(command, false, value);
    } catch {
      // Unsupported browser commands are ignored.
    }
    if (editorRef.current) setNotes(editorRef.current.innerHTML);
    refreshFormat();
  };
  return (
    <div className="fixed inset-0 z-[100] flex h-dvh items-center justify-center bg-black/30 p-3">
      <form
        onSubmit={save}
        className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 border-b px-5 py-2.5">
          <div className="flex min-w-0 items-baseline gap-2">
            <h2 className="text-lg font-bold">Task</h2>
            {creator ? (
              <span
                className="truncate text-xs font-normal text-[#99a9b8]"
                title={
                  task && createdLabel
                    ? `Created by ${creator.name} on ${createdLabel}`
                    : `Created by ${creator.name}`
                }
              >
                {task ? "created by" : "creating as"} {creator.name}
                {createdLabel ? ` · ${createdLabel}` : ""}
              </span>
            ) : null}
          </div>
          <button type="button" onClick={onClose}>
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          <input
            className="w-full border-0 p-0 text-base font-semibold outline-none"
            placeholder="Enter a task title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="text-sm text-[#666]">
              Due date
              <input
                className="mt-1.5 w-full rounded border px-2 py-1.5"
                type="datetime-local"
                min={minDateTime}
                value={dueAt}
                onChange={(e) => setDueAt(e.target.value)}
              />
            </label>
            <label className="text-sm text-[#666]">
              Reminder
              <select
                className="mt-1.5 w-full rounded border px-3 py-1.5 font-semibold"
                value={modeValue}
                onChange={(e) => setModeValue(e.target.value as ReminderMode)}
              >
                <option value="">No reminder</option>
                <option value="0">
                  At task due time — {formatDate(dueDate)}
                </option>
                <option value="30">30 minutes before — {preview(30)}</option>
                <option value="60">1 hour before — {preview(60)}</option>
                <option value="1440">1 day before — {preview(1440)}</option>
                <option value="10080">1 week before — {preview(10080)}</option>
                <option value="custom">Custom date</option>
              </select>
              {modeValue === "custom" ? (
                <span className="mt-1.5 grid grid-cols-2 gap-2">
                  <input
                    className="rounded border px-2 py-1.5"
                    type="date"
                    min={minDate}
                    max={dueDateValue}
                    value={customDate}
                    onChange={(e) =>
                      setCustomReminder(`${e.target.value}T${customTime}`)
                    }
                  />
                  <input
                    className="rounded border px-2 py-1.5"
                    type="time"
                    max={customDate === dueDateValue ? dueTimeValue : undefined}
                    value={customTime}
                    onChange={(e) =>
                      setCustomReminder(
                        `${customDate || minDate}T${e.target.value}`,
                      )
                    }
                  />
                </span>
              ) : null}
            </label>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-y py-3 sm:grid-cols-4 lg:grid-cols-5">
            {[
              ["Task type", taskType, setTaskType, ["TODO", "CALL", "EMAIL"]],
              [
                "Priority",
                priority,
                setPriority,
                ["", "LOW", "MEDIUM", "HIGH", "URGENT"],
              ],
              ["Queue", queue, setQueue, ["", "Sales", "Support"]],
              [
                "Assigned to",
                assigneeId,
                setAssigneeId,
                users.map((u) => u.id),
              ],
            ].map(([label, value, setter, options]) => (
              <label className="text-sm text-[#666]" key={String(label)}>
                {String(label)}
                <select
                  className="mt-1.5 w-full border-0 p-0 font-semibold"
                  value={String(value)}
                  onChange={(e) =>
                    (setter as (v: string) => void)(e.target.value)
                  }
                >
                  {(options as string[]).map((option) => (
                    <option key={option} value={option}>
                      {label === "Assigned to"
                        ? `${users.find((u) => u.id === option)?.name || ""}${users.find((u) => u.id === option)?.designation ? ` — ${users.find((u) => u.id === option)?.designation}` : ""}`
                        : option || "None"}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            {mode === "global" ? (
              <label className="text-sm text-[#666]">
                Account
                <select
                  className="mt-1.5 w-full border-0 p-0 font-semibold"
                  required
                  value={companyId}
                  onChange={(e) => setCompanyId(e.target.value)}
                >
                  <option value="">Select company</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
          </div>
          <div className="mt-4">
            <div className="flex flex-wrap items-center gap-1 border-b pb-2">
              {[
                ["bold", "Bold", "bold", "B"],
                ["italic", "Italic", "italic", "I"],
                ["underline", "Underline", "underline", "U"],
              ].map(([key, label, command, text]) => (
                <button
                  key={key}
                  type="button"
                  aria-label={label}
                  aria-pressed={activeFormat[key as keyof typeof activeFormat]}
                  className={`rounded border px-2 py-1 text-sm font-semibold ${activeFormat[key as keyof typeof activeFormat] ? "border-[#006b70] bg-[#d8eeee] text-[#005c5f]" : "border-transparent text-[#213343] hover:border-[#cbd6e2] hover:bg-[#f7f9fb]"}`}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => format(command)}
                >
                  {key === "bold" ? <strong>{text}</strong> : key === "italic" ? <em>{text}</em> : <u>{text}</u>}
                </button>
              ))}
              <button type="button" aria-label="Remove formatting" className="rounded px-2 py-1 text-sm font-semibold text-[#213343] hover:bg-[#f7f9fb]" onMouseDown={(event) => event.preventDefault()} onClick={() => format("removeFormat")}>Tt</button>
              <button type="button" aria-label="Bulleted list" className="rounded px-2 py-1 text-sm font-semibold text-[#213343] hover:bg-[#f7f9fb]" onMouseDown={(event) => event.preventDefault()} onClick={() => format("insertUnorderedList")}>List</button>
              <button type="button" aria-label="Numbered list" className="rounded px-2 py-1 text-sm font-semibold text-[#213343] hover:bg-[#f7f9fb]" onMouseDown={(event) => event.preventDefault()} onClick={() => format("insertOrderedList")}>1. List</button>
              <button type="button" aria-label="Insert link" className="rounded px-2 py-1 text-sm font-semibold text-[#213343] hover:bg-[#f7f9fb]" onMouseDown={(event) => event.preventDefault()} onClick={() => format("createLink", window.prompt("Link URL") || "")}>Link</button>
            </div>
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              role="textbox"
              aria-label="Task notes"
              data-placeholder="Add notes..."
              className="mt-2 h-24 overflow-y-auto text-sm outline-none empty:before:text-[#aaa] empty:before:content-[attr(data-placeholder)]"
              onInput={(event) => setNotes(event.currentTarget.innerHTML)}
              onFocus={rememberSelection}
              onMouseUp={refreshFormat}
              onKeyUp={refreshFormat}
            />
          </div>
          <p className="mt-3 border-t pt-3 text-sm font-semibold text-[#213343]">
            Associated with {mode === "company" ? company?.name || "1 record" : companyId ? companies.find((item) => item.id === companyId)?.name || "1 record" : "1 record"}
          </p>
          {error ? (
            <p className="mt-3 rounded bg-red-50 p-2 text-sm text-red-700">
              {error}
            </p>
          ) : null}
        </div>
        <div className="flex justify-end gap-2 border-t px-5 py-3">
          <button
            type="button"
            className="rounded-full border px-5 py-2"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            disabled={saving}
            className="rounded-full bg-[#005b5d] px-5 py-2 font-bold text-white"
            type="submit"
          >
            {saving ? "Saving..." : task ? "Save" : "Create task"}
          </button>
        </div>
      </form>
    </div>
  );
}
