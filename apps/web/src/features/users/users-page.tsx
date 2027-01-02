"use client";

import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/features/auth/auth-provider";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
const DESIGNATIONS = ["Admin", "NSM", "RSM", "ASM", "SM", "Staff"];
// Mirrors validateManager in the API's users.service.ts. Staff is the bottom
// of the ladder and may report to any level above it.
const MANAGER_LEVELS: Record<string, string[]> = {
  Admin: [],
  NSM: ["Admin"],
  RSM: ["NSM"],
  ASM: ["RSM"],
  SM: ["ASM", "RSM"],
  Staff: ["SM", "ASM", "RSM", "NSM", "Admin"],
};
function normalizeDesignation(value?: string | null) {
  const key = String(value ?? "Staff")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
  if (["sales manager", "sales manger", "sm"].includes(key)) return "SM";
  if (["area sales manager", "asm"].includes(key)) return "ASM";
  if (key === "rsm") return "RSM";
  if (key === "nsm") return "NSM";
  if (key === "dealer") return "Staff";
  if (key === "admin") return "Admin";
  return "Staff";
}
function eligibleManagers(
  users: User[],
  designation: string,
  currentId?: string,
) {
  const allowed = MANAGER_LEVELS[normalizeDesignation(designation)] ?? [];
  return users.filter(
    (candidate) =>
      candidate.id !== currentId &&
      candidate.isActive &&
      allowed.includes(normalizeDesignation(candidate.designation)),
  );
}
type User = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  designation?: string | null;
  isActive: boolean;
  managerId?: string | null;
  manager?: { id: string; name: string; designation?: string | null } | null;
  roles: Array<{ role: { name: string } }>;
};

export function UsersPage() {
  const { user, loading } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [designationFilter, setDesignationFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [managerFilter, setManagerFilter] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [error, setError] = useState("");
  const filtersApplied = Boolean(
    search || designationFilter || statusFilter !== "all" || managerFilter,
  );
  const isAdmin = user?.roles?.some((role) => role.toLowerCase() === "admin");
  const load = async () => {
    try {
      setError("");
      const response = await fetch(`${API_URL}/users/admin`);
      if (!response.ok) {
        setError(
          response.status === 403
            ? "Admin access is required to manage users."
            : `Unable to load users (${response.status}).`,
        );
        return;
      }
      setUsers(await response.json());
    } catch {
      setError(
        `Unable to connect to the CRM API at ${API_URL}. Start the API service or update NEXT_PUBLIC_API_URL.`,
      );
    }
  };
  useEffect(() => {
    if (isAdmin) void load();
  }, [isAdmin]);
  const visible = useMemo(
    () =>
      users.filter(
        (item) =>
          `${item.name} ${item.email} ${item.designation ?? ""}`
            .toLowerCase()
            .includes(search.toLowerCase()) &&
          (!designationFilter ||
            (item.designation || "Staff") === designationFilter) &&
          (statusFilter === "all" ||
            (statusFilter === "active" ? item.isActive : !item.isActive)) &&
          (!managerFilter || item.managerId === managerFilter),
      ),
    [users, search, designationFilter, statusFilter, managerFilter],
  );
  if (loading)
    return (
      <AppShell>
        <div className="p-8">Loading...</div>
      </AppShell>
    );
  if (!isAdmin)
    return (
      <AppShell>
        <div className="m-8 rounded-xl bg-white p-8 text-red-700 shadow-sm">
          Admin access required.
        </div>
      </AppShell>
    );
  return (
    <AppShell>
      <main className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#213343]">
              User management
            </h1>
            <p className="mt-1 text-sm text-[#718096]">
              Manage users, designations, status, and reporting hierarchy.
            </p>
          </div>
          <button
            className="rounded-lg bg-[#006b70] px-5 py-3 font-semibold text-white"
            type="button"
            onClick={() => {
              setMessage("");
              setTemporaryPassword("");
              setShowForm(true);
            }}
          >
            Create user
          </button>
        </div>
        {error ? (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <span>{error}</span>
            <button
              className="font-semibold underline"
              type="button"
              onClick={() => void load()}
            >
              Retry
            </button>
          </div>
        ) : null}
        {message ? (
          <div className="mt-4 rounded-lg bg-[#eef6f6] p-3 text-sm text-[#006b70]">
            {message}
          </div>
        ) : null}
        {temporaryPassword ? (
          <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm">
            New password:{" "}
            <strong className="select-all font-mono">
              {temporaryPassword}
            </strong>
            <p className="mt-1 text-xs">
              Copy this now. It will not be shown again.
            </p>
          </div>
        ) : null}
        <div className="mt-5 rounded-xl border border-[#dbe4ed] bg-white shadow-sm">
          <div className="flex flex-wrap items-center gap-3 border-b border-[#e7edf3] p-4">
            <div className="relative min-w-[220px] flex-1">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#516f90]">
                ⌕
              </span>
              <input
                className="h-10 w-full rounded-lg border border-[#cbd6e2] px-9 text-sm outline-none focus:border-[#006b70] focus:ring-2 focus:ring-[#006b70]/20"
                placeholder="Search by name or email"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <select
              className="h-10 rounded-lg border border-[#cbd6e2] px-3 text-sm outline-none focus:border-[#006b70] focus:ring-2 focus:ring-[#006b70]/20"
              value={designationFilter}
              onChange={(event) => setDesignationFilter(event.target.value)}
            >
              <option value="">All designations</option>
              {DESIGNATIONS.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
            <select
              className="h-10 rounded-lg border border-[#cbd6e2] px-3 text-sm outline-none focus:border-[#006b70] focus:ring-2 focus:ring-[#006b70]/20"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <select
              className="h-10 rounded-lg border border-[#cbd6e2] px-3 text-sm outline-none focus:border-[#006b70] focus:ring-2 focus:ring-[#006b70]/20"
              value={managerFilter}
              onChange={(event) => setManagerFilter(event.target.value)}
            >
              <option value="">All managers</option>
              {users.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
            {filtersApplied ? (
              <button
                className="h-10 rounded-lg border border-[#cbd6e2] px-3 text-sm font-semibold text-[#006b70]"
                type="button"
                onClick={() => {
                  setSearch("");
                  setDesignationFilter("");
                  setStatusFilter("all");
                  setManagerFilter("");
                }}
              >
                Clear filters
              </button>
            ) : null}
            <span className="ml-auto whitespace-nowrap text-sm text-[#516f90]">
              {visible.length} matching users
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-[#f7f9fb] text-[#516f90]">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Designation</th>
                  <th className="px-4 py-3">Reports to</th>
                  <th className="px-4 py-3">Access roles</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((item) => (
                  <UserRow
                    key={item.id}
                    item={item}
                    users={users}
                    onSaved={load}
                    onChanged={(id, patch) =>
                      setUsers((current) =>
                        current.map((entry) =>
                          entry.id === id ? { ...entry, ...patch } : entry,
                        ),
                      )
                    }
                    onPassword={(password) => {
                      setTemporaryPassword(password);
                      setMessage("Password reset successfully.");
                    }}
                  />
                ))}
              </tbody>
            </table>
            {!visible.length ? (
              <p className="p-10 text-center text-sm text-[#718096]">
                No users found.
              </p>
            ) : null}
          </div>
        </div>
        {showForm ? (
          <CreateUserForm
            users={users}
            onClose={() => setShowForm(false)}
            onCreated={(password) => {
              setShowForm(false);
              setTemporaryPassword(password);
              setMessage("User created successfully.");
              void load();
            }}
          />
        ) : null}
      </main>
    </AppShell>
  );
}

function UserRow({
  item,
  users,
  onSaved,
  onChanged,
  onPassword,
}: {
  item: User;
  users: User[];
  onSaved: () => Promise<void>;
  onChanged: (id: string, patch: Partial<User>) => void;
  onPassword: (password: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetError, setResetError] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const update = async (body: Record<string, unknown>) => {
    setSaving(true);
    const statusChange = Object.prototype.hasOwnProperty.call(body, "isActive");
    if (statusChange) onChanged(item.id, body as Partial<User>);
    const response = await fetch(`${API_URL}/users/admin/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setSaving(false);
    if (response.ok) {
      setEditing(false);
      if (!statusChange) await onSaved();
    } else if (statusChange) {
      onChanged(item.id, { isActive: !body.isActive });
    }
  };
  const reset = async () => {
    setResetError("");
    try {
      const response = await fetch(
        `${API_URL}/users/admin/${item.id}/reset-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password: newPassword }),
        },
      );
      if (response.ok) {
        onPassword(newPassword);
        setNewPassword("");
        setConfirmPassword("");
        setConfirmReset(false);
      } else {
        const body = await response.json().catch(() => ({}));
        setResetError(
          response.status === 503
            ? "CRM API is unavailable. Please start the API service and try again."
            : body.message || "Password reset failed. Please try again.",
        );
      }
    } catch {
      setResetError(
        "CRM API is unavailable. Please start the API service and try again.",
      );
    }
  };
  return (
    <tr className="border-t border-[#e7edf3]">
      <td className="relative px-4 py-3">
        <div className="font-semibold">{item.name}</div>
        <div className="text-xs text-[#718096]">{item.email}</div>
      </td>
      <td className="px-4 py-3">{item.designation || "Staff"}</td>
      <td className="px-4 py-3">
        {item.manager?.name || "No manager assigned"}
      </td>
      <td className="px-4 py-3">
        {[
          ...new Set(
            item.roles.map((role) =>
              role.role.name.trim().toLowerCase() === "admin"
                ? "Admin"
                : role.role.name.trim(),
            ),
          ),
        ].join(", ")}
      </td>
      <td className="px-4 py-3">
        <button
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.isActive ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"}`}
          type="button"
          disabled={saving}
          onClick={() => void update({ isActive: !item.isActive })}
        >
          {item.isActive ? "● Active" : "● Inactive"}
        </button>
      </td>
      <td className="relative px-4 py-3">
        <button
          className="mr-3 text-[#006b70]"
          type="button"
          onClick={() => setEditing(!editing)}
        >
          Edit
        </button>
        <button
          className="rounded px-2 text-lg leading-none text-[#516f90] hover:bg-slate-100"
          type="button"
          aria-label={`More actions for ${item.name}`}
          onClick={() => setMenuOpen((open) => !open)}
          disabled={saving}
        >
          ⋯
        </button>
        {menuOpen ? (
          <div className="absolute z-20 mt-2 w-44 rounded-lg border border-[#dbe4ed] bg-white p-1 text-left shadow-lg">
            <button
              className="w-full rounded px-3 py-2 text-left text-sm hover:bg-slate-50"
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setConfirmReset(true);
              }}
            >
              Reset password
            </button>
          </div>
        ) : null}
        {confirmReset ? (
          <div className="fixed inset-0 z-[110] grid place-items-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
              <h3 className="text-lg font-bold text-[#213343]">
                Set a new password
              </h3>
              <p className="mt-2 text-sm text-[#516f90]">
                Set a password for <strong>{item.name}</strong>. Share it with
                the user securely.
              </p>
              <label className="mt-4 block text-sm font-semibold text-[#213343]">
                New password
                <input
                  autoFocus
                  type="password"
                  minLength={8}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className="mt-1 h-11 w-full rounded-lg border border-[#cbd6e2] px-3 font-normal outline-none focus:border-[#006b70] focus:ring-2 focus:ring-[#006b70]/20"
                  placeholder="At least 8 characters"
                />
              </label>
              <label className="mt-3 block text-sm font-semibold text-[#213343]">
                Confirm password
                <input
                  type="password"
                  minLength={8}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="mt-1 h-11 w-full rounded-lg border border-[#cbd6e2] px-3 font-normal outline-none focus:border-[#006b70] focus:ring-2 focus:ring-[#006b70]/20"
                  placeholder="Enter it again"
                />
              </label>
              {newPassword &&
              confirmPassword &&
              newPassword !== confirmPassword ? (
                <p className="mt-2 text-xs text-red-600">
                  Passwords do not match.
                </p>
              ) : null}
              <div className="mt-5 flex justify-end gap-2">
                <button
                  className="rounded border px-4 py-2"
                  type="button"
                  onClick={() => setConfirmReset(false)}
                >
                  Cancel
                </button>
                <button
                  className="rounded bg-[#006b70] px-4 py-2 text-white disabled:cursor-not-allowed disabled:opacity-50"
                  type="button"
                  disabled={
                    newPassword.length < 8 || newPassword !== confirmPassword
                  }
                  onClick={() => {
                    if (
                      newPassword.length < 8 ||
                      newPassword !== confirmPassword
                    )
                      return;
                    void reset();
                  }}
                >
                  Save password
                </button>
              </div>
            </div>
          </div>
        ) : null}
        {resetError ? (
          <div className="mt-1 max-w-xs text-xs text-red-600">{resetError}</div>
        ) : null}
        {editing ? (
          <EditUser
            item={item}
            users={users}
            onSave={update}
            onClose={() => setEditing(false)}
          />
        ) : null}
      </td>
    </tr>
  );
}

function EditUser({
  item,
  users,
  onSave,
  onClose,
}: {
  item: User;
  users: User[];
  onSave: (body: Record<string, unknown>) => Promise<void>;
  onClose: () => void;
}) {
  const [designation, setDesignation] = useState(
    normalizeDesignation(item.designation),
  );
  const initialManagers = eligibleManagers(
    users,
    item.designation || "Staff",
    item.id,
  );
  const [managerId, setManagerId] = useState(
    initialManagers.some((manager) => manager.id === item.managerId)
      ? item.managerId || ""
      : "",
  );
  const [isActive, setIsActive] = useState(item.isActive);
  const managers = eligibleManagers(users, designation, item.id);
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-black/40 p-4">
      <form
        className="w-full max-w-lg rounded-xl bg-white p-6 shadow-2xl"
        onSubmit={(event) => {
          event.preventDefault();
          void onSave({ designation, managerId: managerId || null, isActive });
        }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Edit user</h2>
            <p className="mt-1 text-sm text-[#718096]">
              {item.name} · {item.email}
            </p>
          </div>
          <button
            className="text-xl text-[#718096]"
            type="button"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>
        <div className="mt-5 grid gap-3">
          <label className="grid gap-1 text-sm font-semibold">
            Designation
            <select
              className="rounded border p-3 font-normal"
              value={designation}
              onChange={(event) => {
                const next = event.target.value;
                setDesignation(next);
                if (
                  !eligibleManagers(users, next, item.id).some(
                    (manager) => manager.id === managerId,
                  )
                )
                  setManagerId("");
              }}
            >
              {DESIGNATIONS.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center justify-between rounded-lg border border-[#e7edf3] p-3 text-sm font-semibold">
            <span>
              Account access{" "}
              <span className="block text-xs font-normal text-[#718096]">
                Allow this user to sign in.
              </span>
            </span>
            <input
              className="h-4 w-4 accent-[#006b70]"
              type="checkbox"
              checked={isActive}
              onChange={(event) => setIsActive(event.target.checked)}
            />
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            Reports to
            <select
              className="rounded border p-3 font-normal"
              value={managerId}
              onChange={(event) => setManagerId(event.target.value)}
            >
              <option value="">
                {managers.length ? "No manager" : "No valid manager available"}
              </option>
              {managers.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} · {user.designation || "Staff"}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button
            className="rounded border px-4 py-2"
            type="button"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="rounded bg-[#006b70] px-4 py-2 text-white"
            type="submit"
          >
            Save changes
          </button>
        </div>
      </form>
    </div>
  );
}

function CreateUserForm({
  users,
  onClose,
  onCreated,
}: {
  users: User[];
  onClose: () => void;
  onCreated: (password: string) => void;
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    designation: "Staff",
    managerId: "",
  });
  const [saving, setSaving] = useState(false);
  const update = (key: string, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    const response = await fetch(`${API_URL}/users/admin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, managerId: form.managerId || undefined }),
    });
    setSaving(false);
    if (response.ok) onCreated((await response.json()).temporaryPassword);
  };
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-black/40 p-4">
      <form
        className="w-full max-w-lg rounded-xl bg-white p-6 shadow-2xl"
        onSubmit={submit}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Create user</h2>
          <button
            className="rounded-lg p-1 text-2xl leading-none text-[#718096] hover:bg-slate-100 hover:text-[#213343]"
            type="button"
            aria-label="Close create user form"
            onClick={onClose}
          >
            ×
          </button>
        </div>
        <div className="mt-4 grid gap-3">
          <input
            className="rounded border p-3"
            placeholder="Full name"
            required
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
          />
          <input
            className="rounded border p-3"
            type="email"
            placeholder="Email"
            required
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
          />
          <select
            className="rounded border p-3"
            value={form.designation}
            onChange={(event) => {
              const designation = event.target.value;
              setForm((current) => ({
                ...current,
                designation,
                managerId: eligibleManagers(users, designation).some(
                  (manager) => manager.id === current.managerId,
                )
                  ? current.managerId
                  : "",
              }));
            }}
          >
            {DESIGNATIONS.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
          <select
            className="rounded border p-3"
            value={form.managerId}
            onChange={(event) => update("managerId", event.target.value)}
          >
            <option value="">
              {eligibleManagers(users, form.designation).length
                ? "No manager"
                : "No valid manager available"}
            </option>
            {eligibleManagers(users, form.designation).map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} · {user.designation || "Staff"}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button
            className="rounded border px-4 py-2"
            type="button"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="rounded bg-[#006b70] px-4 py-2 text-white"
            disabled={saving}
            type="submit"
          >
            {saving ? "Creating..." : "Create user"}
          </button>
        </div>
      </form>
    </div>
  );
}
