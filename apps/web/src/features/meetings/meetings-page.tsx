'use client';
import { fetchAllCompanies } from '@/lib/companies';

import { AppShell } from '@/components/layout/app-shell';
import { createHeaders, createIdempotencyKey } from '@/lib/idempotency';
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  MoreVertical,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { localDateTimeToIso, toLocalDateTimeInput } from '@/lib/date-time';
import { useAuth } from '@/features/auth/auth-provider';
import Creatable from 'react-select/creatable';
import Select, { type StylesConfig } from 'react-select';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';
export type Meeting = {
  id: string;
  name: string;
  activityAt: string;
  ownerId?: string | null;
  type?: string | null;
  outcome?: string | null;
  location?: string | null;
  contactId?: string | null;
  dealId?: string | null;
  companyId?: string | null;
  owner?: { id: string; name: string } | null;
  contact?: {
    id: string;
    firstName: string;
    lastName?: string | null;
    email?: string | null;
  } | null;
  deal?: { id: string; name: string } | null;
  company?: {
    id: string;
    name: string;
    parentCompanyId?: string | null;
  } | null;
};
export type Option = {
  id: string;
  companyId?: string | null;
  name?: string;
  designation?: string | null;
  roles?: string[] | Array<{ role?: { name?: string | null } }>;
  firstName?: string;
  lastName?: string | null;
  email?: string | null;
  parentCompanyId?: string | null;
  ownerName?: string | null;
  owner?: { name: string } | null;
  regions?: string[];
  city?: string | null;
  state?: string | null;
  country?: string | null;
};
type FormState = {
  name: string;
  activityAt: string;
  ownerId: string;
  type: string;
  outcome: string;
  location: string;
  contactId: string;
  dealId: string;
  companyId: string;
};
const currentDateTimeLocal = () => {
  const date = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
const emptyForm: FormState = {
  name: '',
  activityAt: currentDateTimeLocal(),
  ownerId: '',
  type: '',
  outcome: '',
  location: '',
  contactId: '',
  dealId: '',
  companyId: '',
};
const types = ['Call', 'In-person meeting', 'Video meeting', 'Other'];
const outcomes = [
  'Scheduled',
  'Completed',
  'Rescheduled',
  'Cancelled',
  'No show',
];
const outcomeStyles: Record<string, string> = {
  Scheduled: 'border-blue-200 bg-blue-50 text-blue-700',
  Completed: 'border-green-200 bg-green-50 text-green-700',
  Rescheduled: 'border-amber-200 bg-amber-50 text-amber-700',
  Cancelled: 'border-red-200 bg-red-50 text-red-700',
  'No show': 'border-purple-200 bg-purple-50 text-purple-700',
};
const outcomeClass = (value?: string | null) =>
  outcomeStyles[value ?? ''] ?? 'border-slate-200 bg-slate-50 text-slate-700';
type UserSelectOption = { value: string; label: string };
const meetingSelectStyles: StylesConfig<UserSelectOption, false> = {
  control: (base, state) => ({
    ...base,
    minHeight: 40,
    borderColor: state.isFocused ? '#ff6848' : '#9fb3c8',
    boxShadow: state.isFocused ? '0 0 0 1px #ff6848' : 'none',
    borderRadius: 999,
    '&:hover': { borderColor: '#ff6848' },
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isFocused ? '#fff1eb' : 'white',
    color: state.isFocused ? '#e9572f' : '#213343',
  }),
};
const dateLabel = (value: string) =>
  new Date(value).toLocaleString([], {
    dateStyle: 'short',
    timeStyle: 'short',
  });
const optionName = (item: Option) =>
  item.name ?? [item.firstName, item.lastName].filter(Boolean).join(' ');
const companyOwnerName = (company: Option) =>
  company.ownerName || company.owner?.name || 'No owner';
const companyRegionName = (company: Option) =>
  company.regions?.length
    ? company.regions.join(', ')
    : [company.city, company.state, company.country]
        .filter(Boolean)
        .join(' · ') || 'No region';
const companySummary = (company: Option) =>
  `Owner: ${companyOwnerName(company)} · ${companyRegionName(company)}`;
const cleanCompanyText = (value: string) =>
  value
    .replaceAll('¯', ' · ')
    .replaceAll('¯‚‚', ' · ')
    .replaceAll('‚·', ' · ')
    .replaceAll('€‚·', ' · ');

export function MeetingsPage() {
  const { user } = useAuth();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [users, setUsers] = useState<Option[]>([]);
  const [contacts, setContacts] = useState<Option[]>([]);
  const [deals, setDeals] = useState<Option[]>([]);
  const [companies, setCompanies] = useState<Option[]>([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('activityAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [ownerId, setOwnerId] = useState('');
  const [type, setType] = useState('');
  const [outcome, setOutcome] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState<Meeting | 'new' | null>(null);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [companyIdFilter, setCompanyIdFilter] = useState('');
  const [exporting, setExporting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const pages = Math.max(1, Math.ceil(total / limit));

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const query = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        sortBy,
        sortOrder,
      });
      if (search) query.set('search', search);
      if (ownerId) query.set('ownerId', ownerId);
      if (companyIdFilter) query.set('companyId', companyIdFilter);
      if (type) query.set('type', type);
      if (outcome) query.set('outcome', outcome);
      if (from) query.set('from', from);
      if (to) query.set('to', `${to}T23:59:59`);
      const [
        meetingResponse,
        userResponse,
        contactResponse,
        dealResponse,
      ] = await Promise.all([
        fetch(`${API_URL}/meetings?${query}`),
        fetch(`${API_URL}/users/assignable`),
        fetch(`${API_URL}/contacts?limit=100`),
        fetch(`${API_URL}/deals?limit=100`),
      ]);
      // Accounts are paged through in full: the picker groups sub-units under
      // their head office, which only works when every account is loaded.
      const companyRecords = await fetchAllCompanies<Option>().catch(
        () => [] as Option[],
      );
      const read = async (response: Response) => {
        if (!response.ok) return [];
        const payload = (await response.json()) as { data?: Option[] };
        return Array.isArray(payload) ? payload : (payload.data ?? []);
      };
      setUsers(await read(userResponse));
      setContacts(await read(contactResponse));
      setDeals(await read(dealResponse));
      setCompanies(
        companyRecords.map((company) => ({
          ...company,
          owner:
            company.ownerName || company.owner?.name
              ? { name: companyOwnerName(company) }
              : null,
          regions: company.regions?.length
            ? company.regions
            : [company.city, company.state, company.country].filter(
                (value): value is string => Boolean(value),
              ),
        })),
      );
      if (!meetingResponse.ok) throw new Error('Unable to load meetings');
      const meetingPayload = (await meetingResponse.json()) as {
        data: Meeting[];
        total: number;
      };
      setMeetings(meetingPayload.data ?? []);
      setTotal(meetingPayload.total ?? 0);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : 'Unable to load meetings',
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    setCompanyIdFilter(
      new URLSearchParams(window.location.search).get('companyId') || '',
    );
  }, []);
  useEffect(() => {
    void load();
  }, [
    page,
    limit,
    sortBy,
    sortOrder,
    ownerId,
    companyIdFilter,
    type,
    outcome,
    from,
    to,
    search,
  ]);
  useEffect(() => {
    setPage(1);
  }, [search, ownerId, type, outcome, from, to]);

  const visibleSelected = useMemo(
    () => meetings.filter((meeting) => selected.has(meeting.id)),
    [meetings, selected],
  );
  const downloadMeetingsCsv = (records: Meeting[]) => {
    const rows = [
      [
        'Meeting name',
        'Account',
        'Activity date',
        'Assigned to',
        'Type',
        'Outcome',
        'Location',
        'Contact',
        'Lead',
      ],
      ...records.map((meeting) => [
        meeting.name,
        meeting.company?.name ?? '',
        meeting.activityAt,
        meeting.owner?.name ?? 'No owner',
        meeting.type ?? '',
        meeting.outcome ?? '',
        meeting.location ?? '',
        meeting.contact ? optionName(meeting.contact) : '',
        meeting.deal?.name ?? '',
      ]),
    ];
    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value).replaceAll('"', '""')}"`)
          .join(','),
      )
      .join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'meetings.csv';
    link.click();
    URL.revokeObjectURL(url);
  };
  const exportAllMeetings = async () => {
    setExporting(true);
    try {
      const firstResponse = await fetch(
        `${API_URL}/meetings?page=1&limit=100&sortBy=activityAt&sortOrder=desc`,
        { cache: 'no-store' },
      );
      if (!firstResponse.ok) throw new Error('Unable to export meetings');
      const firstPage = (await firstResponse.json()) as {
        data?: Meeting[];
        total?: number;
      };
      const records = firstPage.data ?? [];
      const totalPages = Math.ceil((firstPage.total ?? records.length) / 100);
      const remaining = await Promise.all(
        Array.from({ length: Math.max(0, totalPages - 1) }, (_, index) =>
          fetch(
            `${API_URL}/meetings?page=${index + 2}&limit=100&sortBy=activityAt&sortOrder=desc`,
            { cache: 'no-store' },
          ).then(async (response) =>
            response.ok
              ? (((await response.json()) as { data?: Meeting[] }).data ?? [])
              : [],
          ),
        ),
      );
      downloadMeetingsCsv([...records, ...remaining.flat()]);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : 'Unable to export meetings',
      );
    } finally {
      setExporting(false);
    }
  };
  const clone = async (meeting: Meeting) => {
    await fetch(`${API_URL}/meetings`, {
      method: 'POST',
      headers: createHeaders(createIdempotencyKey()),
      body: JSON.stringify({
        name: `${meeting.name} (Copy)`,
        activityAt: meeting.activityAt,
        ownerId: meeting.ownerId,
        type: meeting.type,
        outcome: meeting.outcome,
        location: meeting.location,
        contactId: meeting.contactId,
        dealId: meeting.dealId,
        companyId: meeting.companyId,
      }),
    });
    await load();
  };
  const remove = async (id: string) => {
    if (!window.confirm('Delete this meeting?')) return;
    await fetch(`${API_URL}/meetings/${id}`, { method: 'DELETE' });
    await load();
  };
  const updateOutcome = async (meeting: Meeting, value: string) => {
    const previousOutcome = meeting.outcome ?? null;
    const nextOutcome = value || null;
    setMeetings((current) =>
      current.map((item) =>
        item.id === meeting.id ? { ...item, outcome: nextOutcome } : item,
      ),
    );
    const response = await fetch(`${API_URL}/meetings/${meeting.id}`, {
      method: 'PATCH',
      headers: createHeaders(createIdempotencyKey()),
      body: JSON.stringify({ outcome: nextOutcome }),
    });
    if (!response.ok) {
      setMeetings((current) =>
        current.map((item) =>
          item.id === meeting.id ? { ...item, outcome: previousOutcome } : item,
        ),
      );
      setError('Unable to save the meeting outcome. Please try again.');
    }
  };
  const importFile = async (file: File) => {
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter(Boolean);
    const rows = lines
      .slice(1)
      .map((line) =>
        line.split(',').map((value) => value.trim().replace(/^"|"$/g, '')),
      )
      .filter((row) => row[0] && row[1])
      .map((row) => ({
        name: row[0],
        activityAt: row[1],
        type: row[3] || undefined,
        outcome: row[4] || undefined,
        location: row[5] || undefined,
      }));
    if (!rows.length) return;
    await fetch(`${API_URL}/meetings/import`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ records: rows }),
    });
    await load();
  };

  return (
    <AppShell>
      <main className="mx-auto max-w-[1500px] rounded-xl border border-[#dbe4ed] bg-white p-3 shadow-sm lg:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[#172b4d]">Meetings</h1>
            <ChevronDown className="h-4 w-4" />
          </div>
          <div className="flex items-center gap-2">
            <button
              className="grid h-9 w-9 place-items-center rounded-full border border-[#9fb3c8]"
              type="button"
              aria-label="More actions"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
            <button
              className="inline-flex items-center gap-2 rounded-full border border-[#006b70] px-5 py-2 font-bold text-[#006b70]"
              type="button"
              onClick={() => setModal('new')}
            >
              <Plus className="h-4 w-4" />
              Add meeting
            </button>
            <button
              className="rounded-full bg-[#006b70] px-5 py-2 font-bold text-white"
              type="button"
              onClick={() => fileRef.current?.click()}
            >
              Import
            </button>
            <button
              className="inline-flex items-center gap-2 rounded-full border border-[#006b70] px-5 py-2 font-bold text-[#006b70] disabled:opacity-50"
              type="button"
              onClick={() => void exportAllMeetings()}
              disabled={exporting}
            >
              <Download className="h-4 w-4" />
              {exporting ? 'Exporting...' : 'Export'}
            </button>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-3 border-b border-[#dbe4ed]">
          <button
            className="border-b-2 border-[#ff5c35] bg-[#fff1eb] px-4 py-3 font-bold text-[#ff5c35]"
            type="button"
          >
            <CalendarDays className="mr-2 inline h-4 w-4" />
            All meetings
          </button>
          <button
            className="px-2 py-3"
            type="button"
            onClick={() => setModal('new')}
            aria-label="Add meeting"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
        <div className="relative mt-3 flex flex-wrap items-center gap-2">
          <label className="flex h-10 min-w-[220px] flex-1 items-center gap-2 rounded-full border border-[#9fb3c8] px-4 text-[#7187a3]">
            <Search className="h-4 w-4" />
            <input
              className="min-w-0 flex-1 text-sm outline-none"
              placeholder="Search meetings..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <button
            className="rounded-full border border-[#9fb3c8] px-4 py-2 text-sm font-semibold"
            type="button"
            onClick={() => setFilterOpen((open) => !open)}
          >
            <Filter className="mr-2 inline h-4 w-4" />
            Filter
          </button>
          <div className="flex items-center gap-1 text-sm font-semibold">
            <span>Sort by</span>
            <Select
              className="w-[155px]"
              classNamePrefix="meeting-select"
              isSearchable={false}
              options={[
                { value: 'activityAt:desc', label: 'Activity date' },
                { value: 'name:asc', label: 'Meeting name' },
                { value: 'location:asc', label: 'Location' },
                { value: 'outcome:asc', label: 'Outcome' },
              ]}
              value={{
                value: `${sortBy}:${sortOrder}`,
                label:
                  {
                    activityAt: 'Activity date',
                    name: 'Meeting name',
                    location: 'Location',
                    outcome: 'Outcome',
                  }[sortBy] ?? 'Activity date',
              }}
              onChange={(selected) => {
                const [field, direction] = (
                  selected?.value ?? 'activityAt:desc'
                ).split(':');
                setSortBy(field);
                setSortOrder(direction);
              }}
              styles={{
                control: (base, state) => ({
                  ...base,
                  minHeight: 40,
                  borderRadius: 999,
                  borderColor: state.isFocused ? '#ff6848' : '#9fb3c8',
                  boxShadow: 'none',
                  '&:hover': { borderColor: '#ff6848' },
                }),
                option: (base, state) => ({
                  ...base,
                  backgroundColor: state.isFocused ? '#fff1eb' : 'white',
                  color: state.isFocused ? '#e9572f' : '#213343',
                }),
              }}
            />
          </div>
          <div className="flex items-center gap-1 text-sm font-semibold">
            <span>Assigned to</span>
            <Select
              className="w-[165px]"
              classNamePrefix="meeting-select"
              isSearchable
              isClearable
              options={users.map((item) => ({
                value: item.id,
                label: optionName(item),
              }))}
              placeholder="Anyone"
              value={
                users.find((item) => item.id === ownerId)
                  ? {
                      value: ownerId,
                      label: optionName(
                        users.find((item) => item.id === ownerId)!,
                      ),
                    }
                  : null
              }
              onChange={(selected) => setOwnerId(selected?.value ?? '')}
              styles={meetingSelectStyles}
            />
          </div>
          <button
            className="rounded-full border border-[#9fb3c8] px-4 py-2 text-sm font-semibold"
            type="button"
            onClick={() => setAdvancedOpen((open) => !open)}
          >
            <SlidersHorizontal className="mr-2 inline h-4 w-4" />
            Advanced filters
          </button>
          <button
            className="ml-auto grid h-10 w-10 place-items-center rounded-full border border-[#9fb3c8]"
            type="button"
            onClick={() => void load()}
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            className="grid h-10 w-10 place-items-center rounded-full border border-[#9fb3c8]"
            type="button"
            onClick={() => fileRef.current?.click()}
          >
            <Upload className="h-4 w-4" />
          </button>
          <input
            ref={fileRef}
            className="hidden"
            type="file"
            accept=".csv"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void importFile(file);
              event.currentTarget.value = '';
            }}
          />
        </div>
        {filterOpen || advancedOpen ? (
          <div className="mt-3 flex flex-wrap gap-3 rounded-xl border border-[#dbe4ed] bg-[#f7f9fb] p-4">
            <label className="text-sm font-semibold">
              Type
              <select
                className="ml-2 rounded-md border px-2 py-2 font-normal"
                value={type}
                onChange={(event) => setType(event.target.value)}
              >
                <option value="">Any</option>
                {types.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              Outcome
              <select
                className="ml-2 rounded-md border px-2 py-2 font-normal"
                value={outcome}
                onChange={(event) => setOutcome(event.target.value)}
              >
                <option value="">Any</option>
                {outcomes.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              From
              <input
                className="ml-2 rounded-md border px-2 py-2 font-normal"
                type="date"
                value={from}
                onChange={(event) => setFrom(event.target.value)}
              />
            </label>
            <label className="text-sm font-semibold">
              To
              <input
                className="ml-2 rounded-md border px-2 py-2 font-normal"
                type="date"
                value={to}
                onChange={(event) => setTo(event.target.value)}
              />
            </label>
          </div>
        ) : null}
        <div className="mt-3 overflow-visible rounded-xl border border-[#dbe4ed]">
          <table className="min-w-[1100px] w-full text-left">
            <thead>
              <tr className="border-b border-[#dbe4ed] text-xs">
                <th className="w-14 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={
                      meetings.length > 0 && selected.size === meetings.length
                    }
                    onChange={() =>
                      setSelected(
                        selected.size === meetings.length
                          ? new Set()
                          : new Set(meetings.map((meeting) => meeting.id)),
                      )
                    }
                  />
                </th>
                <th className="px-3 py-3">Meeting name</th>
                <th className="px-3 py-3">Account</th>
                <th className="px-3 py-3">Activity date</th>
                <th className="px-3 py-3">Activity assigned to</th>
                <th className="px-3 py-3">Call and meeting type</th>
                <th className="px-3 py-3">Meeting outcome</th>
                <th className="px-3 py-3">Meeting location</th>
                <th className="px-3 py-3">Contact</th>
                <th className="px-3 py-3">Lead</th>
                <th className="w-14 px-3 py-3">
                  <Plus className="h-4 w-4" />
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="p-8 text-center" colSpan={11}>
                    Loading meetings...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td className="p-8 text-center text-red-700" colSpan={10}>
                    {error}
                  </td>
                </tr>
              ) : !meetings.length ? (
                <tr>
                  <td className="p-8 text-center text-[#516f90]" colSpan={10}>
                    No meetings found. Create your first meeting to get started.
                  </td>
                </tr>
              ) : (
                meetings.map((meeting) => (
                  <tr
                    className="border-b border-[#dbe4ed] text-xs"
                    key={meeting.id}
                  >
                    <td className="px-4 py-4">
                      <input
                        type="checkbox"
                        checked={selected.has(meeting.id)}
                        onChange={() =>
                          setSelected((current) => {
                            const next = new Set(current);
                            if (next.has(meeting.id)) next.delete(meeting.id);
                            else next.add(meeting.id);
                            return next;
                          })
                        }
                      />
                    </td>
                    <td className="px-3 py-4 font-bold text-[#007a8a]">
                      <button
                        type="button"
                        className="mr-2"
                        onClick={() => setModal(meeting)}
                      >
                        <ChevronRight className="inline h-4 w-4" />
                      </button>
                      {meeting.name}
                    </td>
                    <td className="px-3 py-4">
                      {meeting.company ? (
                        <Link
                          className="text-[#007a8a]"
                          href={`/companies/${meeting.company.id}`}
                        >
                          {meeting.company.name}
                        </Link>
                      ) : (
                        '--'
                      )}
                    </td>
                    <td className="px-3 py-4">
                      {dateLabel(meeting.activityAt)}
                    </td>
                    <td className="px-3 py-4">
                      {meeting.owner?.name ?? 'No owner'}
                    </td>
                    <td className="px-3 py-4">{meeting.type ?? '--'}</td>
                    <td className="px-3 py-4">
                      <OutcomeDropdown
                        label={`Meeting outcome for ${meeting.name}`}
                        value={meeting.outcome}
                        onChange={(value) => void updateOutcome(meeting, value)}
                      />
                    </td>
                    <td className="px-3 py-4">{meeting.location ?? '--'}</td>
                    <td className="px-3 py-4">
                      {meeting.contact ? (
                        <Link
                          className="text-[#007a8a]"
                          href={`/contacts/${meeting.contact.id}`}
                        >
                          {optionName(meeting.contact)}
                        </Link>
                      ) : (
                        '--'
                      )}
                    </td>
                    <td className="px-3 py-4">
                      {meeting.deal ? (
                        <Link
                          className="text-[#007a8a]"
                          href={`/deals/${meeting.deal.id}`}
                        >
                          {meeting.deal.name}
                        </Link>
                      ) : (
                        '--'
                      )}
                    </td>
                    <td className="relative px-3 py-4">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenMenu(
                            openMenu === meeting.id ? null : meeting.id,
                          )
                        }
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                      {openMenu === meeting.id ? (
                        <div className="absolute right-3 top-10 z-20 w-36 rounded-lg border bg-white p-1 shadow-xl">
                          <button
                            className="flex w-full gap-2 rounded px-3 py-2 text-left hover:bg-[#f7f9fb]"
                            type="button"
                            onClick={() => {
                              setModal(meeting);
                              setOpenMenu(null);
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                            Edit
                          </button>
                          <button
                            className="flex w-full gap-2 rounded px-3 py-2 text-left hover:bg-[#f7f9fb]"
                            type="button"
                            onClick={() => void clone(meeting)}
                          >
                            <Plus className="h-4 w-4" />
                            Clone
                          </button>
                          <button
                            className="flex w-full gap-2 rounded px-3 py-2 text-left text-red-700 hover:bg-[#fff1eb]"
                            type="button"
                            onClick={() => void remove(meeting.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                            Delete
                          </button>
                        </div>
                      ) : null}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#dbe4ed] p-4 text-sm">
            <span className="rounded-full bg-[#f1f5f8] px-4 py-2 font-semibold">
              {total} meetings
            </span>
            <div className="flex items-center gap-3">
              <span>Rows per page:</span>
              <select
                className="rounded border px-2 py-1"
                value={limit}
                onChange={(event) => {
                  setLimit(Number(event.target.value));
                  setPage(1);
                }}
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <button
                disabled={page <= 1}
                type="button"
                onClick={() => setPage((current) => current - 1)}
              >
                <ChevronLeft />
              </button>
              <span>{page}</span>
              <button
                disabled={page >= pages}
                type="button"
                onClick={() => setPage((current) => current + 1)}
              >
                <ChevronRight />
              </button>
              <button
                className="rounded-full border px-4 py-2 font-semibold"
                type="button"
                onClick={() => void exportAllMeetings()}
                disabled={exporting}
              >
                <Download className="mr-2 inline h-4 w-4" />
                Export
              </button>
            </div>
          </div>
        </div>
        {visibleSelected.length ? (
          <div className="mt-3 text-sm text-[#516f90]">
            {visibleSelected.length} selected
          </div>
        ) : null}
      </main>
      {modal ? (
        <MeetingModal
          meeting={modal === 'new' ? null : modal}
          users={users}
          contacts={contacts}
          deals={deals}
          companies={companies}
          currentUserId={user?.id}
          onClose={() => setModal(null)}
          onSaved={async () => {
            setModal(null);
            await load();
          }}
        />
      ) : null}
    </AppShell>
  );
}

export function MeetingModal({
  meeting,
  users,
  contacts,
  deals,
  companies,
  currentUserId,
  initialCompanyId = '',
  initialCompanyName = '',
  initialContactId = '',
  onClose,
  onSaved,
}: {
  meeting: Meeting | null;
  users: Option[];
  contacts: Option[];
  deals: Option[];
  companies: Option[];
  currentUserId?: string;
  initialCompanyId?: string;
  initialCompanyName?: string;
  initialContactId?: string;
  onClose: () => void;
  onSaved: (savedMeeting?: Meeting) => Promise<void>;
}) {
  const selectedCompanyId = meeting?.companyId ?? initialCompanyId;
  const selectedCompanyName = meeting?.company?.name ?? initialCompanyName;
  const [form, setForm] = useState<FormState>(
    meeting
      ? {
          name: meeting.name,
          activityAt: toLocalDateTimeInput(meeting.activityAt),
          ownerId: meeting.ownerId ?? '',
          type: meeting.type ?? '',
          outcome: meeting.outcome ?? '',
          location: meeting.location ?? '',
          contactId: meeting.contactId ?? initialContactId,
          dealId: meeting.dealId ?? '',
          companyId: selectedCompanyId,
        }
      : {
          ...emptyForm,
          ownerId: currentUserId ?? '',
          companyId: selectedCompanyId,
        },
  );
  const [companySearch, setCompanySearch] = useState(selectedCompanyName);
  const [companyOpen, setCompanyOpen] = useState(false);
  const [openCompanyId, setOpenCompanyId] = useState<string | null>(
    meeting?.company?.parentCompanyId ?? null,
  );
  const companyMenuRef = useRef<HTMLLabelElement>(null);
  const [contactSearch, setContactSearch] = useState(
    meeting?.contact
      ? `${optionName(meeting.contact)}${meeting.contact.email ? ` (${meeting.contact.email})` : ''}`
      : '',
  );
  const [contactOpen, setContactOpen] = useState(false);
  const contactMenuRef = useRef<HTMLLabelElement>(null);
  useEffect(() => {
    const cleaned = cleanCompanyText(companySearch);
    if (cleaned !== companySearch) setCompanySearch(cleaned);
  }, [companySearch]);
  useEffect(() => {
    const closeCompanyMenu = (event: MouseEvent) => {
      if (
        companyMenuRef.current &&
        !companyMenuRef.current.contains(event.target as Node)
      )
        setCompanyOpen(false);
    };
    document.addEventListener('mousedown', closeCompanyMenu);
    return () => document.removeEventListener('mousedown', closeCompanyMenu);
  }, []);
  useEffect(() => {
    const closeContactMenu = (event: MouseEvent) => {
      if (
        contactMenuRef.current &&
        !contactMenuRef.current.contains(event.target as Node)
      )
        setContactOpen(false);
    };
    document.addEventListener('mousedown', closeContactMenu);
    return () => document.removeEventListener('mousedown', closeContactMenu);
  }, []);
  useEffect(() => {
    const cleanText = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE && node.textContent?.includes(''))
        node.textContent = node.textContent
          .replaceAll('‚·', ' · ')
          .replaceAll('¯', ' · ')
          .replaceAll('€‚·', ' · ')
          .replaceAll('¯‚‚', ' · ');
      else node.childNodes.forEach(cleanText);
    };
    const root = companyMenuRef.current?.closest('form');
    if (root) cleanText(root);
  }, [companyOpen, companies]);
  const [saving, setSaving] = useState(false);
  const automaticReminders: Array<{ minutes: number; label: string; date: Date }> = [];
  const update = (key: keyof FormState, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;
    if (!form.name.trim()) {
      window.alert('Meeting name is required');
      return;
    }
    if (!form.activityAt) {
      window.alert('Activity date is required');
      return;
    }
    if (new Date(form.activityAt).getTime() < Date.now()) {
      window.alert('Activity date must be in the future');
      return;
    }
    if (!form.companyId) {
      window.alert('Account is required');
      return;
    }
    setSaving(true);
    try {
      const response = await fetch(
        `${API_URL}/meetings${meeting ? `/${meeting.id}` : ''}`,
        {
          method: meeting ? 'PATCH' : 'POST',
          headers: createHeaders(createIdempotencyKey()),
          body: JSON.stringify({
            ...form,
            activityAt: localDateTimeToIso(form.activityAt),
          }),
        },
      );
      const payload = (await response.json().catch(() => null)) as
        | (Meeting & {
            message?: string | string[];
          })
        | null;
      if (!response.ok) {
        const message = Array.isArray(payload?.message)
          ? payload.message.join(', ')
          : payload?.message;
        throw new Error(
          message || `Unable to ${meeting ? 'update' : 'create'} meeting`,
        );
      }
      if (payload?.companyId && payload.companyId !== form.companyId)
        throw new Error(
          'The meeting was saved with a different company association',
        );
      await onSaved(payload ?? undefined);
    } catch (caught) {
      window.alert(
        caught instanceof Error ? caught.message : 'Unable to save meeting',
      );
    } finally {
      setSaving(false);
    }
  };
  const normalizedCompanySearch = companySearch.trim().toLowerCase();
  const mainCompanies = companies
    .filter((company) => !company.parentCompanyId)
    .sort((left, right) => (left.name ?? '').localeCompare(right.name ?? ''));
  const childrenOf = (parentId: string) =>
    companies
      .filter((company) => company.parentCompanyId === parentId)
      .sort((left, right) => (left.name ?? '').localeCompare(right.name ?? ''));
  const companyMatches = (company: Option) =>
    `${company.name ?? ''} ${companyOwnerName(company)} ${(company.regions ?? []).join(' ')} ${company.city ?? ''} ${company.state ?? ''} ${company.country ?? ''}`
      .toLowerCase()
      .includes(normalizedCompanySearch);
  const visibleMainCompanies = mainCompanies.filter(
    (main) =>
      !normalizedCompanySearch ||
      companyMatches(main) ||
      childrenOf(main.id).some(companyMatches),
  );
  const visibleChildren = (main: Option) => {
    const children = childrenOf(main.id);
    return normalizedCompanySearch && companyMatches(main)
      ? children
      : children.filter(companyMatches);
  };
  useEffect(() => {
    if (!normalizedCompanySearch) return;
    const match = mainCompanies.find(
      (main) =>
        companyMatches(main) || childrenOf(main.id).some(companyMatches),
    );
    setOpenCompanyId(match?.id ?? null);
  }, [normalizedCompanySearch, companies]);
  const visibleDeals = form.companyId
    ? deals.filter((deal) => deal.companyId === form.companyId)
    : [];
  useEffect(() => {
    if (
      form.dealId &&
      form.companyId &&
      !visibleDeals.some((deal) => deal.id === form.dealId)
    )
      update('dealId', '');
  }, [form.companyId, deals]);
  const filteredContacts = contacts
    .filter((contact) =>
      `${optionName(contact)} ${contact.email ?? ''}`
        .toLowerCase()
        .includes(contactSearch.toLowerCase()),
    )
    .slice(0, 8);
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-[#111827]/45 p-4">
      <form
        className="w-full max-w-[720px] rounded-2xl bg-white shadow-2xl"
        onSubmit={submit}
      >
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 className="text-lg font-bold">
            {meeting ? 'Edit meeting' : 'Create meeting'}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="grid gap-3 p-5 sm:grid-cols-2">
          <label className="font-semibold sm:col-span-2">
            Meeting name
            <input
              className="mt-1 w-full rounded-md border px-3 py-2 font-normal"
              required
              value={form.name}
              onChange={(event) => update('name', event.target.value)}
            />
          </label>
          <label
            ref={companyMenuRef}
            className="relative font-semibold sm:col-span-2"
          >
            Company
            <input
              className="mt-1 w-full rounded-md border px-3 py-2 font-normal"
              placeholder="Search companies..."
              value={companySearch}
              onFocus={() => setCompanyOpen(true)}
              onChange={(event) => {
                setCompanySearch(event.target.value);
                setCompanyOpen(true);
                if (!event.target.value) {
                  update('companyId', '');
                  setOpenCompanyId(null);
                }
              }}
            />
            {companyOpen ? (
              <div className="absolute left-0 right-0 top-full z-30 max-h-52 overflow-y-auto overscroll-contain rounded-md border border-[#cbd6e2] bg-white shadow-xl">
                {visibleMainCompanies.length ? (
                  visibleMainCompanies.map((main) => {
                    const children = childrenOf(main.id);
                    const hasChildren = children.length > 0;
                    const flyoutOpen =
                      openCompanyId === main.id ||
                      Boolean(
                        normalizedCompanySearch &&
                        (companyMatches(main) || children.some(companyMatches)),
                      );
                    return (
                      <div className="relative" key={main.id}>
                        <div className="flex items-center">
                          <button
                            className="grid h-9 w-9 shrink-0 place-items-center text-[#516f90] hover:bg-[#f7f9fb]"
                            type="button"
                            aria-label={`${flyoutOpen ? 'Collapse' : 'Expand'} ${main.name} sub-companies`}
                            onClick={() =>
                              setOpenCompanyId((current) =>
                                current === main.id ? null : main.id,
                              )
                            }
                          >
                            {hasChildren ? (
                              <ChevronRight
                                className={`h-4 w-4 transition-transform ${flyoutOpen ? 'rotate-0' : ''}`}
                              />
                            ) : null}
                          </button>
                          <button
                            className="flex-1 px-2 py-2 text-left text-sm font-semibold hover:bg-[#f7f9fb]"
                            type="button"
                            onClick={() => {
                              update('companyId', main.id);
                              setCompanySearch(
                                `${main.name ?? ''}${main.owner?.name || main.regions?.length ? ` · ${main.owner?.name ? `Owner: ${main.owner.name}` : 'No owner'} · ${main.regions?.length ? main.regions.join(', ') : 'No regions'}` : ''}`,
                              );
                              setCompanyOpen(false);
                              setOpenCompanyId(null);
                            }}
                          >
                            {main.name}
                          </button>
                          <span className="hidden truncate px-2 text-xs font-normal text-[#718096] sm:inline">
                            {main.owner?.name
                              ? `Owner: ${main.owner.name}`
                              : 'No owner'}{' '}
                            ·{' '}
                            {main.regions?.length
                              ? main.regions.join(', ')
                              : 'No regions'}
                          </span>
                        </div>
                        {flyoutOpen && hasChildren ? (
                          <div className="absolute right-0 top-0 z-40 w-[280px] rounded-lg border border-[#cbd6e2] bg-white p-3 shadow-xl max-sm:fixed max-sm:left-4 max-sm:right-4 max-sm:top-auto max-sm:mt-1 max-sm:w-auto">
                            <div className="border-b border-[#e7edf3] pb-2">
                              <p className="font-semibold text-[#213343]">
                                {main.name}
                              </p>
                              <p className="mt-1 text-xs text-[#516f90]">
                                {main.owner?.name
                                  ? `Owner: ${main.owner.name}`
                                  : 'No owner'}
                              </p>
                              <p className="mt-1 text-xs text-[#516f90]">
                                {main.regions?.length
                                  ? `Regions: ${main.regions.join(', ')}`
                                  : 'No regions'}
                              </p>
                            </div>
                            <p className="mt-3 mb-1 text-[11px] font-bold uppercase tracking-wide text-[#8293a6]">
                              Sub-companies
                            </p>
                            <div className="max-h-40 overflow-y-auto overscroll-contain [scrollbar-width:thin]">
                              {children
                                .filter(
                                  (child) =>
                                    !normalizedCompanySearch ||
                                    companyMatches(main) ||
                                    companyMatches(child),
                                )
                                .map((child) => (
                                  <button
                                    className="block w-full rounded px-3 py-2 text-left text-sm text-[#516f90] hover:bg-[#f7f9fb]"
                                    type="button"
                                    key={child.id}
                                    onClick={() => {
                                      update('companyId', child.id);
                                      setCompanySearch(child.name ?? '');
                                      setCompanyOpen(false);
                                      setOpenCompanyId(null);
                                    }}
                                  >
                                    {child.name}
                                  </button>
                                ))}
                            </div>
                          </div>
                        ) : null}
                      </div>
                    );
                  })
                ) : (
                  <p className="px-3 py-2 text-sm text-[#516f90]">
                    No companies found.
                  </p>
                )}
                {form.companyId ? (
                  <button
                    className="w-full border-t px-3 py-2 text-left text-sm text-red-700"
                    type="button"
                    onClick={() => {
                      update('companyId', '');
                      setCompanySearch('');
                      setCompanyOpen(false);
                      setOpenCompanyId(null);
                    }}
                  >
                    Clear company
                  </button>
                ) : null}
              </div>
            ) : null}
          </label>
          <label className="font-semibold">
            Activity date
            <input
              className="mt-1 w-full rounded-md border px-3 py-2 font-normal"
              required
              type="datetime-local"
              min={currentDateTimeLocal()}
              value={form.activityAt}
              onChange={(event) => update('activityAt', event.target.value)}
            />
          </label>
          <div className="hidden rounded-lg border border-[#dbe4ed] bg-[#f8fafc] p-3 text-sm sm:col-span-2">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="sr-only">Automatic reminders</p>
                <p className="mt-0.5 text-xs font-normal text-[#718096]">
                  Future reminders are created automatically for the meeting owner.
                </p>
              </div>
              <span className="rounded-full bg-[#e6f5f3] px-2 py-1 text-xs font-semibold text-[#006b70]">
                {automaticReminders.length} scheduled
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {automaticReminders.length ? (
                automaticReminders.map((reminder) => (
                  <span
                    className="rounded-md border border-[#cbd6e2] bg-white px-2 py-1 text-xs font-normal text-[#516f90]"
                    key={reminder.minutes}
                  >
                    {reminder.label} ·{' '}
                    {reminder.date.toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </span>
                ))
              ) : (
                <span className="text-xs font-normal text-[#b54708]">
                  No future reminder can be scheduled for this time.
                </span>
              )}
            </div>
          </div>
          <SelectField
            label="Activity assigned to"
            value={form.ownerId}
            options={users}
            onChange={(value) => update('ownerId', value)}
          />
          <SelectField
            label="Call and meeting type"
            value={form.type}
            values={types}
            onChange={(value) => update('type', value)}
          />
          <SelectField
            label="Meeting outcome"
            value={form.outcome}
            values={outcomes}
            onChange={(value) => update('outcome', value)}
          />
          <label className="font-semibold">
            Meeting location
            <input
              className="mt-1 w-full rounded-md border px-3 py-2 font-normal"
              value={form.location}
              onChange={(event) => update('location', event.target.value)}
            />
          </label>
          <label ref={contactMenuRef} className="relative font-semibold">
            Meeting contact
            <input
              className="mt-1 w-full rounded-md border px-3 py-2 font-normal"
              placeholder="Search contacts by name or email..."
              value={contactSearch}
              onFocus={() => setContactOpen(true)}
              onChange={(event) => {
                setContactSearch(event.target.value);
                setContactOpen(true);
                if (!event.target.value) update('contactId', '');
              }}
            />
            {contactOpen ? (
              <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-52 overflow-y-auto overscroll-contain rounded-md border border-[#cbd6e2] [scrollbar-width:thin] bg-white shadow-xl">
                {filteredContacts.length ? (
                  filteredContacts.map((contact) => (
                    <button
                      className="block w-full px-3 py-2 text-left text-sm hover:bg-[#f7f9fb]"
                      type="button"
                      key={contact.id}
                      onClick={() => {
                        update('contactId', contact.id);
                        setContactSearch(
                          `${optionName(contact)}${contact.email ? ` (${contact.email})` : ''}`,
                        );
                        setContactOpen(false);
                      }}
                    >
                      <span className="block font-semibold">
                        {optionName(contact)}
                      </span>
                      <span className="block text-xs text-[#516f90]">
                        {contact.email || 'No email'}
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="px-3 py-2 text-sm text-[#516f90]">
                    No contacts found.
                  </p>
                )}
                {form.contactId ? (
                  <button
                    className="w-full border-t px-3 py-2 text-left text-sm text-red-700"
                    type="button"
                    onClick={() => {
                      update('contactId', '');
                      setContactSearch('');
                      setContactOpen(false);
                    }}
                  >
                    Clear contact
                  </button>
                ) : null}
              </div>
            ) : null}
          </label>
          <SelectField
            label="Meeting deal"
            value={form.dealId}
            options={visibleDeals}
            onChange={(value) => update('dealId', value)}
          />
        </div>
        <div className="flex justify-end gap-3 border-t px-5 py-4">
          <button
            className="rounded-md border px-4 py-2"
            type="button"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="rounded-md bg-[#006b70] px-5 py-2 font-semibold text-white"
            disabled={saving}
            type="submit"
          >
            {saving ? 'Saving...' : meeting ? 'Save changes' : 'Create meeting'}
          </button>
        </div>
      </form>
    </div>
  );
}

function SelectField({
  label,
  value,
  options,
  values,
  onChange,
}: {
  label: string;
  value: string;
  options?: Option[];
  values?: string[];
  onChange: (value: string) => void;
}) {
  const coloredOutcome = label === 'Meeting outcome';
  const displayOption = (option: Option) => {
    const role =
      option.designation ||
      (Array.isArray(option.roles)
        ? option.roles
            .map((item) => (typeof item === 'string' ? item : item.role?.name))
            .filter(Boolean)
            .join(', ')
        : '');
    return `${optionName(option)}${role ? ` (${role})` : ''}`;
  };
  const isAssignee = true;
  return (
    <label className="font-semibold">
      {label}
      {isAssignee ? (
        <Creatable
          className="mt-1 font-normal"
          classNamePrefix="meeting-select"
          isClearable
          isValidNewOption={() => false}
          options={[
            ...(options ?? []).map((option) => ({
              value: option.id,
              label: displayOption(option),
            })),
            ...(values ?? []).map((item) => ({ value: item, label: item })),
          ]}
          placeholder="--"
          value={
            [
              ...(options ?? []).map((option) => ({
                value: option.id,
                label: displayOption(option),
              })),
              ...(values ?? []).map((item) => ({ value: item, label: item })),
            ].find((option) => option.value === value) ?? null
          }
          onChange={(selected) => onChange(selected?.value ?? '')}
          styles={{
            control: (base, state) => ({
              ...base,
              minHeight: 42,
              borderColor: state.isFocused ? '#ff6848' : '#cbd6e2',
              boxShadow: state.isFocused ? '0 0 0 1px #ff6848' : 'none',
              borderRadius: 6,
              '&:hover': { borderColor: '#ff6848' },
            }),
            option: (base, state) => ({
              ...base,
              color: state.isFocused ? '#e9572f' : '#213343',
              backgroundColor: state.isFocused ? '#fff1eb' : 'white',
              cursor: 'pointer',
            }),
            menu: (base) => ({
              ...base,
              zIndex: 50,
              borderRadius: 8,
              overflow: 'hidden',
            }),
          }}
        />
      ) : (
        <select
          className={`mt-1 w-full rounded-md border bg-white px-3 py-2 font-normal ${coloredOutcome ? outcomeClass(value) : ''}`}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">--</option>
          {options?.map((option) => (
            <option key={option.id} value={option.id}>
              {displayOption(option)}
              {option.email ? ` (${option.email})` : ''}
            </option>
          ))}
          {values?.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      )}
      {coloredOutcome && value ? (
        <span
          className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-xs font-semibold ${outcomeClass(value)}`}
        >
          {value}
        </span>
      ) : null}
    </label>
  );
}

function OutcomeDropdown({
  value,
  onChange,
  label,
}: {
  value?: string | null;
  onChange: (value: string) => void;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const selected = value || '';
  return (
    <div className="relative inline-block text-left">
      <button
        aria-expanded={open}
        aria-label={label}
        className={`min-w-[130px] rounded-full border px-3 py-1 text-left text-xs font-semibold ${outcomeClass(selected)}`}
        type="button"
        onClick={() => setOpen((current) => !current)}
      >
        {selected || '--'}
        <ChevronDown className="float-right mt-0.5 h-3.5 w-3.5" />
      </button>
      {open ? (
        <div className="absolute right-0 z-30 mt-1 w-36 overflow-hidden rounded-md border border-[#9fb3c8] bg-white p-1 shadow-xl">
          {['', ...outcomes].map((item) => (
            <button
              className={`block w-full rounded px-2 py-1.5 text-left text-xs font-semibold ${item ? outcomeClass(item) : 'text-slate-600'}`}
              key={item || 'empty'}
              type="button"
              onClick={() => {
                onChange(item);
                setOpen(false);
              }}
            >
              {item || 'No outcome'}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
