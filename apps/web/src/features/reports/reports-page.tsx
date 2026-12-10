"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */

import { AppShell } from "@/components/layout/app-shell";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Fragment, useEffect, useState } from "react";
import { Download, RefreshCw } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
type ReportRow = { id?: string; section?: string; name?: string; leadName?: string; title?: string; subject?: string; firstName?: string; lastName?: string; owner?: { name?: string } | null; assignee?: { name?: string } | null; user?: { name?: string } | null; status?: string; stage?: string; leadStage?: string; lifecycleStage?: string; createdAt?: string };
type Report = { generatedAt: string; summary: Record<string, number>; data: Record<string, ReportRow[]> };
const tabs = ["Overview", "Leads", "Accounts", "Contacts", "Tasks", "Meetings", "Activities"] as const;

export function ReportsPage() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Overview");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [search, setSearch] = useState("");
  const [ownerId, setOwnerId] = useState("all");
  const [users, setUsers] = useState<Array<{ id: string; name: string; designation?: string | null }>>([]);
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true); setError("");
    try {
      const params = new URLSearchParams(); if (from) params.set("from", from); if (to) params.set("to", to); if (search) params.set("search", search); if (ownerId !== "all") params.set("ownerId", ownerId);
      const response = await fetch(`${API_URL}/reports/summary?${params}`);
      if (!response.ok) throw new Error("Unable to load reports");
      setReport(await response.json());
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Unable to load reports"); }
    finally { setLoading(false); }
  };
  useEffect(() => { void fetch(`${API_URL}/users/assignable`).then((response) => response.json()).then((payload) => setUsers(Array.isArray(payload) ? payload : [])).catch(() => setUsers([])); }, []);
  useEffect(() => { void load(); }, [ownerId]);

  const exportReport = async (format: "csv" | "xlsx" | "pdf") => {
    const params = new URLSearchParams({ format, section: key }); if (from) params.set("from", from); if (to) params.set("to", to); if (search) params.set("search", search); if (ownerId !== "all") params.set("ownerId", ownerId);
    const response = await fetch(`${API_URL}/reports/export?${params}`);
    if (!response.ok) return;
    const blob = await response.blob(); const link = document.createElement("a"); link.href = URL.createObjectURL(blob); const reportName = tab.toLowerCase() === "accounts" ? "accounts" : tab.toLowerCase(); link.download = `omsons-${reportName}-report.${format === "xlsx" ? "xls" : format === "pdf" ? "html" : "csv"}`; link.click(); URL.revokeObjectURL(link.href);
  };

  const key = tab === "Accounts" ? "companies" : tab === "Leads" ? "deals" : tab.toLowerCase();
  const rows: ReportRow[] = tab === "Overview" ? Object.entries(report?.data ?? {}).flatMap(([section, items]) => items.map((item) => ({ ...item, section }))) : report?.data[key] ?? [];
  return <AppShell><main className="mx-auto max-w-[1450px] px-4 py-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-[#ff5c35]">Analytics workspace</p><h1 className="text-2xl font-bold text-[#172235]">Reports</h1><p className="text-sm text-[#718096]">Analyze CRM records for yourself and your reporting team.</p></div><div className="flex gap-2"><button className="rounded-md border px-3 py-2 text-sm" onClick={() => void load()} type="button"><RefreshCw className="mr-1 inline h-4 w-4" />Refresh</button>{(["csv", "xlsx", "pdf"] as const).map((format) => <button className="rounded-md bg-[#006b70] px-3 py-2 text-sm font-semibold text-white" key={format} onClick={() => void exportReport(format)} type="button"><Download className="mr-1 inline h-4 w-4" />{format.toUpperCase()}</button>)}</div></div><div className="mt-5 rounded-xl border border-[#dbe4ed] bg-white p-3"><div className="flex flex-wrap gap-2">{tabs.map((item) => <button className={`rounded-md px-3 py-2 text-sm ${tab === item ? "bg-[#e7f5f4] font-semibold text-[#006b70]" : "text-[#516f90] hover:bg-[#f5f8fa]"}`} key={item} onClick={() => setTab(item)} type="button">{item}</button>)}</div><div className="mt-3 grid gap-2 md:grid-cols-4"><input className="rounded-md border px-3 py-2 text-sm" placeholder="Search records" value={search} onChange={(event) => setSearch(event.target.value)} /><Select value={ownerId} onValueChange={(value) => setOwnerId(value)}><SelectTrigger><SelectValue placeholder="All users in my hierarchy" /></SelectTrigger><SelectContent><SelectItem value="all">All users in my hierarchy</SelectItem>{users.map((item) => <SelectItem key={item.id} value={item.id}>{item.name}{item.designation ? ` (${item.designation})` : ""}</SelectItem>)}</SelectContent></Select><input className="rounded-md border px-3 py-2 text-sm" type="date" value={from} onChange={(event) => setFrom(event.target.value)} /><input className="rounded-md border px-3 py-2 text-sm" type="date" value={to} onChange={(event) => setTo(event.target.value)} /><button className="rounded-md border border-[#ff5c35] px-3 py-2 text-sm text-[#d94b25] md:col-span-4 md:justify-self-start" onClick={() => void load()} type="button">Apply filters</button></div></div>{error ? <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div> : loading ? <div className="mt-4 p-8 text-center text-sm text-[#718096]">Loading reports…</div> : <><div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-7">{Object.entries(report?.summary ?? {}).map(([label, value]) => <div className="rounded-lg border border-[#dbe4ed] bg-white p-3" key={label}><p className="text-xs capitalize text-[#718096]">{label === "companies" ? "Accounts" : label}</p><p className="mt-1 text-xl font-bold text-[#213343]">{value}</p></div>)}</div><div className="mt-4 space-y-4">{tab === "Overview" ? Object.entries(report?.data ?? {}).map(([section, items]) => <section className="overflow-x-auto rounded-xl border border-[#dbe4ed] bg-white" key={section}><div className="border-b border-[#dbe4ed] bg-[#f5f8fa] px-4 py-3"><h2 className="font-semibold capitalize text-[#213343]">{section === "companies" ? "Accounts" : section}</h2><p className="text-xs text-[#718096]">{items.length} record{items.length === 1 ? "" : "s"}</p></div><table className="w-full min-w-[850px] text-left text-sm"><thead className="text-xs uppercase text-[#718096]"><tr><th className="px-3 py-3">Name / title</th><th className="px-3 py-3">Owner</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Created</th></tr></thead><tbody>{items.map((row: any, index) => <tr className="border-t border-[#edf1f4]" key={row.id ?? index}><td className="px-3 py-3 font-medium">{row.name ?? row.title ?? row.subject ?? `${row.firstName ?? ""} ${row.lastName ?? ""}`}</td><td className="px-3 py-3">{row.owner?.name ?? row.assignee?.name ?? row.user?.name ?? "—"}</td><td className="px-3 py-3">{row.status ?? row.stage ?? row.lifecycleStage ?? "—"}</td><td className="px-3 py-3">{row.createdAt ? new Date(row.createdAt).toLocaleDateString() : "—"}</td></tr>)}</tbody></table>{!items.length ? <div className="p-8 text-center text-sm text-[#718096]">No records found.</div> : null}</section>) : <div className="overflow-x-auto rounded-xl border border-[#dbe4ed] bg-white"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-[#f5f8fa] text-xs uppercase text-[#718096]"><tr><th className="px-3 py-3">Section</th><th className="px-3 py-3">Name / title</th><th className="px-3 py-3">Owner</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Created</th></tr></thead><tbody>{rows.map((row: any, index) => <Fragment key={row.id ?? index}><tr className="border-t border-[#edf1f4]"><td className="px-3 py-3 capitalize">{row.section === "companies" ? "Accounts" : row.section ?? key}</td><td className="px-3 py-3 font-medium">{row.name ?? row.title ?? row.subject ?? `${row.firstName ?? ""} ${row.lastName ?? ""}`}</td><td className="px-3 py-3">{row.owner?.name ?? row.assignee?.name ?? row.user?.name ?? "—"}</td><td className="px-3 py-3">{row.status ?? row.stage ?? row.lifecycleStage ?? "—"}</td><td className="px-3 py-3">{row.createdAt ? new Date(row.createdAt).toLocaleDateString() : "—"}</td></tr></Fragment>)}</tbody></table>{!rows.length ? <div className="p-10 text-center text-sm text-[#718096]">No records found for this report scope.</div> : null}</div>}</div></>}</main></AppShell>;
}
