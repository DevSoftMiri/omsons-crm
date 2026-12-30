'use client';
/* eslint-disable no-irregular-whitespace */

import { AppShell } from '@/components/layout/app-shell';
import { CrmPageFrame, ViewToggle } from '@/components/ui/crm-page-template';
import { createHeaders, createIdempotencyKey } from '@/lib/idempotency';
import {
  currencyOptionLabel,
  currencySymbol,
  DEFAULT_CURRENCY,
  formatMoney,
  formatTotals,
  MAJOR_CURRENCIES,
  scaleTotals,
  sumByCurrency,
} from '@/lib/currency';
import {
  downloadXlsx,
  type XlsxColumn,
  type XlsxValue,
} from '@/lib/xlsx';
import {
  CalendarCheck,
  CalendarDays,
  ChevronDown,
  Download,
  Coins,
  Info,
  EllipsisVertical,
  Filter,
  GitFork,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Table2,
  ListChecks,
  StickyNote,
  ContactRound,
  UserRound,
  FilePenLine,
  Mail,
  PhoneCall,
  CalendarPlus,
  X,
} from 'lucide-react';
import Image from 'next/image';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { SortMenu, type SortDirection } from '@/components/ui/sort-menu';
import { sortRecords } from '@/components/ui/sort-records';
import { useAuth } from '@/features/auth/auth-provider';
import { useStageLabels } from './use-stage-labels';
import {
  TaskFormModal,
  type TaskFormOption,
} from '@/features/tasks/task-form-modal';
import {
  MeetingModal,
  type Option as MeetingOption,
} from '@/features/meetings/meetings-page';

// Space kept free under the deal board for the horizontal scrollbar strip and
// the page's own bottom padding.
const BOARD_BOTTOM_GUTTER = 28;
const MIN_COLUMN_HEIGHT = 320;

type Deal = {
  id: string;
  ownerId?: string | null;
  name: string;
  stage: string;
  pipeline: string;
  amount?: number | null;
  currency?: string | null;
  closeDate?: string | null;
  createdAt: string;
  owner?: { name: string } | null;
  contact?: {
    id: string;
    firstName: string;
    lastName?: string | null;
    email?: string | null;
  } | null;
  meetings?: Array<{
    id: string;
    name: string;
    activityAt: string;
    type?: string | null;
    outcome?: string | null;
    owner?: { id: string; name: string } | null;
  }>;
  tasks?: Array<{
    id: string;
    title: string;
    dueAt: string | null;
    status: string;
    doneAt: string | null;
    notes?: string | null;
    taskType: string;
    priority?: string | null;
    assignee?: { id: string; name: string } | null;
  }>;
  company?: {
    id: string;
    name: string;
    owner?: { id: string; name: string } | null;
  } | null;
  dealType?: string | null;
  priority?: string;
  probability?: number | null;
  expectedCloseDate?: string | null;
  productCategory?: string | null;
  stageChangedAt?: string | null;
  lastActivityAt?: string | null;
};
type PipelineStage = {
  id: string;
  name: string;
  description?: string | null;
  order: number;
  color?: string | null;
  probability?: number | null;
};
type Pipeline = { id: string; name: string; stages: PipelineStage[] };
type CompanyOption = {
  id: string;
  name: string;
  isArchived?: boolean;
  ownerName?: string | null;
  owner?: { id: string; name: string } | null;
  industry?: string | null;
  city?: string | null;
  state?: string | null;
};
type ContactOption = {
  id: string;
  firstName: string;
  lastName?: string | null;
  email?: string | null;
  companyId?: string | null;
};
type CatalogVariant = {
  id: string;
  sku: string;
  name: string;
  price?: number;
  /** The currency the catalogue price is quoted in. */
  currency?: string;
  priceLabel?: string;
  pack?: number;
  inStock?: boolean;
};
type CatalogProduct = {
  id: string;
  sku: string;
  name: string;
  category?: string;
  variants?: CatalogVariant[];
};
type DealLineItem = {
  productId: string;
  productName: string;
  variantId: string;
  variantSku: string;
  unitPrice: number;
  quantity: number;
  total: number;
};
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';
const todayDateInput = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
const isAbortError = (error: unknown) =>
  error instanceof Error && error.name === 'AbortError';

const dealSortOptions = [
  { value: 'name', label: 'Lead name' },
  { value: 'amount', label: 'Lead amount' },
  { value: 'stage', label: 'Lead stage' },
  { value: 'owner', label: 'Lead owner' },
  { value: 'createdAt', label: 'Create date' },
  { value: 'lastActivityAt', label: 'Last activity date' },
  { value: 'closeDate', label: 'Close date' },
  { value: 'expectedCloseDate', label: 'Expected close date' },
  { value: 'priority', label: 'Lead priority' },
  { value: 'pipeline', label: 'Pipeline' },
  { value: 'dealType', label: 'Lead type' },
  { value: 'company', label: 'Account name' },
  { value: 'contact', label: 'Contact name' },
  { value: 'probability', label: 'Probability' },
  { value: 'weightedAmount', label: 'Weighted deal value' },
  { value: 'daysInStage', label: 'Days in current stage' },
];

// --- Board filters -------------------------------------------------------
// Each filter row keeps its own operator plus whatever that operator needs: a
// list of owner names, or one/two dates. A row only narrows the board once it
// holds everything its operator requires, so opening a menu changes nothing
// until a value is picked.
type DealFilter = { operator: string; values: string[]; from: string; to: string };
type DealFilters = Record<string, DealFilter>;

const FILTER_PROPERTIES = [
  'Lead owner',
  'Create date',
  'Last activity date',
  'Close date',
] as const;

const DATE_FILTER_FIELDS: Record<string, 'createdAt' | 'lastActivityAt' | 'closeDate'> = {
  'Create date': 'createdAt',
  'Last activity date': 'lastActivityAt',
  'Close date': 'closeDate',
};

const OWNER_FILTER_OPERATORS = [
  'is any of',
  'is none of',
  'is known',
  'is unknown',
];
const DATE_FILTER_OPERATORS = [
  'is equal to',
  'is before',
  'is after',
  'is between',
  'is known',
  'is unknown',
];

const filterOperatorsFor = (property: string) =>
  property in DATE_FILTER_FIELDS ? DATE_FILTER_OPERATORS : OWNER_FILTER_OPERATORS;

const emptyFilter = (property: string): DealFilter => ({
  operator: filterOperatorsFor(property)[0],
  values: [],
  from: '',
  to: '',
});

const dealOwnerName = (deal: Deal) =>
  deal.owner?.name ?? deal.company?.owner?.name ?? '';

const dayStart = (value: string) => {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date.getTime();
};
const dayEnd = (value: string) => {
  const start = dayStart(value);
  return start === null ? null : start + 86399999;
};

// True when the filter has enough input to actually narrow the list.
const isFilterActive = (property: string, filter?: DealFilter) => {
  if (!filter) return false;
  if (filter.operator === 'is known' || filter.operator === 'is unknown')
    return true;
  if (property in DATE_FILTER_FIELDS)
    return filter.operator === 'is between'
      ? Boolean(filter.from && filter.to)
      : Boolean(filter.from);
  return filter.values.length > 0;
};

const dealMatchesFilter = (
  deal: Deal,
  property: string,
  filter: DealFilter,
) => {
  const dateField = DATE_FILTER_FIELDS[property];
  if (!dateField) {
    const name = dealOwnerName(deal);
    if (filter.operator === 'is known') return Boolean(name);
    if (filter.operator === 'is unknown') return !name;
    if (filter.operator === 'is none of') return !filter.values.includes(name);
    return filter.values.includes(name);
  }
  const raw = deal[dateField];
  const parsed = raw ? new Date(raw).getTime() : Number.NaN;
  const time = Number.isNaN(parsed) ? null : parsed;
  if (filter.operator === 'is known') return time !== null;
  if (filter.operator === 'is unknown') return time === null;
  if (time === null) return false;
  const from = dayStart(filter.from);
  const fromEnd = dayEnd(filter.from);
  const to = dayEnd(filter.to);
  if (from === null || fromEnd === null) return true;
  if (filter.operator === 'is equal to') return time >= from && time <= fromEnd;
  if (filter.operator === 'is before') return time < from;
  if (filter.operator === 'is after') return time > fromEnd;
  if (filter.operator === 'is between')
    return to === null ? true : time >= from && time <= to;
  return true;
};

export function DealsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const companyId = searchParams.get('companyId') ?? '';
  const createParam = searchParams.get('create') === '1';
  const [dealScope, setDealScope] = useState<'all' | 'mine'>('all');
  const [loadedContext, setLoadedContext] = useState('');
  const [dealsError, setDealsError] = useState('');
  const requestSequence = useRef(0);
  const [viewMode, setViewMode] = useState<'board' | 'table'>('board');
  const [addOpen, setAddOpen] = useState(false);
  const [activeProperty, setActiveProperty] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);
  const [dealName, setDealName] = useState('');
  const [dealAmount, setDealAmount] = useState('');
  const [dealCurrency, setDealCurrency] = useState(DEFAULT_CURRENCY);
  const [companies, setCompanies] = useState<CompanyOption[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [selectedContactId, setSelectedContactId] = useState('');
  const [companiesLoading, setCompaniesLoading] = useState(false);
  const [companiesError, setCompaniesError] = useState('');
  const [deals, setDeals] = useState<Deal[]>([]);
  const [dealsLoading, setDealsLoading] = useState(true);
  const [dealsRefreshing, setDealsRefreshing] = useState(false);
  const [activityForm, setActivityForm] = useState<
    'task' | 'note' | 'call' | 'email' | 'meeting' | null
  >(null);
  const [activityDeal, setActivityDeal] = useState<Deal | null>(null);
  const [assignableUsers, setAssignableUsers] = useState<TaskFormOption[]>([]);
  const [activityContacts, setActivityContacts] = useState<MeetingOption[]>([]);
  const [createError, setCreateError] = useState('');
  const [filtersVisible, setFiltersVisible] = useState(false);
  const [dealFilters, setDealFilters] = useState<DealFilters>({});
  const filterBarRef = useRef<HTMLDivElement>(null);
  const [sortBy, setSortBy] = useState('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [selectedPipelineId, setSelectedPipelineId] = useState('');
  const [pipelineMenuOpen, setPipelineMenuOpen] = useState(false);
  const [pipelineSearch, setPipelineSearch] = useState('');
  const [dealSearch, setDealSearch] = useState('');
  const [pipelineManagerOpen, setPipelineManagerOpen] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);

  useEffect(() => {
    if (!createParam) return;
    setSelectedCompanyId(companyId);
    setCreateOpen(true);
  }, [createParam, companyId]);

  const closeCreate = useCallback(() => {
    setCreateError('');
    setCreateOpen(false);
    if (createParam)
      router.replace(
        companyId
          ? `/deals?companyId=${encodeURIComponent(companyId)}`
          : '/deals',
      );
  }, [createParam, companyId, router]);

  const selectedPipeline = (Array.isArray(pipelines) ? pipelines : []).find(
    (item) => item.id === selectedPipelineId,
  );
  const requestContext = JSON.stringify([
    user?.id,
    dealScope,
    companyId,
    selectedPipeline?.name ?? '',
  ]);
  const activeContext = useRef(requestContext);
  activeContext.current = requestContext;
  // Every word typed must appear somewhere in the deal, so "acme follow" finds
  // the Acme deal with a follow-up task. Matching is case-insensitive and spans
  // the deal, its account, contact, owner, stage and pipeline.
  const dealSearchTerms = useMemo(
    () => dealSearch.trim().toLowerCase().split(/\s+/).filter(Boolean),
    [dealSearch],
  );
  // Only rows with a usable operator/value pair take part in the filtering.
  const activeFilters = useMemo(
    () =>
      FILTER_PROPERTIES.flatMap((property) =>
        isFilterActive(property, dealFilters[property])
          ? [[property, dealFilters[property]] as const]
          : [],
      ),
    [dealFilters],
  );
  const visibleDeals = useMemo(() => {
    if (loadedContext !== requestContext) return [];
    const scoped = deals
      .filter((deal) => dealScope !== 'mine' || deal.ownerId === user?.id)
      .filter((deal) =>
        activeFilters.every(([property, filter]) =>
          dealMatchesFilter(deal, property, filter),
        ),
      );
    if (!dealSearchTerms.length) return scoped;
    return scoped.filter((deal) => {
      const haystack = [
        deal.name,
        deal.stage,
        deal.pipeline,
        deal.dealType,
        deal.priority,
        deal.productCategory,
        deal.owner?.name,
        deal.company?.name,
        deal.contact
          ? `${deal.contact.firstName} ${deal.contact.lastName ?? ''}`
          : '',
        deal.contact?.email,
        deal.amount != null ? String(deal.amount) : '',
        ...(deal.tasks ?? []).map((task) => task.title),
        ...(deal.meetings ?? []).map((meeting) => meeting.name),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return dealSearchTerms.every((term) => haystack.includes(term));
    });
  }, [
    loadedContext,
    requestContext,
    deals,
    dealScope,
    user?.id,
    dealSearchTerms,
    activeFilters,
  ]);
  // Owner choices come from the deals actually loaded for this pipeline/scope,
  // so the menu never offers a value that cannot match anything.
  const ownerFilterOptions = useMemo(() => {
    const names = new Set<string>();
    for (const deal of deals) {
      const name = dealOwnerName(deal);
      if (name) names.add(name);
    }
    return [...names].sort((left, right) => left.localeCompare(right));
  }, [deals]);
  const showDealsLoading = dealsLoading || loadedContext !== requestContext;
  // Close an open filter menu on an outside click or Escape.
  useEffect(() => {
    if (!activeProperty) return;
    const closeOnOutside = (event: MouseEvent) => {
      if (!filterBarRef.current?.contains(event.target as Node))
        setActiveProperty(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveProperty(null);
    };
    document.addEventListener('mousedown', closeOnOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeOnOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [activeProperty]);
  useEffect(() => {
    setCompaniesLoading(true);
    void fetch(`${API_URL}/companies?limit=100`)
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        if (!response.ok) throw new Error('Unable to load companies');
        return payload;
      })
      .then((payload: unknown) => {
        const records = Array.isArray(payload)
          ? payload
          : (payload as { data?: unknown })?.data;
        setCompanies(
          Array.isArray(records)
            ? (records as CompanyOption[]).filter(
                (company) => !company.isArchived,
              )
            : [],
        );
        setCompaniesError('');
      })
      .catch((loadError) =>
        setCompaniesError(
          loadError instanceof Error
            ? loadError.message
            : 'Unable to load companies',
        ),
      )
      .finally(() => setCompaniesLoading(false));
  }, []);
  useEffect(() => {
    void Promise.all([
      fetch(`${API_URL}/users/assignable`, { cache: 'no-store' }),
      fetch(`${API_URL}/contacts?limit=100`, { cache: 'no-store' }),
    ])
      .then(async ([userResponse, contactResponse]) => {
        const [userPayload, contactPayload] = await Promise.all([
          userResponse.json().catch(() => []),
          contactResponse.json().catch(() => []),
        ]);
        const asList = (payload: unknown) =>
          Array.isArray(payload)
            ? payload
            : Array.isArray((payload as { data?: unknown })?.data)
              ? (payload as { data: unknown[] }).data
              : [];
        const assignable = asList(userPayload) as TaskFormOption[];
        if (user && !assignable.some((option) => option.id === user.id)) {
          assignable.unshift({
            id: user.id,
            name: user.name,
            designation: user.designation,
          });
        }
        setAssignableUsers(assignable);
        setActivityContacts(asList(contactPayload) as MeetingOption[]);
      })
      .catch(() => {
        setAssignableUsers([]);
        setActivityContacts([]);
      });
  }, [user]);
  // Exports exactly what the board is showing: current scope, search and
  // filters included. Dates go out as real dates and amounts as numbers, so
  // Excel can sort and total them without any cleanup.
  const exportDeals = () => {
    const asDate = (value?: string | null) => {
      if (!value) return null;
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? null : date;
    };
    const columns: Array<[XlsxColumn, (deal: Deal) => XlsxValue]> = [
      [{ header: 'Lead name', width: 30 }, (deal) => deal.name],
      [{ header: 'Account', width: 26 }, (deal) => deal.company?.name ?? ''],
      [
        { header: 'Contact', width: 22 },
        (deal) =>
          deal.contact
            ? `${deal.contact.firstName} ${deal.contact.lastName ?? ''}`.trim()
            : '',
      ],
      [{ header: 'Stage', width: 18 }, (deal) => deal.stage],
      [{ header: 'Pipeline', width: 18 }, (deal) => deal.pipeline],
      [{ header: 'Amount', width: 14 }, (deal) => deal.amount ?? null],
      [
        { header: 'Probability (%)', width: 14 },
        (deal) => deal.probability ?? null,
      ],
      [{ header: 'Lead owner', width: 20 }, (deal) => dealOwnerName(deal)],
      [{ header: 'Create date', width: 14 }, (deal) => asDate(deal.createdAt)],
      [
        { header: 'Last activity date', width: 18 },
        (deal) => asDate(deal.lastActivityAt),
      ],
      [{ header: 'Close date', width: 14 }, (deal) => asDate(deal.closeDate)],
    ];
    downloadXlsx({
      fileName: `leads-${todayDateInput()}.xlsx`,
      sheetName: selectedPipeline?.name ?? 'Leads',
      columns: columns.map(([column]) => column),
      rows: sortedDeals.map((deal) => columns.map(([, read]) => read(deal))),
    });
  };
  const openActivityForm = (
    kind: NonNullable<typeof activityForm>,
    deal: Deal,
  ) => {
    setActivityDeal(deal);
    setActivityForm(kind);
  };
  const loadDeals = useCallback(
    // `quiet` refreshes in the background: the board keeps its cards and only
    // the refresh button spins. Dragging a card uses it, so moving a lead never
    // blanks the board behind a "Loading deals..." message.
    async (
      pipelineName?: string,
      signal?: AbortSignal,
      options?: { quiet?: boolean },
    ) => {
      if (!user?.id || activeContext.current !== requestContext) return;
      const sequence = ++requestSequence.current;
      const isCurrent = () =>
        !signal?.aborted &&
        activeContext.current === requestContext &&
        requestSequence.current === sequence;
      setDealsRefreshing(true);
      if (!options?.quiet) setDealsLoading(true);
      setDealsError('');
      try {
        const response = await fetch(
          `${API_URL}/deals?${new URLSearchParams({ scope: dealScope, ...(pipelineName ? { pipeline: pipelineName } : {}), ...(companyId ? { companyId } : {}) })}`,
          {
            signal,
            cache: 'no-store',
            headers: createHeaders(createIdempotencyKey()),
          },
        );
        if (!response.ok)
          throw new Error('Unable to load deals. Please try again.');
        const payload = (await response.json()) as unknown;
        if (!isCurrent()) return;
        const records = Array.isArray(payload)
          ? (payload as Deal[])
          : Array.isArray((payload as { data?: unknown })?.data)
            ? (payload as { data: Deal[] }).data
            : [];
        setDeals((current) => {
          const byId = new Map(records.map((record) => [record.id, record]));
          const retained = current.flatMap((record) => {
            const updated = byId.get(record.id);
            if (!updated) return [];
            byId.delete(record.id);
            return [updated];
          });
          return [...retained, ...byId.values()];
        });
        setLoadedContext(requestContext);
      } catch (caught) {
        if (!isCurrent() || isAbortError(caught)) return;
        // A background refresh that fails leaves what is on screen alone: the
        // change it was following up on already succeeded.
        if (options?.quiet) return;
        setDeals([]);
        setLoadedContext(requestContext);
        setDealsError(
          caught instanceof Error ? caught.message : 'Unable to load deals',
        );
      } finally {
        if (isCurrent()) {
          setDealsLoading(false);
          setDealsRefreshing(false);
        }
      }
    },
    [companyId, user?.id, dealScope, requestContext],
  );

  useEffect(() => {
    void fetch(`${API_URL}/pipelines`)
      .then((response) => response.json())
      .then((payload: unknown) => {
        const records = Array.isArray(payload)
          ? (payload as Pipeline[])
          : Array.isArray((payload as { data?: unknown })?.data)
            ? (payload as { data: Pipeline[] }).data
            : [];
        setPipelines(records);
        const defaultPipeline =
          records.find((item) => item.name === 'Sales Pipeline') ?? records[0];
        if (defaultPipeline) {
          setSelectedPipelineId(defaultPipeline.id);
        }
      })
      .catch(() => setPipelines([]));
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    void loadDeals(selectedPipeline?.name, controller.signal);
    return () => controller.abort();
  }, [loadDeals, selectedPipeline?.name]);
  const sortedDeals = useMemo(
    () =>
      sortRecords(visibleDeals, sortBy, sortDirection, (deal, key) =>
        key === 'owner'
          ? (deal.owner?.name ?? deal.company?.owner?.name)
          : key === 'company'
            ? deal.company?.name
            : key === 'contact'
              ? `${deal.contact?.firstName ?? ''} ${deal.contact?.lastName ?? ''}`
              : key === 'weightedAmount'
                ? (deal.amount ?? 0) * ((deal.probability ?? 0) / 100)
                : key === 'daysInStage'
                  ? deal.stageChangedAt
                    ? Date.now() - new Date(deal.stageChangedAt).getTime()
                    : null
                  : deal[key as keyof Deal],
      ),
    [visibleDeals, sortBy, sortDirection],
  );

  return (
    // compact keeps the shell's main area at exactly one viewport minus the
    // top bar, so the window itself never scrolls; the board columns and the
    // board's own horizontal strip do all the scrolling.
    <AppShell compact>
      <CrmPageFrame
        aria-busy={showDealsLoading}
        className="flex h-full min-h-0 flex-col p-4"
      >
        <div className="mb-2 flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-medium text-[#111827]">Leads</h1>
            <ChevronDown className="h-4 w-4" />
            <span className="ml-1 inline-flex rounded-full bg-[#f2f5f8] px-4 py-1.5 text-sm font-bold">
              {visibleDeals.length} deals
              {(dealSearchTerms.length || activeFilters.length) &&
              visibleDeals.length !== deals.length
                ? ` of ${deals.length}`
                : ''}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <CircleButton
              icon={RefreshCw}
              label="Refresh"
              onClick={() => void loadDeals(selectedPipeline?.name)}
              spinning={dealsRefreshing}
            />
            <button
              className="inline-flex items-center gap-2 rounded-full border border-[#dbe4ed] px-5 py-2.5 text-sm font-bold"
              onClick={() => exportDeals()}
              type="button"
            >
              <Download className="h-4 w-4" />
              Export
            </button>
            <CircleButton icon={EllipsisVertical} label="More" />
            <CircleButton icon={GitFork} label="Automation" />
            <div className="relative">
              <button
                className="inline-flex items-center gap-2 rounded-full bg-[#005b5d] px-5 py-2.5 text-sm font-bold text-white shadow-sm"
                onClick={() => setAddOpen((open) => !open)}
                type="button"
              >
                Add deals
                <ChevronDown className="h-4 w-4" />
              </button>
              {addOpen ? (
                <div className="absolute right-0 top-12 z-20 w-56 rounded-xl border border-[#d0d7de] bg-white py-2 text-sm shadow-xl">
                  {['Create deal', 'Import deals', 'Create from template'].map(
                    (item) => (
                      <button
                        className="block w-full px-4 py-2 text-left hover:bg-[#f7f9fb]"
                        key={item}
                        onClick={() =>
                          item === 'Create deal' &&
                          (setCreateOpen(true), setAddOpen(false))
                        }
                        type="button"
                      >
                        {item}
                      </button>
                    ),
                  )}
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="border-b border-[#dbe4ed]">
          <div className="flex items-center gap-1 overflow-x-auto">
            <button
              className={`px-4 py-2.5 text-sm font-medium ${dealScope === 'all' ? 'border-b-2 border-[#ff5c35] bg-[#fff1eb] text-[#ff5c35]' : 'text-[#516f90]'}`}
              aria-pressed={dealScope === 'all'}
              onClick={() => setDealScope('all')}
              type="button"
            >
              <span className="inline-flex items-center gap-2">
                <Table2 className="h-4 w-4" />
                All leads
              </span>
            </button>
            <button
              className={`px-4 py-2.5 text-sm font-medium ${dealScope === 'mine' ? 'border-b-2 border-[#ff5c35] bg-[#fff1eb] text-[#ff5c35]' : 'text-[#516f90]'}`}
              aria-pressed={dealScope === 'mine'}
              onClick={() => setDealScope('mine')}
              type="button"
            >
              <span className="inline-flex items-center gap-2">
                <Table2 className="h-4 w-4" />
                My leads
              </span>
            </button>
            <button
              className="p-3 text-[#213343]"
              aria-label="Add view"
              type="button"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2 py-2 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex h-10 w-[280px] max-w-full items-center gap-3 rounded-full border border-[#dbe4ed] px-4 text-[#516f90] focus-within:border-[#1683ff]">
              <Search className="h-4 w-4 shrink-0" />
              <input
                className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#7c98b6]"
                placeholder="Search deals..."
                value={dealSearch}
                onChange={(event) => setDealSearch(event.target.value)}
              />
              {dealSearch ? (
                <button
                  aria-label="Clear search"
                  className="shrink-0 rounded-full p-0.5 text-[#7c98b6] hover:bg-[#eef1f4] hover:text-[#213343]"
                  onClick={() => setDealSearch('')}
                  type="button"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </label>
            <button
              className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium ${filtersVisible ? 'border-[#ff5c35] bg-[#fff1eb]' : 'border-[#dbe4ed] bg-[#f7f9fb]'}`}
              onClick={() => setFiltersVisible((visible) => !visible)}
              type="button"
            >
              <Filter className="h-4 w-4" />
              Filter
              {activeFilters.length ? (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#ff5c35] px-1 text-xs font-bold text-white">
                  {activeFilters.length}
                </span>
              ) : null}
            </button>
            <SortMenu
              options={dealSortOptions}
              value={sortBy}
              direction={sortDirection}
              onChange={(value, direction) => {
                setSortBy(value);
                setSortDirection(direction);
              }}
            />
            <span className="h-8 w-px bg-[#dbe4ed]" />
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                className="inline-flex h-10 items-center gap-2 rounded-full border border-[#dbe4ed] bg-white px-4 text-sm outline-none"
                type="button"
                onClick={() => setPipelineMenuOpen((open) => !open)}
              >
                {selectedPipeline?.name ?? 'Select pipeline'}
                <ChevronDown className="h-4 w-4" />
              </button>
              {pipelineMenuOpen ? (
                <div className="absolute right-0 top-12 z-40 w-72 rounded-2xl border border-[#d0d7de] bg-white p-3 shadow-xl">
                  <label className="flex h-10 items-center rounded-full border-2 border-[#1683ff] px-3 text-sm">
                    <Search className="mr-2 h-4 w-4" />
                    <input
                      className="min-w-0 flex-1 outline-none"
                      placeholder="Search"
                      value={pipelineSearch}
                      onChange={(event) =>
                        setPipelineSearch(event.target.value)
                      }
                    />
                  </label>
                  <p className="px-2 py-3 text-sm text-[#a3a3a3]">
                    All Pipelines
                  </p>
                  <div className="max-h-48 overflow-y-auto border-y border-[#e5e7eb] py-2">
                    {pipelines
                      .filter((item) =>
                        item.name
                          .toLowerCase()
                          .includes(pipelineSearch.toLowerCase()),
                      )
                      .map((pipeline) => (
                        <button
                          key={pipeline.id}
                          className={`block w-full px-3 py-2 text-left text-sm ${pipeline.id === selectedPipelineId ? 'font-bold text-white' : 'text-[#006b70]'}`}
                          type="button"
                          onClick={() => {
                            setSelectedPipelineId(pipeline.id);
                            setPipelineMenuOpen(false);
                          }}
                        >
                          <span
                            className={
                              pipeline.id === selectedPipelineId
                                ? 'rounded-md bg-[#b4002b] px-2 py-1'
                                : ''
                            }
                          >
                            {pipeline.name}
                          </span>
                        </button>
                      ))}
                  </div>
                  <button
                    className="w-full px-3 py-3 text-left font-semibold text-[#006b70]"
                    type="button"
                    onClick={() => {
                      setPipelineManagerOpen(true);
                      setPipelineMenuOpen(false);
                    }}
                  >
                    Manage pipelines ↗
                  </button>
                </div>
              ) : null}
            </div>
            <ViewToggle value={viewMode} onChange={setViewMode} />
            <CircleButton icon={Settings} label="Settings" />
            <CircleButton icon={ChevronDown} label="Collapse" />
          </div>
        </div>

        {filtersVisible ? (
          <div
            className="relative flex flex-wrap items-center gap-8 border-b border-[#e5e7eb] px-2 pb-4 text-sm font-bold text-[#202020]"
            ref={filterBarRef}
          >
            {FILTER_PROPERTIES.map((property) => (
              <div className="relative" key={property}>
                <button
                  className={`inline-flex items-center gap-1 ${isFilterActive(property, dealFilters[property]) ? 'text-[#ff5c35]' : ''}`}
                  onClick={() =>
                    setActiveProperty(
                      activeProperty === property ? null : property,
                    )
                  }
                  type="button"
                >
                  {property}
                  <ChevronDown className="h-3 w-3" />
                </button>
                {activeProperty === property ? (
                  <PropertyFilter
                    property={property}
                    filter={dealFilters[property] ?? emptyFilter(property)}
                    ownerOptions={ownerFilterOptions}
                    onChange={(next) =>
                      setDealFilters((current) => ({
                        ...current,
                        [property]: next,
                      }))
                    }
                    onClear={() =>
                      setDealFilters((current) => {
                        const next = { ...current };
                        delete next[property];
                        return next;
                      })
                    }
                    onClose={() => setActiveProperty(null)}
                  />
                ) : null}
              </div>
            ))}
            {activeFilters.length ? (
              <button
                className="text-[#006b70] underline"
                onClick={() => {
                  setDealFilters({});
                  setActiveProperty(null);
                }}
                type="button"
              >
                Clear all filters
              </button>
            ) : null}
          </div>
        ) : null}

        {showDealsLoading ? (
          <div
            role="status"
            className="p-10 text-center text-sm text-[#516f90]"
          >
            Loading deals...
          </div>
        ) : dealsError ? (
          <div role="alert" className="p-6 text-red-700">
            {dealsError}
            <button
              className="ml-3 underline"
              type="button"
              onClick={() => void loadDeals(selectedPipeline?.name)}
            >
              Retry
            </button>
          </div>
        ) : visibleDeals.length === 0 ? (
          activeFilters.length ? (
            <div className="px-2 py-14 text-center">
              <p className="text-base font-semibold text-[#213343]">
                No leads match the current filters
              </p>
              <p className="mt-1 text-sm text-[#516f90]">
                Adjust or clear the filters to see all {deals.length} leads.
              </p>
              <button
                className="mt-4 rounded-full border border-[#dbe4ed] bg-white px-5 py-2 text-sm font-semibold text-[#213343] hover:border-[#1683ff]"
                onClick={() => {
                  setDealFilters({});
                  setActiveProperty(null);
                }}
                type="button"
              >
                Clear filters
              </button>
            </div>
          ) : dealSearchTerms.length ? (
            <div className="px-2 py-14 text-center">
              <p className="text-base font-semibold text-[#213343]">
                No deals match “{dealSearch.trim()}”
              </p>
              <p className="mt-1 text-sm text-[#516f90]">
                Try fewer words, or clear the search to see all{' '}
                {deals.length} deals.
              </p>
              <button
                className="mt-4 rounded-full border border-[#dbe4ed] bg-white px-5 py-2 text-sm font-semibold text-[#213343] hover:border-[#1683ff]"
                onClick={() => setDealSearch('')}
                type="button"
              >
                Clear search
              </button>
            </div>
          ) : (
            <DealsEmptyState onCreateDeal={() => setCreateOpen(true)} />
          )
        ) : null}

        {!showDealsLoading &&
          !dealsError &&
          (viewMode === 'board' ? (
            <DealsBoard
              // The board must preserve the user's drag order. Sorting here would
              // immediately put cards back in alphabetical/property order after a drop.
              deals={visibleDeals}
              onCreateDeal={() => setCreateOpen(true)}
              onCreateTask={(deal) => openActivityForm('task', deal)}
              onCreateNote={(deal) => openActivityForm('note', deal)}
              onCreateCall={(deal) => openActivityForm('call', deal)}
              onCreateEmail={(deal) => openActivityForm('email', deal)}
              onCreateMeeting={(deal) => openActivityForm('meeting', deal)}
              onDealsChange={(next) => {
                if (activeContext.current !== requestContext) return;
                if (!dealSearchTerms.length) {
                  setDeals(next);
                  return;
                }
                // While a search is active the board only holds the matching
                // deals, so its reordered list is merged back into the full set
                // instead of replacing it — otherwise dragging a card would
                // drop every deal that the search filtered out.
                setDeals((current) => {
                  const matching = new Set(next.map((deal) => deal.id));
                  const queue = [...next];
                  return current.map((deal) =>
                    matching.has(deal.id) ? (queue.shift() ?? deal) : deal,
                  );
                });
              }}
              onDealUpdated={() =>
                loadDeals(selectedPipeline?.name, undefined, { quiet: true })
              }
              stages={selectedPipeline?.stages ?? []}
              userId={user?.id}
              onDealWon={() => setConfettiKey((key) => key + 1)}
              onEditDeal={(deal) => setEditingDeal(deal)}
            />
          ) : (
            <DealsTableEmpty deals={sortedDeals} />
          ))}

      </CrmPageFrame>
      <ConfettiCelebration trigger={confettiKey} />
      {createOpen ? (
        <CreateDealModal
          error={createError}
          dealName={dealName}
          setDealName={setDealName}
          dealAmount={dealAmount}
          setDealAmount={setDealAmount}
          dealCurrency={dealCurrency}
          setDealCurrency={setDealCurrency}
          companies={companies}
          companiesLoading={companiesLoading}
          companiesError={companiesError}
          currentUserName={user?.name ?? ''}
          selectedCompanyId={selectedCompanyId}
          setSelectedCompanyId={setSelectedCompanyId}
          selectedContactId={selectedContactId}
          setSelectedContactId={setSelectedContactId}
          pipeline={selectedPipeline}
          pipelines={pipelines}
          onPipelineChange={(id) => setSelectedPipelineId(id)}
          onCancel={closeCreate}
          onCreate={async (
            lineItems,
            pipelineId,
            stageId,
            companyId,
            closeDate,
            createAnother = false,
          ) => {
            if (!dealName.trim()) return;
            try {
              const lineItemsTotal = lineItems.reduce(
                (total, item) => total + item.total,
                0,
              );
              const response = await fetch(`${API_URL}/deals`, {
                method: 'POST',
                headers: createHeaders(createIdempotencyKey()),
                body: JSON.stringify({
                  name: dealName.trim(),
                  amount:
                    lineItems.length > 0
                      ? lineItemsTotal
                      : dealAmount === ''
                        ? null
                        : Number(dealAmount),
                  currency: dealCurrency,
                  lineItems,
                  pipelineId,
                  stageId,
                  companyId,
                  closeDate,
                  contactId: selectedContactId || null,
                }),
              });
              if (!response.ok) {
                setCreateError(await response.text());
                return;
              }
              await loadDeals(selectedPipeline?.name);
              setDealName('');
              setDealAmount('');
              setDealCurrency(DEFAULT_CURRENCY);
              setSelectedContactId('');
              if (!createAnother) closeCreate();
            } catch (error) {
              setCreateError(
                error instanceof Error
                  ? error.message
                  : 'Unable to create deal',
              );
            }
          }}
        />
      ) : null}
      {editingDeal ? <DealEditModal deal={editingDeal} pipelines={pipelines} companies={companies} onClose={() => setEditingDeal(null)} onSaved={async () => { setEditingDeal(null); await loadDeals(selectedPipeline?.name); }} /> : null}
      {activityForm === 'task' && activityDeal?.company ? (
        <TaskFormModal
          company={{
            id: activityDeal.company.id,
            name: activityDeal.company.name,
          }}
          contactId={activityDeal.contact?.id ?? ''}
          companies={companies}
          users={assignableUsers}
          currentUserId={user?.id}
          mode="company"
          onClose={() => setActivityForm(null)}
          onSaved={async (savedTask) => {
            if (savedTask) {
              setDeals((current) =>
                current.map((deal) =>
                  deal.id === activityDeal.id
                    ? {
                        ...deal,
                        tasks: [
                          savedTask as NonNullable<Deal['tasks']>[number],
                          ...(deal.tasks ?? []).filter(
                            (task) => task.id !== savedTask.id,
                          ),
                        ],
                      }
                    : deal,
                ),
              );
            }
            setActivityForm(null);
          }}
        />
      ) : null}
      {activityForm === 'note' && activityDeal?.company ? (
        <NoteModal
          companyId={activityDeal.company.id}
          companyName={activityDeal.company.name}
          onClose={() => setActivityForm(null)}
          onSaved={() => setActivityForm(null)}
        />
      ) : null}
      {(activityForm === 'call' || activityForm === 'email') &&
      activityDeal?.contact ? (
        <LogContactActivityModal
          type={activityForm === 'call' ? 'CALL' : 'EMAIL'}
          contact={activityDeal.contact}
          onClose={() => setActivityForm(null)}
          onSaved={() => setActivityForm(null)}
        />
      ) : null}
      {activityForm === 'meeting' && activityDeal?.company ? (
        <MeetingModal
          meeting={null}
          users={assignableUsers}
          contacts={activityContacts}
          deals={deals}
          companies={companies}
          currentUserId={user?.id}
          initialCompanyId={activityDeal.company.id}
          initialCompanyName={activityDeal.company.name}
          initialContactId={activityDeal.contact?.id ?? ''}
          onClose={() => setActivityForm(null)}
          onSaved={async (savedMeeting) => {
            if (savedMeeting) {
              setDeals((current) =>
                current.map((deal) =>
                  deal.id === activityDeal.id
                    ? {
                        ...deal,
                        meetings: [
                          savedMeeting,
                          ...(deal.meetings ?? []).filter(
                            (meeting) => meeting.id !== savedMeeting.id,
                          ),
                        ],
                      }
                    : deal,
                ),
              );
            }
            setActivityForm(null);
          }}
        />
      ) : null}
      {pipelineManagerOpen ? (
        <PipelineManager
          pipelines={pipelines}
          onChange={(next) => {
            setPipelines(next);
            if (!selectedPipelineId && next[0])
              setSelectedPipelineId(next[0].id);
          }}
          onClose={() => setPipelineManagerOpen(false)}
        />
      ) : null}
    </AppShell>
  );
}

export function CreateDealModal({
  dealName,
  setDealName,
  dealAmount,
  setDealAmount,
  dealCurrency,
  setDealCurrency,
  companies,
  companiesLoading,
  companiesError,
  currentUserName,
  selectedCompanyId,
  setSelectedCompanyId,
  selectedContactId,
  setSelectedContactId,
  pipeline,
  pipelines,
  onPipelineChange,
  onCancel,
  onCreate,
  error,
}: {
  dealName: string;
  setDealName: (value: string) => void;
  dealAmount: string;
  setDealAmount: (value: string) => void;
  dealCurrency: string;
  setDealCurrency: (value: string) => void;
  companies: CompanyOption[];
  companiesLoading: boolean;
  companiesError: string;
  currentUserName: string;
  selectedCompanyId: string;
  setSelectedCompanyId: (value: string) => void;
  selectedContactId: string;
  setSelectedContactId: (value: string) => void;
  onCancel: () => void;
  onCreate: (
    lineItems: DealLineItem[],
    pipelineId: string,
    stageId: string,
    companyId: string,
    closeDate: string,
    createAnother?: boolean,
  ) => Promise<void> | void;
  error?: string;
  pipeline?: Pipeline;
  pipelines: Pipeline[];
  onPipelineChange: (id: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [catalog, setCatalog] = useState<CatalogProduct[]>([]);
  const [productSearch, setProductSearch] = useState('');
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<{
    product: CatalogProduct;
    variant: CatalogVariant;
  } | null>(null);
  const [quantity, setQuantity] = useState('1');
  // The catalogue is priced inside the CRM, so a catalogue number may not have a
  // price yet. The unit price is therefore seeded from the catalogue but stays
  // the seller's to type, and a line cannot be added without one.
  const [unitPriceInput, setUnitPriceInput] = useState('');
  const [lineItems, setLineItems] = useState<DealLineItem[]>([]);
  const [lineItemError, setLineItemError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [stageId, setStageId] = useState('');
  const [closeDate, setCloseDate] = useState('');
  const [companySearch, setCompanySearch] = useState('');
  const [companyOpen, setCompanyOpen] = useState(false);
  const [companyError, setCompanyError] = useState('');
  const [contacts, setContacts] = useState<ContactOption[]>([]);
  const [contactSearch, setContactSearch] = useState('');
  const [contactOpen, setContactOpen] = useState(false);
  const [contactsLoading, setContactsLoading] = useState(false);
  const [contactsError, setContactsError] = useState('');
  const lineItemRef = useRef<HTMLDivElement>(null);
  const companyRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);
  const availableStages = Array.isArray(pipeline?.stages)
    ? pipeline.stages
    : [];
  useEffect(() => {
    if (!selectedCompanyId) {
      setContacts([]);
      setContactSearch('');
      setContactOpen(false);
      setSelectedContactId('');
      setContactsError('');
      return;
    }
    setContactsLoading(true);
    setContactsError('');
    void fetch(
      `${API_URL}/contacts?companyId=${encodeURIComponent(selectedCompanyId)}&limit=100`,
    )
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        if (!response.ok) throw new Error('Unable to load contacts');
        return payload;
      })
      .then((payload: unknown) => {
        const records = Array.isArray(payload)
          ? payload
          : (payload as { data?: unknown })?.data;
        setContacts(Array.isArray(records) ? (records as ContactOption[]) : []);
      })
      .catch((loadError) => {
        setContacts([]);
        setContactsError(
          loadError instanceof Error
            ? loadError.message
            : 'Unable to load contacts',
        );
      })
      .finally(() => setContactsLoading(false));
  }, [selectedCompanyId, setSelectedContactId]);
  useEffect(() => {
    if (
      availableStages[0] &&
      !availableStages.some((stage) => stage.id === stageId)
    ) {
      setStageId(availableStages[0].id);
    }
  }, [availableStages, stageId]);
  const onSelectPipeline = (id: string) => {
    onPipelineChange(id);
    setStageId('');
  };
  useEffect(() => {
    fetch(`${API_URL}/products`)
      .then((response) => response.json())
      .then((data: CatalogProduct[] | { products?: CatalogProduct[] }) =>
        setCatalog(Array.isArray(data) ? data : (data.products ?? [])),
      )
      .catch(() => setCatalog([]));
  }, []);
  useEffect(() => {
    const close = (event: MouseEvent) => {
      const target = event.target as Node;
      if (companyRef.current && !companyRef.current.contains(target)) {
        setCompanyOpen(false);
      }
      if (contactRef.current && !contactRef.current.contains(target)) {
        setContactOpen(false);
      }
      if (lineItemRef.current && !lineItemRef.current.contains(target)) {
        setSuggestionsOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  const matches = useMemo(() => {
    const query = productSearch.trim().toLowerCase();
    if (!query) return [];
    return catalog
      .filter((product) =>
        `${product.name} ${product.sku} ${(product.variants ?? []).map((item) => item.sku).join(' ')}`
          .toLowerCase()
          .includes(query),
      )
      .slice(0, 8);
  }, [catalog, productSearch]);
  const catalogPrice = (() => {
    const variant = selectedVariant?.variant;
    if (!variant) return null;
    if (variant.price != null) return Number(variant.price);
    if (variant.priceLabel) return Number(variant.priceLabel);
    return null;
  })();
  const unitPrice = Number(unitPriceInput);
  const parsedQuantity = Number(quantity);
  const lineTotal = unitPrice * parsedQuantity;
  const selectedCompany = companies.find(
    (company) => company.id === selectedCompanyId,
  );
  const selectedCompanyOwner =
    selectedCompany?.owner?.name ||
    selectedCompany?.ownerName ||
    'No owner assigned';
  const companyMatches = companies.filter((company) => {
    const searchText = [
      company.name,
      company.owner?.name,
      company.ownerName,
      company.industry,
      company.city,
      company.state,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return searchText.includes(companySearch.trim().toLowerCase());
  });
  const contactMatches = contacts.filter((contact) =>
    `${contact.firstName} ${contact.lastName ?? ''} ${contact.email ?? ''}`
      .toLowerCase()
      .includes(contactSearch.trim().toLowerCase()),
  );
  const selectedContact = contacts.find(
    (contact) => contact.id === selectedContactId,
  );
  const contactLabel = selectedContact
    ? `${selectedContact.firstName} ${selectedContact.lastName ?? ''}`.trim()
    : '';
  const addLineItem = () => {
    if (
      !selectedVariant ||
      !Number.isInteger(parsedQuantity) ||
      parsedQuantity < 1
    ) {
      setLineItemError(
        'Select a product variant and enter a quantity of at least 1.',
      );
      return;
    }
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      setLineItemError(
        catalogPrice === null
          ? 'This catalogue number has no price in the catalogue yet. Enter a unit price.'
          : 'Enter a unit price greater than zero.',
      );
      return;
    }
    // The catalogue quotes in its own currency, so the first catalogue line
    // sets the deal's currency rather than letting a USD price be labelled in
    // rupees. Once there are lines, the seller's chosen currency stands.
    const catalogueCurrency = selectedVariant.variant.currency;
    if (!lineItems.length && catalogueCurrency && catalogueCurrency !== dealCurrency) {
      setDealCurrency(catalogueCurrency);
    }
    setLineItems((current) => [
      ...current,
      {
        productId: selectedVariant.product.id,
        productName: selectedVariant.product.name,
        variantId: selectedVariant.variant.id,
        variantSku: selectedVariant.variant.sku,
        unitPrice,
        quantity: parsedQuantity,
        total: lineTotal,
      },
    ]);
    setSelectedVariant(null);
    setProductSearch('');
    setQuantity('1');
    setUnitPriceInput('');
    setSuggestionsOpen(false);
    setLineItemError('');
  };
  const money = (value: number) => formatMoney(value, dealCurrency);
  const field = (label: string, children: React.ReactNode) => (
    <label className="block text-xs font-semibold text-[#213343]">
      <span className="mb-1 block">{label}</span>
      {children}
    </label>
  );
  const input =
    'h-9 w-full rounded-lg border border-[#b8c5d1] bg-white px-3 text-sm outline-none focus:border-[#005c5f]';
  return (
    <div
      className="fixed inset-0 z-50 flex h-dvh items-center justify-center overflow-hidden bg-black/30 p-2 sm:p-4"
      onMouseDown={onCancel}
      role="dialog"
      aria-modal="true"
    >
      <form
        className="flex max-h-[calc(100dvh-1rem)] w-full max-w-3xl min-w-0 flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:max-h-[calc(100dvh-2rem)]"
        onMouseDown={(event) => event.stopPropagation()}
        onSubmit={async (event) => {
          event.preventDefault();
          if (submitting) return;
          setSubmitting(true);
          if (!pipeline?.id || !stageId) return;
          if (!selectedCompanyId) {
            setCompanyError(
              'Please select a company before creating the deal.',
            );
            setSubmitting(false);
            return;
          }
          if (closeDate && closeDate < todayDateInput()) {
            window.alert('Close date cannot be earlier than today.');
            setSubmitting(false);
            return;
          }
          try {
            await onCreate(
              lineItems,
              pipeline.id,
              stageId,
              selectedCompanyId,
              closeDate,
              false,
            );
          } finally {
            setSubmitting(false);
          }
        }}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-[#e1e7ed] px-4 py-3 sm:px-6 sm:py-4">
          <h2 className="text-xl font-semibold">Create Deal</h2>
          <div className="flex items-center gap-4">
            <div className="hidden rounded-lg border border-[#dbe4ed] bg-[#f7f9fb] px-3 py-1.5 text-right sm:block">
              <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#718096]">
                Lead owner
              </span>
              <span
                className="block max-w-40 truncate text-sm font-semibold text-[#213343]"
                title={currentUserName}
              >
                {currentUserName || 'Current user'}
              </span>
            </div>
            <button
              className="rounded-lg border border-[#b8c5d1] px-3 py-2 text-sm font-semibold text-[#005c5f]"
              onClick={() => setEditing((value) => !value)}
              type="button"
            >
              {editing ? 'Done editing' : 'Edit form'}
            </button>
            <button
              className="rounded-md px-2 text-2xl leading-none text-[#516f90] hover:bg-[#f1f5f9]"
              onClick={onCancel}
              type="button"
              aria-label="Close create deal form"
            >
              ×
            </button>
          </div>
        </div>
        {editing ? (
          <div className="mx-6 mt-4 rounded-lg border border-[#b8c5d1] bg-[#f7f9fb] p-3 text-sm text-[#516f90]">
            Form editor enabled. You can review the fields below and adjust the
            form configuration here.
          </div>
        ) : null}
        {error ? (
          <div className="mx-6 mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-2 [scrollbar-width:thin] sm:px-6 sm:py-3">
          <div className="create-deal-grid grid min-w-0 gap-1.5 sm:grid-cols-2">
            {field(
              'Lead name',
              <input
                className={input}
                required
                value={dealName}
                onChange={(event) => setDealName(event.target.value)}
              />,
            )}
            <div ref={companyRef} className="relative min-w-0">
              {field(
                'Account',
                <input
                  className={input}
                  placeholder={
                    companiesLoading
                      ? 'Loading companies...'
                      : 'Search companies'
                  }
                  value={companySearch || selectedCompany?.name || ''}
                  onFocus={() => setCompanyOpen(true)}
                  onChange={(event) => {
                    setCompanySearch(event.target.value);
                    setCompanyOpen(true);
                    setSelectedCompanyId('');
                    setSelectedContactId('');
                    setContactSearch('');
                    setCompanyError('');
                  }}
                />,
              )}
              {selectedCompanyId ? (
                <div className="mt-1 flex items-center justify-between gap-2 text-xs text-[#516f90]">
                  <span>
                    Owner:{' '}
                    <strong className="text-[#213343]">
                      {selectedCompanyOwner}
                    </strong>
                  </span>
                  <button
                    className="font-semibold text-[#b42318] hover:underline"
                    type="button"
                    onClick={() => {
                      setSelectedCompanyId('');
                      setSelectedContactId('');
                      setContactSearch('');
                      setCompanySearch('');
                      setCompanyOpen(false);
                      setCompanyError('');
                    }}
                  >
                    Clear company
                  </button>
                </div>
              ) : null}
              {companyOpen ? (
                <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-56 overflow-y-auto rounded-lg border border-[#b8c5d1] bg-white p-1 shadow-xl">
                  {companyMatches.map((company) => {
                    const owner =
                      company.owner?.name ||
                      company.ownerName ||
                      'No owner assigned';
                    const context = [
                      company.industry,
                      [company.city, company.state].filter(Boolean).join(', '),
                    ]
                      .filter(Boolean)
                      .join(' · ');
                    return (
                      <button
                        className="flex w-full min-w-0 items-center gap-1.5 rounded px-3 py-2 text-left text-xs hover:bg-[#f7f9fb]"
                        type="button"
                        key={company.id}
                        onClick={() => {
                          setSelectedCompanyId(company.id);
                          setCompanySearch(company.name);
                          setCompanyOpen(false);
                          setCompanyError('');
                        }}
                      >
                        <span className="min-w-0 truncate font-semibold text-[#213343]">
                          {company.name}
                        </span>
                        <span className="shrink-0 text-[#9aabbc]">·</span>
                        <span className="min-w-0 truncate text-[#516f90]">
                          Owner: {owner}
                        </span>
                        {context ? (
                          <>
                            <span className="shrink-0 text-[#9aabbc]">·</span>
                            <span className="min-w-0 truncate text-[#8293a6]">
                              {context}
                            </span>
                          </>
                        ) : null}
                      </button>
                    );
                  })}
                  {!companyMatches.length && !companiesLoading ? (
                    <p className="px-3 py-2 text-sm text-[#b42318]">
                      {companiesError || 'No companies found'}
                    </p>
                  ) : null}
                </div>
              ) : null}
              {companyError ? (
                <p className="mt-1 text-xs text-red-700">{companyError}</p>
              ) : null}
            </div>
            {field(
              'Pipeline',
              <select
                className={input}
                value={pipeline?.id ?? ''}
                onChange={(event) => onSelectPipeline(event.target.value)}
                required
              >
                {pipelines.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>,
            )}
            {field(
              'Lead stage',
              <select
                className={input}
                value={stageId}
                onChange={(event) => setStageId(event.target.value)}
                required
              >
                {availableStages.map((stage) => (
                  <option value={stage.id} key={stage.id}>
                    {stage.name}
                  </option>
                ))}
              </select>,
            )}
            {field(
              'Amount',
              <div className="amount-field flex h-9 w-full items-stretch overflow-hidden rounded-lg border border-[#b8c5d1] bg-white focus-within:border-[#005c5f]">
                <div className="relative flex items-center">
                  <select
                    aria-label="Currency"
                    className="h-full cursor-pointer appearance-none border-0 bg-[#f5f8fa] pl-3 pr-7 text-sm font-semibold text-[#213343] outline-none"
                    value={dealCurrency}
                    onChange={(event) => setDealCurrency(event.target.value)}
                  >
                    {MAJOR_CURRENCIES.map((entry) => (
                      <option
                        key={entry.code}
                        value={entry.code}
                        title={entry.name}
                      >
                        {entry.symbol} {entry.code}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    aria-hidden="true"
                    className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-[#516f90]"
                  />
                </div>
                <input
                  className="min-w-0 flex-1 border-l border-[#dbe4ed] px-3 text-sm outline-none"
                  min="0"
                  placeholder="0.00"
                  type="number"
                  value={dealAmount}
                  onChange={(event) => setDealAmount(event.target.value)}
                />
              </div>,
            )}
            {field(
              'Close date',
              <input
                className={input}
                type="date"
                min={todayDateInput()}
                value={closeDate}
                onChange={(event) => setCloseDate(event.target.value)}
              />,
            )}
            {field(
              'Lead type',
              <select className={input}>
                <option>Select deal type</option>
                <option>New Business</option>
                <option>Existing Business</option>
              </select>,
            )}
            {field(
              'Priority',
              <select className={input}>
                <option>Select priority</option>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>,
            )}
            <div ref={contactRef} className="relative min-w-0 sm:col-span-2">
              {field(
                'Contact',
                <input
                  className={input}
                  placeholder={
                    contactsLoading ? 'Loading contacts...' : 'Search contacts'
                  }
                  value={contactSearch || contactLabel}
                  disabled={!selectedCompanyId}
                  onFocus={() => setContactOpen(true)}
                  onChange={(event) => {
                    setContactSearch(event.target.value);
                    setContactOpen(true);
                    setSelectedContactId('');
                  }}
                />,
              )}
              {selectedCompanyId && contactOpen ? (
                <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-48 overflow-y-auto rounded-lg border border-[#b8c5d1] bg-white p-1 shadow-xl">
                  {contactMatches.map((contact) => (
                    <button
                      className="block w-full rounded px-3 py-2 text-left text-sm hover:bg-[#f7f9fb]"
                      type="button"
                      key={contact.id}
                      onClick={() => {
                        setSelectedContactId(contact.id);
                        setContactSearch(
                          `${contact.firstName} ${contact.lastName ?? ''}`.trim(),
                        );
                        setContactOpen(false);
                      }}
                    >
                      <span className="block font-semibold text-[#213343]">
                        {`${contact.firstName} ${contact.lastName ?? ''}`.trim()}
                      </span>
                      {contact.email ? (
                        <span className="block text-xs text-[#718096]">
                          {contact.email}
                        </span>
                      ) : null}
                    </button>
                  ))}
                  {!contactMatches.length && !contactsLoading ? (
                    <p className="px-3 py-2 text-sm text-[#718096]">
                      {contactsError || 'No contacts for this company'}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
            <div className="min-w-0 sm:col-span-2">
              <h3 className="mb-1.5 text-sm font-bold">Add product</h3>
              <div
                className="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_130px_110px_auto]"
                ref={lineItemRef}
              >
                <div className="relative min-w-0">
                  <input
                    className={input}
                    placeholder="Search product or SKU"
                    value={productSearch}
                    onChange={(event) => {
                      setProductSearch(event.target.value);
                      setSelectedVariant(null);
                      setUnitPriceInput('');
                      setSuggestionsOpen(true);
                    }}
                    onFocus={() => setSuggestionsOpen(true)}
                  />
                  {suggestionsOpen && matches.length > 0 ? (
                    <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-64 overflow-y-auto rounded-lg border border-[#b8c5d1] bg-white p-1 shadow-xl">
                      {matches.map((product) => (
                        <div key={product.id}>
                          <p className="px-3 py-2 text-xs font-bold text-[#718096]">
                            {product.name} · {product.sku}
                          </p>
                          {(product.variants ?? []).map((variant) => (
                            <button
                              className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm hover:bg-[#f2f7fa]"
                              key={variant.id}
                              type="button"
                              onClick={() => {
                                const price =
                                  variant.price ??
                                  (variant.priceLabel
                                    ? Number(variant.priceLabel)
                                    : null);
                                setSelectedVariant({ product, variant });
                                setUnitPriceInput(
                                  price == null ? '' : String(price),
                                );
                                setProductSearch(
                                  `${product.name} · ${variant.sku}`,
                                );
                                setSuggestionsOpen(false);
                                setLineItemError('');
                              }}
                            >
                              <span>
                                {variant.sku}
                                {variant.pack ? ` · Pack ${variant.pack}` : ''}
                              </span>
                              <span className="font-semibold">
                                {variant.price == null && !variant.priceLabel ? (
                                  <span className="text-xs font-semibold text-[#b26a00]">
                                    Price not set
                                  </span>
                                ) : (
                                  money(
                                    variant.price ??
                                      Number(variant.priceLabel ?? 0),
                                  )
                                )}
                              </span>
                            </button>
                          ))}
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
                <input
                  aria-label="Unit price"
                  className={input}
                  min="0"
                  placeholder={`Unit price ${currencySymbol(dealCurrency)}`}
                  step="0.01"
                  type="number"
                  value={unitPriceInput}
                  onChange={(event) => {
                    setUnitPriceInput(event.target.value);
                    setLineItemError('');
                  }}
                />
                <input
                  aria-label="Quantity"
                  className={input}
                  min="1"
                  placeholder="Quantity"
                  type="number"
                  value={quantity}
                  onChange={(event) => setQuantity(event.target.value)}
                />
                <button
                  className="rounded-lg border border-[#b8c5d1] px-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={
                    !selectedVariant ||
                    !Number.isInteger(parsedQuantity) ||
                    parsedQuantity < 1 ||
                    !Number.isFinite(unitPrice) ||
                    unitPrice <= 0
                  }
                  onClick={addLineItem}
                  type="button"
                >
                  Add
                </button>
              </div>
              {selectedVariant ? (
                <p className="mt-2 text-sm text-[#516f90]">
                  {catalogPrice === null ? (
                    <span className="text-[#b26a00]">
                      No catalogue price for {selectedVariant.variant.sku} yet — enter a
                      unit price.{' '}
                    </span>
                  ) : null}
                  Amount: <strong>{money(lineTotal || 0)}</strong>
                </p>
              ) : null}
              {lineItemError ? (
                <p className="mt-2 text-sm text-red-600">{lineItemError}</p>
              ) : null}
              {lineItems.length > 0 ? (
                <div className="mt-2 max-h-24 divide-y overflow-y-auto rounded-lg border border-[#dbe4ed] [scrollbar-width:thin]">
                  {lineItems.map((item, index) => (
                    <div
                      className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
                      key={`${item.variantId}-${index}`}
                    >
                      <div>
                        <p className="font-semibold">{item.productName}</p>
                        <p className="text-xs text-[#718096]">
                          {item.variantSku} · {money(item.unitPrice)} ×{' '}
                          {item.quantity}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <strong>{money(item.total)}</strong>
                        <button
                          className="text-[#b42318]"
                          type="button"
                          onClick={() =>
                            setLineItems((current) =>
                              current.filter(
                                (_, itemIndex) => itemIndex !== index,
                              ),
                            )
                          }
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
              {lineItems.length > 0 ? (
                <p className="mt-2 text-right text-sm font-bold">
                  Line items total:{' '}
                  {money(
                    lineItems.reduce((total, item) => total + item.total, 0),
                  )}
                </p>
              ) : null}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-[#e1e7ed] bg-white px-4 py-3 sm:gap-3 sm:px-6 sm:py-4">
          <button
            className="rounded-full px-5 py-2.5 text-sm font-semibold"
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
          <button
            className="rounded-full bg-[#005c5f] px-5 py-2.5 text-sm font-bold text-white"
            disabled={submitting}
            type="submit"
          >
            {submitting ? 'Creating...' : 'Create'}
          </button>
          <button
            className="rounded-full border border-[#005c5f] px-5 py-2.5 text-sm font-bold text-[#005c5f]"
            disabled={submitting}
            onClick={async () => {
              if (submitting || !pipeline?.id || !stageId) return;
              if (closeDate && closeDate < todayDateInput()) {
                window.alert('Close date cannot be earlier than today.');
                return;
              }
              setSubmitting(true);
              try {
                if (!selectedCompanyId) {
                  setCompanyError(
                    'Please select a company before creating the deal.',
                  );
                  return;
                }
                await onCreate(
                  lineItems,
                  pipeline.id,
                  stageId,
                  selectedCompanyId,
                  closeDate,
                  true,
                );
              } finally {
                setSubmitting(false);
              }
            }}
            type="button"
          >
            Create and add another
          </button>
        </div>
      </form>
    </div>
  );
}

function ConfettiCelebration({ trigger }: { trigger: number }) {
  const [visible, setVisible] = useState(false);
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const particles = useMemo(
    () =>
      Array.from({ length: 72 }, (_, index) => ({
        id: index,
        startX: `${(index % 25) * 42 - 500 + ((index * 17) % 30)}px`,
        color: ['#ff6848', '#1683ff', '#f5b700', '#18a566', '#8b5cf6'][
          index % 5
        ],
        delay: `${(index % 9) * 45}ms`,
        duration: `${1350 + (index % 7) * 120}ms`,
        width: `${8 + (index % 5) * 1.5}px`,
        height: `${12 + (index % 5) * 2}px`,
        shape:
          index % 3 === 0
            ? '999px'
            : index % 3 === 1
              ? '2px'
              : '1px 4px 1px 4px',
      })),
    [],
  );
  useEffect(() => {
    if (!trigger || reducedMotion) return;
    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 2400);
    return () => window.clearTimeout(timer);
  }, [trigger, reducedMotion]);
  if (!visible || reducedMotion) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[200] h-0 overflow-visible"
    >
      <style>{`@keyframes deal-confetti-fall { 0% { transform: translate3d(var(--start-x), -24px, 0) rotate3d(0.2, 1, 0.1, 0deg) scale(0.65); opacity: 0; } 8% { opacity: 1; } 45% { transform: translate3d(calc(var(--start-x) + var(--drift-half)), 48vh, 0) rotate3d(0.2, 1, 0.1, var(--spin-half)) scale(1); } 100% { transform: translate3d(calc(var(--start-x) + var(--drift)), 104vh, 0) rotate3d(0.2, 1, 0.1, var(--spin)) scale(0.9); opacity: 0; } }`}</style>
      {particles.map((particle) => (
        <span
          key={`${trigger}-${particle.id}`}
          className="absolute left-1/2 top-0 block"
          style={{
            width: particle.width,
            height: particle.height,
            borderRadius: particle.shape,
            backgroundColor: particle.color,
            boxShadow: `0 0 1px ${particle.color}`,
            willChange: 'transform, opacity',
            animation: `deal-confetti-fall ${particle.duration} cubic-bezier(.18,.75,.35,1) ${particle.delay} forwards`,
            ['--start-x' as string]: particle.startX,
            ['--drift-half' as string]: `${((particle.id % 23) * 45 - 500) / 2}px`,
            ['--drift' as string]: `${(particle.id % 23) * 45 - 500}px`,
            ['--spin-half' as string]: `${180 + (particle.id % 5) * 90}deg`,
            ['--spin' as string]: `${540 + (particle.id % 7) * 180}deg`,
          }}
        />
      ))}
    </div>
  );
}

function DealsBoard({
  onCreateDeal,
  onCreateTask,
  onCreateNote,
  onCreateCall,
  onCreateEmail,
  onCreateMeeting,
  deals,
  onDealsChange,
  onDealUpdated,
  onDealWon,
  onEditDeal,
  stages: pipelineStages,
  userId,
}: {
  onCreateDeal: () => void;
  onCreateTask: (deal: Deal) => void;
  onCreateNote: (deal: Deal) => void;
  onCreateCall: (deal: Deal) => void;
  onCreateEmail: (deal: Deal) => void;
  onCreateMeeting: (deal: Deal) => void;
  deals: Deal[];
  onDealsChange: (deals: Deal[]) => void;
  onDealUpdated?: () => void | Promise<void>;
  onDealWon?: () => void;
  onEditDeal: (deal: Deal) => void;
  stages: PipelineStage[];
  userId?: string;
}) {
  const boardRef = useRef<HTMLDivElement>(null);
  const horizontalScrollRef = useRef<HTMLDivElement>(null);
  // Board headings can be renamed per person; the stage keeps its real name.
  const stageLabels = useStageLabels(userId);
  const [renamingStageId, setRenamingStageId] = useState('');
  const [renameDraft, setRenameDraft] = useState('');
  const [boardWidth, setBoardWidth] = useState({ content: 0, viewport: 0 });
  const [columnHeight, setColumnHeight] = useState(0);
  const [dropStage, setDropStage] = useState<string | null>(null);
  const showStrip = boardWidth.content > boardWidth.viewport;
  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const updateDimensions = () => {
      setBoardWidth({
        content: board.scrollWidth,
        viewport: board.clientWidth,
      });
      // The columns used a hand-tuned `100vh - 245px`, which left the sticky
      // stage header and totals bar off-screen whenever the toolbar above the
      // board was taller or shorter than that guess. Measuring where the board
      // actually starts keeps both bars on screen at any desktop size.
      // Measured from the document, not the viewport, so scrolling the page
      // does not make the columns resize under the pointer.
      const documentTop = board.getBoundingClientRect().top + window.scrollY;
      // Everything that still has to fit under the columns is measured rather
      // than guessed — the board's own bottom padding, the horizontal
      // scrollbar strip and the page frame's padding and border — so the board
      // ends exactly at the bottom of the window on any screen size. Measuring
      // the frame's height here instead would feed its own result back in: the
      // frame fills the viewport, so shorter columns would just grow the gap.
      const px = (element: Element, property: string) =>
        Number.parseFloat(getComputedStyle(element).getPropertyValue(property)) ||
        0;
      const strip = horizontalScrollRef.current;
      const stripSpace = strip
        ? strip.getBoundingClientRect().height + 4
        : BOARD_BOTTOM_GUTTER;
      const frame = board.closest('main');
      const frameSpace = frame
        ? px(frame, 'padding-bottom') + px(frame, 'border-bottom-width')
        : 0;
      const available =
        window.innerHeight -
        documentTop -
        px(board, 'padding-bottom') -
        stripSpace -
        frameSpace -
        2;
      setColumnHeight((current) => {
        const next = Math.max(MIN_COLUMN_HEIGHT, Math.round(available));
        return Math.abs(next - current) > 1 ? next : current;
      });
    };
    updateDimensions();
    const observer = new ResizeObserver(updateDimensions);
    observer.observe(board);
    // The toolbar above the board wraps on narrow windows, which moves the
    // board without resizing it, so the frame is watched as well.
    const frame = board.closest('main');
    if (frame) observer.observe(frame);
    if (horizontalScrollRef.current)
      observer.observe(horizontalScrollRef.current);
    window.addEventListener("resize", updateDimensions);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateDimensions);
    };
    // showStrip is a dependency because the scrollbar strip appearing or
    // disappearing changes how much room is left under the columns.
  }, [pipelineStages.length, deals.length, showStrip]);
  const autoScrollColumn = (element: HTMLElement, clientY: number) => {
    const bounds = element.getBoundingClientRect();
    const edge = Math.min(96, bounds.height * 0.25);
    const distanceFromTop = clientY - bounds.top;
    const distanceFromBottom = bounds.bottom - clientY;
    if (distanceFromTop < edge) {
      element.scrollTop -= Math.max(
        8,
        Math.round((edge - distanceFromTop) / 3),
      );
    } else if (distanceFromBottom < edge) {
      element.scrollTop += Math.max(
        8,
        Math.round((edge - distanceFromBottom) / 3),
      );
    }
  };
  const moveDeal = async (deal: Deal, stage: string, beforeId?: string) => {
    if (deal.stage === stage && !beforeId) return;
    const previous = deals;
    const without = deals.filter((item) => item.id !== deal.id);
    const targetItems = without.filter((item) => item.stage === stage);
    const insertionIndex = beforeId
      ? targetItems.findIndex((item) => item.id === beforeId)
      : targetItems.length;
    targetItems.splice(
      insertionIndex < 0 ? targetItems.length : insertionIndex,
      0,
      { ...deal, stage },
    );
    const reordered = [
      ...without.filter((item) => item.stage !== stage),
      ...targetItems,
    ];
    onDealsChange(reordered);
    try {
      const response = await fetch(`${API_URL}/deals/${deal.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage }),
      });
      if (!response.ok) throw new Error('Unable to move deal');
      void onDealUpdated?.();
      if (deal.stage !== 'Qualified' && stage === 'Qualified') onDealWon?.();
    } catch {
      onDealsChange(previous);
    }
  };
  return (
    <>
      {stageLabels.error ? (
        <p
          className="mb-2 rounded-md border border-[#f3c5ca] bg-[#fff3f3] px-3 py-2 text-xs font-semibold text-[#c52b3d]"
          role="alert"
        >
          {stageLabels.error}
        </p>
      ) : null}
      <div
        ref={boardRef}
        className="flex w-full min-w-0 max-w-full gap-3 overflow-x-auto overflow-y-hidden overscroll-x-contain pb-3 [scrollbar-width:none] [touch-action:pan-x] [&::-webkit-scrollbar]:hidden"
        onWheel={(event) => {
          // Trackpads emit horizontal gestures as deltaX. Handle only that
          // axis here; vertical wheel input must continue scrolling columns.
          if (event.deltaX !== 0) {
            event.currentTarget.scrollLeft += event.deltaX;
          }
        }}
        onScroll={(event) => {
          const scrollbar = horizontalScrollRef.current;
          if (scrollbar) scrollbar.scrollLeft = event.currentTarget.scrollLeft;
        }}
        onDragOver={(event) => {
          const board = boardRef.current;
          if (!board) return;
          const bounds = board.getBoundingClientRect();
          if (event.clientX < bounds.left + 90) board.scrollLeft -= 14;
          if (event.clientX > bounds.right - 90) board.scrollLeft += 14;
        }}
      >
        {pipelineStages.map((stage) => {
          const label = stage.name;
          const displayLabel = stageLabels.labelFor(stage.id, stage.name);
          // Keep the first default stage consistent with the plain headers used
          // by the other deal columns (older pipeline data may store it blue).
          const color =
            label === 'Appointment Scheduled'
              ? 'bg-transparent text-[#213343]'
              : stage.color || 'bg-[#eeeeee] text-[#333333]';
          const probability = stage.probability ?? 0;
          return (
            <div
              className={`relative flex w-[290px] min-w-[290px] shrink-0 flex-col overflow-y-auto overflow-x-hidden overscroll-contain rounded-xl bg-[#f4f4f4] px-2.5 transition ${dropStage === label ? 'ring-2 ring-[#1683ff] ring-offset-2' : ''}`}
              style={{
                height: columnHeight
                  ? `${columnHeight}px`
                  : `max(${MIN_COLUMN_HEIGHT}px, calc(100dvh - 245px))`,
              }}
              key={label}
              onDragEnter={() => setDropStage(label)}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node))
                  setDropStage(null);
              }}
              onDragOver={(event) => {
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
                setDropStage(label);
                autoScrollColumn(event.currentTarget, event.clientY);
              }}
              onDrop={(event) => {
                event.preventDefault();
                const deal = deals.find(
                  (item) => item.id === event.dataTransfer.getData('deal-id'),
                );
                if (deal) void moveDeal(deal, label);
                setDropStage(null);
              }}
            >
              <div className="sticky top-0 z-30 -mx-2.5 mb-2 flex min-h-[42px] shrink-0 items-center bg-[#f4f4f4] px-2.5 pb-2 pt-2.5 shadow-[0_2px_0_#f4f4f4]">
                {renamingStageId === stage.id ? (
                  <input
                    autoFocus
                    className="w-[190px] rounded-md border border-[#1683ff] px-2 py-1 text-sm font-bold text-[#213343] outline-none"
                    value={renameDraft}
                    maxLength={40}
                    aria-label={`Rename the ${label} board`}
                    onChange={(event) => setRenameDraft(event.target.value)}
                    onBlur={() => {
                      void stageLabels.rename(stage.id, renameDraft, stage.name);
                      setRenamingStageId('');
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        event.currentTarget.blur();
                      }
                      if (event.key === 'Escape') {
                        event.preventDefault();
                        setRenamingStageId('');
                      }
                    }}
                  />
                ) : (
                  <span
                    className={`inline-flex cursor-text select-none rounded-md px-3 py-1 text-sm font-bold ${color}`}
                    title={
                      displayLabel === stage.name
                        ? 'Double-click to rename this board for yourself'
                        : `Your name for "${stage.name}". Double-click to change it; clear it to restore the default.`
                    }
                    onDoubleClick={() => {
                      setRenameDraft(displayLabel);
                      setRenamingStageId(stage.id);
                    }}
                  >
                    {displayLabel}
                  </span>
                )}
                <span className="ml-3 text-sm font-semibold text-[#516f90]">
                  {deals.filter((deal) => deal.stage === label).length}
                </span>
              </div>
              {deals
                .filter((deal) => deal.stage === label)
                .map((deal) => (
                  <div
                    key={deal.id}
                    onDragEnter={(event) => {
                      event.stopPropagation();
                      const draggedId = event.dataTransfer.getData('deal-id');
                      if (draggedId && draggedId !== deal.id)
                        event.currentTarget.classList.add(
                          'border-t-2',
                          'border-[#1683ff]',
                        );
                    }}
                    onDragLeave={(event) => {
                      event.currentTarget.classList.remove(
                        'border-t-2',
                        'border-[#1683ff]',
                      );
                    }}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      event.currentTarget.classList.remove(
                        'border-t-2',
                        'border-[#1683ff]',
                      );
                      const dragged = deals.find(
                        (item) =>
                          item.id === event.dataTransfer.getData('deal-id'),
                      );
                      if (dragged) void moveDeal(dragged, label, deal.id);
                    }}
                  >
                    <DealCard
                      companyName={deal.company?.name ?? '--'}
                      ownerName={
                        deal.owner?.name ??
                        deal.company?.owner?.name ??
                        'No owner'
                      }
                      name={deal.name}
                      contactName={
                        deal.contact
                          ? `${deal.contact.firstName} ${deal.contact.lastName ?? ''}`.trim()
                          : null
                      }
                      amount={deal.amount}
                      currency={deal.currency}
                      createdAt={deal.createdAt}
                      closeDate={deal.closeDate}
                      meetings={deal.meetings ?? []}
                      tasks={deal.tasks ?? []}
                      onCreateTask={() => onCreateTask(deal)}
                      onCreateNote={() => onCreateNote(deal)}
                      onCreateCall={() => onCreateCall(deal)}
                      onCreateEmail={() => onCreateEmail(deal)}
                      onCreateMeeting={() => onCreateMeeting(deal)}
                      onDoubleClick={() => onEditDeal(deal)}
                      onDragStart={(event) => {
                        event.dataTransfer.setData('deal-id', deal.id);
                        const preview = event.currentTarget.cloneNode(
                          true,
                        ) as HTMLElement;
                        preview.style.position = 'fixed';
                        preview.style.top = '-1000px';
                        preview.style.width = `${event.currentTarget.offsetWidth}px`;
                        preview.style.opacity = '1';
                        preview.style.pointerEvents = 'none';
                        document.body.appendChild(preview);
                        event.dataTransfer.setDragImage(preview, 20, 20);
                        window.setTimeout(() => preview.remove(), 0);
                      }}
                    />
                  </div>
                ))}
              <button
                className="mt-3 w-full rounded-full border border-[#8d8d8d] bg-white py-2 text-sm font-medium text-[#213343] hover:bg-[#f7f9fb]"
                onClick={onCreateDeal}
                type="button"
              >
                + Deal
              </button>
              {/* Full-bleed and padded, so no card can show through above or
                  below the totals while the column scrolls. */}
              <div className="sticky bottom-0 z-20 -mx-2.5 mt-auto bg-[#f4f4f4] px-2.5 pb-2.5 pt-3">
                <DealColumnFooter
                  deals={deals.filter((deal) => deal.stage === label)}
                  probability={probability}
                />
              </div>
            </div>
          );
        })}
      </div>
      {showStrip ? (
        <div
          ref={horizontalScrollRef}
          className="sticky bottom-0 z-40 mt-1 w-full min-w-0 max-w-full overflow-x-auto overflow-y-hidden rounded bg-white/95 shadow-[0_-2px_6px_rgba(33,51,67,0.12)] [scrollbar-gutter:stable]"
          aria-label="Scroll deal board horizontally"
          onScroll={(event) => {
            const board = boardRef.current;
            if (board) board.scrollLeft = event.currentTarget.scrollLeft;
          }}
        >
          <div
            aria-hidden="true"
            style={{ width: `${boardWidth.content}px`, height: 1 }}
          />
        </div>
      ) : null}
    </>
  );
}

const pipelineStageColors = [
  'bg-[#171717] text-white',
  'bg-[#b4002b] text-white',
  'bg-[#c83a00] text-white',
  'bg-[#f5b82e] text-[#171717]',
  'bg-[#00843d] text-white',
  'bg-[#007f7f] text-white',
  'bg-[#0b6fd3] text-white',
  'bg-[#7b4de3] text-white',
  'bg-[#d00082] text-white',
  'bg-[#eeeeee] text-[#333333]',
  'bg-[#f8d8d5] text-[#8f1d1d]',
  'bg-[#f8d6c8] text-[#8f341d]',
  'bg-[#faecc7] text-[#7a5b16]',
  'bg-[#d9efdf] text-[#1e6b35]',
  'bg-[#c8f1f0] text-[#176c6d]',
  'bg-[#cfe5f3] text-[#255a7a]',
  'bg-[#dedcf5] text-[#4c4285]',
  'bg-[#f6d6e5] text-[#8d3e65]',
];

function PipelineManager({
  pipelines,
  onChange,
  onClose,
}: {
  pipelines: Pipeline[];
  onChange: (pipelines: Pipeline[]) => void;
  onClose: () => void;
}) {
  const [selectedId, setSelectedId] = useState(pipelines[0]?.id ?? '');
  const [pipelineName, setPipelineName] = useState('');
  const [stageName, setStageName] = useState('');
  const [stageDescription, setStageDescription] = useState('');
  const [stageColor, setStageColor] = useState(pipelineStageColors[0]);
  const [editingStageId, setEditingStageId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const selected = (Array.isArray(pipelines) ? pipelines : []).find(
    (item) => item.id === selectedId,
  );
  const selectedStages = Array.isArray(selected?.stages) ? selected.stages : [];
  const refresh = async () => {
    const response = await fetch(`${API_URL}/pipelines`);
    if (response.ok) {
      const payload = (await response.json()) as unknown;
      const next = Array.isArray(payload)
        ? (payload as Pipeline[])
        : Array.isArray((payload as { data?: unknown })?.data)
          ? (payload as { data: Pipeline[] }).data
          : [];
      onChange(next);
    }
  };
  const save = async (request: () => Promise<Response>) => {
    if (saving) return;
    setSaving(true);
    setError('');
    try {
      const response = await request();
      if (!response.ok) throw new Error(await response.text());
      await refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to save changes',
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
      role="dialog"
      aria-modal="true"
    >
      <section className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#e1e7ed] px-6 py-4">
          <h2 className="text-xl font-semibold">Manage pipelines</h2>
          <button type="button" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="grid gap-6 p-6 md:grid-cols-[220px_1fr]">
          <div>
            <p className="mb-2 text-sm font-bold">Pipelines</p>
            <div className="space-y-1">
              {pipelines.map((pipeline) => (
                <button
                  key={pipeline.id}
                  className={`w-full rounded-md px-3 py-2 text-left text-sm ${selectedId === pipeline.id ? 'bg-[#e8f6f7] font-bold text-[#006b70]' : 'hover:bg-[#f7f9fb]'}`}
                  type="button"
                  onClick={() => setSelectedId(pipeline.id)}
                >
                  {pipeline.name}
                </button>
              ))}
            </div>
            <div className="mt-4 flex gap-2">
              <input
                className="h-9 min-w-0 flex-1 rounded-md border px-2 text-sm"
                placeholder="New pipeline"
                value={pipelineName}
                onChange={(event) => setPipelineName(event.target.value)}
              />
              <button
                className="rounded-md bg-[#006b70] px-3 text-white disabled:opacity-50"
                disabled={saving || !pipelineName.trim()}
                type="button"
                onClick={() =>
                  void save(async () => {
                    const response = await fetch(`${API_URL}/pipelines`, {
                      method: 'POST',
                      headers: createHeaders(createIdempotencyKey()),
                      body: JSON.stringify({ name: pipelineName.trim() }),
                    });
                    if (response.ok) {
                      setPipelineName('');
                      const created = (await response
                        .clone()
                        .json()) as Pipeline;
                      setSelectedId(created.id);
                    }
                    return response;
                  })
                }
              >
                Add
              </button>
            </div>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-bold">
                Stages {selected ? `for ${selected.name}` : ''}
              </p>
              {selected ? (
                <button
                  className="text-xs font-semibold text-[#006b70]"
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    const name = window.prompt('Pipeline name', selected.name);
                    if (name?.trim())
                      void save(() =>
                        fetch(`${API_URL}/pipelines/${selected.id}`, {
                          method: 'PATCH',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ name: name.trim() }),
                        }),
                      );
                  }}
                >
                  Rename
                </button>
              ) : null}
            </div>
            {selected ? (
              <div className="space-y-2">
                {selectedStages.map((stage, index) => (
                  <div
                    className="flex items-center gap-2 rounded-lg border p-2"
                    key={stage.id}
                  >
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-semibold ${stage.color || 'bg-[#eeeeee] text-[#333333]'}`}
                    >
                      {stage.name}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-xs text-[#516f90]">
                      {stage.description || 'No description'}
                    </span>
                    <button
                      className="text-xs font-semibold text-[#006b70]"
                      type="button"
                      disabled={saving}
                      onClick={() => {
                        setEditingStageId(stage.id);
                        setStageName(stage.name);
                        setStageDescription(stage.description || '');
                        setStageColor(stage.color || pipelineStageColors[0]);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      className="text-xs"
                      type="button"
                      disabled={saving || index === 0}
                      onClick={() =>
                        void save(() =>
                          fetch(
                            `${API_URL}/pipelines/${selected.id}/stages/${stage.id}`,
                            {
                              method: 'PATCH',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ order: index - 1 }),
                            },
                          ),
                        )
                      }
                    >
                      ↑
                    </button>
                    <button
                      className="text-xs"
                      type="button"
                      disabled={saving || index === selectedStages.length - 1}
                      onClick={() =>
                        void save(() =>
                          fetch(
                            `${API_URL}/pipelines/${selected.id}/stages/${stage.id}`,
                            {
                              method: 'PATCH',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ order: index + 1 }),
                            },
                          ),
                        )
                      }
                    >
                      ↓
                    </button>
                    <button
                      className="text-xs font-semibold text-[#b42318]"
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        void save(() =>
                          fetch(
                            `${API_URL}/pipelines/${selected.id}/stages/${stage.id}`,
                            {
                              method: 'DELETE',
                              headers: { 'Content-Type': 'application/json' },
                            },
                          ),
                        )
                      }
                    >
                      Delete
                    </button>
                  </div>
                ))}
                <div className="mt-4 rounded-xl border border-[#dbe4ed] p-4">
                  <p className="mb-3 font-bold">
                    {editingStageId ? 'Edit stage' : 'Add stage'}
                  </p>
                  <div className="grid gap-3">
                    <input
                      className="h-10 rounded-md border px-3"
                      placeholder="Stage name"
                      value={stageName}
                      onChange={(event) => setStageName(event.target.value)}
                    />
                    <textarea
                      className="rounded-md border px-3 py-2"
                      placeholder="Stage description"
                      value={stageDescription}
                      onChange={(event) =>
                        setStageDescription(event.target.value)
                      }
                    />
                    <div className="grid grid-cols-9 gap-2">
                      {pipelineStageColors.map((color) => (
                        <button
                          key={color}
                          className={`h-8 w-8 rounded-full border border-[#cbd5e1] ${color} ${stageColor === color ? 'ring-2 ring-[#1683ff] ring-offset-2' : ''}`}
                          type="button"
                          aria-label={`Use ${color} color`}
                          onClick={() => setStageColor(color)}
                        />
                      ))}
                    </div>
                    <button
                      className="w-fit rounded-md bg-[#006b70] px-4 py-2 font-semibold text-white disabled:opacity-50"
                      disabled={saving || !stageName.trim()}
                      type="button"
                      onClick={() =>
                        void save(async () => {
                          const response = await fetch(
                            `${API_URL}/pipelines/${selected.id}/stages${editingStageId ? `/${editingStageId}` : ''}`,
                            {
                              method: editingStageId ? 'PATCH' : 'POST',
                              headers: createHeaders(createIdempotencyKey()),
                              body: JSON.stringify({
                                name: stageName.trim(),
                                description: stageDescription,
                                color: stageColor,
                                order: editingStageId
                                  ? (selectedStages.find(
                                      (item) => item.id === editingStageId,
                                    )?.order ?? 0)
                                  : selectedStages.length,
                              }),
                            },
                          );
                          if (response.ok) {
                            setStageName('');
                            setStageDescription('');
                            setEditingStageId(null);
                          }
                          return response;
                        })
                      }
                    >
                      {editingStageId ? 'Save' : 'Save stage'}
                    </button>
                    {editingStageId ? (
                      <button
                        className="ml-2 rounded-md border px-4 py-2"
                        type="button"
                        onClick={() => {
                          setEditingStageId(null);
                          setStageName('');
                          setStageDescription('');
                          setStageColor(pipelineStageColors[0]);
                        }}
                      >
                        Cancel
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-[#516f90]">
                Create or select a pipeline to manage its stages.
              </p>
            )}
            {error ? (
              <p className="mt-3 rounded-md bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            ) : null}
          </div>
        </div>
        <div className="flex justify-end border-t border-[#e1e7ed] px-6 py-4">
          <button
            className="rounded-md border px-4 py-2"
            type="button"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </section>
    </div>
  );
}

function DealsEmptyState({ onCreateDeal }: { onCreateDeal: () => void }) {
  return (
    <section className="relative mb-4 overflow-hidden rounded-xl border border-[#f3d8cb] bg-[#fffaf7] px-5 py-12 text-center">
      <div className="pointer-events-none absolute -bottom-28 -left-16 h-64 w-64 rounded-full border-[70px] border-[#fff1eb]" />
      <div className="pointer-events-none absolute -bottom-28 -right-16 h-64 w-64 rounded-full border-[70px] border-[#fff1eb]" />
      <Image
        className="mx-auto object-contain"
        src="/Omsons Logo.png"
        alt="Omsons logo"
        width={180}
        height={120}
        priority
      />
      <h2 className="mt-5 text-2xl font-bold text-[#111827]">
        Build a winning sales process
      </h2>
      <p className="mx-auto mt-2 max-w-xl text-base leading-7 text-[#516f90]">
        Use Deals to track opportunities across your custom sales pipeline and
        report on your revenue.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          className="rounded-full bg-[#005c5f] px-8 py-3 text-sm font-bold text-white"
          onClick={onCreateDeal}
          type="button"
        >
          Add deal
        </button>
        <button className="rounded-full border border-[#9fb3c8] bg-white px-8 py-3 text-sm font-bold">
          Import data from a file
        </button>
      </div>
    </section>
  );
}

function DealColumnFooter({
  deals,
  probability,
}: {
  deals: Deal[];
  probability: number;
}) {
  // Leads can be agreed in different currencies, so each currency is totalled
  // on its own and the figures are shown side by side. Nothing is converted.
  const totals = sumByCurrency(deals);
  const totalAmount = formatTotals(totals);
  const weightedAmount = formatTotals(scaleTotals(totals, probability / 100));

  return (
    <div className="rounded-b-[22px] border-t border-[#c9c9c9] bg-[#e9e9e9] px-2 pb-1.5 pt-1 text-[12.5px] leading-5 text-[#202020]">
      {/* Each line is kept to one row: a very large total is clipped with an
          ellipsis (full value in the tooltip) instead of pushing the footer
          onto a third line and overflowing the column. */}
      <div
        className="truncate whitespace-nowrap"
        title={`${totalAmount} | Total amount`}
      >
        <strong>{totalAmount}</strong> | Total amount
      </div>
      <div
        className="truncate whitespace-nowrap"
        title={`${weightedAmount} (${probability}%) | Weighted amount`}
      >
        <strong>{weightedAmount}</strong> ({probability}%) | Weighted
        amount{' '}
        <Info
          className="inline-block h-3.5 w-3.5 align-[-2px] text-[#666]"
          aria-label="Weighted amount information"
        />
        <strong className="sr-only">{weightedAmount}</strong>
      </div>
    </div>
  );
}

function DealFieldTooltip({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="group/field relative flex" title={label}>
      {children}
      <div className="pointer-events-none invisible absolute bottom-[calc(100%+10px)] left-1/2 z-[1000] box-border w-max max-w-[min(280px,calc(100vw-24px))] -translate-x-1/2 translate-y-1 whitespace-normal rounded-lg bg-[#141414] px-3 py-2 text-left font-[Arial,sans-serif] text-sm font-normal leading-[1.4] text-[#f5f5f5] opacity-0 shadow-xl transition-[opacity,transform,visibility] duration-150 group-hover/field:visible group-hover/field:translate-y-0 group-hover/field:opacity-100 group-focus-within/field:visible group-focus-within/field:translate-y-0 group-focus-within/field:opacity-100">
        {label}
        <span className="absolute left-1/2 top-full -translate-x-1/2 border-x-[9px] border-t-[9px] border-x-transparent border-t-[#141414]" />
      </div>
    </div>
  );
}

function DealEditModal({ deal, pipelines, companies, onClose, onSaved }: { deal: Deal; pipelines: Pipeline[]; companies: CompanyOption[]; onClose: () => void; onSaved: () => Promise<void> }) {
  const [form, setForm] = useState({ name: deal.name, amount: deal.amount == null ? '' : String(deal.amount), currency: deal.currency || DEFAULT_CURRENCY, companyId: deal.company?.id ?? '', contactId: deal.contact?.id ?? '', stage: deal.stage, closeDate: deal.closeDate ? deal.closeDate.slice(0, 10) : '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [contacts, setContacts] = useState<ContactOption[]>([]);
  const [contactsLoading, setContactsLoading] = useState(false);
  // The contact list follows the company on the lead: a contact belongs to one
  // account, so offering the whole address book here invites a wrong pairing.
  const companyId = form.companyId;
  useEffect(() => {
    if (!companyId) {
      setContacts([]);
      return;
    }
    let cancelled = false;
    setContactsLoading(true);
    void fetch(
      `${API_URL}/contacts?companyId=${encodeURIComponent(companyId)}&limit=100`,
    )
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        if (!response.ok) throw new Error('Unable to load contacts');
        return payload;
      })
      .then((payload: unknown) => {
        if (cancelled) return;
        const records = Array.isArray(payload)
          ? payload
          : (payload as { data?: unknown })?.data;
        const list = Array.isArray(records) ? (records as ContactOption[]) : [];
        setContacts(list);
        // A contact carried over from another company cannot stay selected.
        setForm((current) =>
          current.contactId &&
          !list.some((contact) => contact.id === current.contactId)
            ? { ...current, contactId: '' }
            : current,
        );
      })
      .catch(() => {
        if (!cancelled) setContacts([]);
      })
      .finally(() => {
        if (!cancelled) setContactsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [companyId]);
  const stages = pipelines.flatMap((pipeline) => pipeline.stages ?? []).filter((stage, index, list) => list.findIndex((item) => item.name === stage.name) === index);
  const update = (field: keyof typeof form, value: string) => setForm((current) => ({ ...current, [field]: value }));
  const submit = async (event: React.FormEvent) => { event.preventDefault(); setSaving(true); setError(''); try { const response = await fetch(`${API_URL}/deals/${deal.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: form.name.trim(), amount: form.amount === '' ? null : Number(form.amount), currency: form.currency, companyId: form.companyId || null, contactId: form.contactId || null, stage: form.stage, closeDate: form.closeDate || null }) }); if (!response.ok) throw new Error(await response.text() || 'Unable to update lead'); await onSaved(); } catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to update lead'); } finally { setSaving(false); } };
  const input = 'mt-1 w-full rounded-md border border-[#cbd6e2] px-3 py-2 text-sm';
  return <div className="fixed inset-0 z-[100] grid place-items-center bg-black/30 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><form className="w-full max-w-xl rounded-xl bg-white p-6 shadow-2xl" onSubmit={submit} onMouseDown={(event) => event.stopPropagation()}><div className="flex items-center justify-between"><h2 className="text-xl font-bold">Edit lead</h2><button type="button" onClick={onClose}><X className="h-5 w-5" /></button></div><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold sm:col-span-2">Lead name<input className={input} required value={form.name} onChange={(event) => update('name', event.target.value)} /></label><label className="text-sm font-semibold">Currency<select className={input} value={form.currency} onChange={(event) => update('currency', event.target.value)}>{MAJOR_CURRENCIES.map((entry) => <option key={entry.code} value={entry.code}>{currencyOptionLabel(entry)}</option>)}</select></label><label className="text-sm font-semibold">Amount<input className={input} type="number" min="0" value={form.amount} onChange={(event) => update('amount', event.target.value)} /></label><label className="text-sm font-semibold">Close date<input className={input} type="date" value={form.closeDate} onChange={(event) => update('closeDate', event.target.value)} /></label><label className="text-sm font-semibold">Company<select className={input} value={form.companyId} onChange={(event) => update('companyId', event.target.value)}><option value="">No company</option>{companies.map((company) => <option key={company.id} value={company.id}>{company.name}</option>)}</select></label><label className="text-sm font-semibold">Contact<select className={input} value={form.contactId} disabled={!form.companyId || contactsLoading} onChange={(event) => update('contactId', event.target.value)}><option value="">{!form.companyId ? 'Select a company first' : contactsLoading ? 'Loading contacts...' : contacts.length ? 'No contact' : 'No contacts for this company'}</option>{contacts.map((contact) => <option key={contact.id} value={contact.id}>{`${contact.firstName} ${contact.lastName ?? ''}`.trim()}{contact.email ? ` - ${contact.email}` : ''}</option>)}</select></label><label className="text-sm font-semibold sm:col-span-2">Stage<select className={input} value={form.stage} onChange={(event) => update('stage', event.target.value)}>{stages.length ? stages.map((stage) => <option key={stage.name} value={stage.name}>{stage.name}</option>) : <option value={form.stage}>{form.stage}</option>}</select></label></div>{error ? <p className="mt-4 rounded bg-red-50 p-2 text-sm text-red-700">{error}</p> : null}<div className="mt-6 flex justify-end gap-2"><button className="rounded-md border px-4 py-2" type="button" onClick={onClose}>Cancel</button><button className="rounded-md bg-[#006b70] px-5 py-2 font-semibold text-white disabled:opacity-60" disabled={saving} type="submit">{saving ? 'Saving...' : 'Save changes'}</button></div></form></div>;
}

function DealCard({
  companyName,
  ownerName,
  name,
  contactName,
  amount,
  currency,
  createdAt,
  closeDate,
  meetings,
  tasks,
  onDragStart,
  onCreateTask,
  onCreateNote,
  onCreateCall,
  onCreateEmail,
  onCreateMeeting,
  onDoubleClick,
}: {
  companyName: string;
  ownerName: string;
  name: string;
  contactName?: string | null;
  amount?: number | null;
  currency?: string | null;
  createdAt?: string | null;
  closeDate?: string | null;
  meetings: NonNullable<Deal['meetings']>;
  tasks: NonNullable<Deal['tasks']>;
  onDragStart: (event: React.DragEvent<HTMLElement>) => void;
  onCreateTask: () => void;
  onCreateNote: () => void;
  onCreateCall: () => void;
  onCreateEmail: () => void;
  onCreateMeeting: () => void;
  onDoubleClick: () => void;
}) {
  const [activityOpen, setActivityOpen] = useState(false);
  const [activityPosition, setActivityPosition] = useState({
    left: 12,
    top: 12,
  });
  const cardRef = useRef<HTMLElement>(null);
  const activityButtonRef = useRef<HTMLButtonElement>(null);
  const openActivityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeActivityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelActivityOpen = () => {
    if (openActivityTimer.current) clearTimeout(openActivityTimer.current);
    openActivityTimer.current = null;
  };
  const cancelActivityClose = () => {
    if (closeActivityTimer.current) clearTimeout(closeActivityTimer.current);
    closeActivityTimer.current = null;
  };
  const closeActivitySoon = (delay = 350) => {
    cancelActivityOpen();
    cancelActivityClose();
    closeActivityTimer.current = setTimeout(
      () => setActivityOpen(false),
      delay,
    );
  };
  useEffect(
    () => () => {
      if (openActivityTimer.current) clearTimeout(openActivityTimer.current);
      if (closeActivityTimer.current) clearTimeout(closeActivityTimer.current);
    },
    [],
  );
  const showActivity = () => {
    cancelActivityOpen();
    cancelActivityClose();
    const rect = activityButtonRef.current?.getBoundingClientRect();
    const card = cardRef.current?.getBoundingClientRect();
    if (rect && card && typeof window !== 'undefined') {
      const panelWidth = Math.min(720, window.innerWidth - 24);
      const panelHeight = Math.min(
        meetings.length || tasks.length ? 390 : 220,
        window.innerHeight - 24,
      );
      const left =
        window.innerWidth - card.right + 8 >= panelWidth
          ? card.right - 8
          : card.left - 8 >= panelWidth
            ? card.left - panelWidth + 8
            : Math.max(
                12,
                Math.min(
                  card.right - panelWidth,
                  window.innerWidth - panelWidth - 12,
                ),
              );
      const top = Math.max(
        12,
        Math.min(rect.top - 40, window.innerHeight - panelHeight - 12),
      );
      setActivityPosition({ left, top });
    }
    setActivityOpen(true);
  };
  const scheduleActivityOpen = () => {
    cancelActivityClose();
    if (activityOpen || openActivityTimer.current) return;
    openActivityTimer.current = setTimeout(showActivity, 300);
  };
  const activityItems = [
    ...meetings.map((meeting) => ({
      id: `meeting-${meeting.id}`,
      title: meeting.name,
      kind: 'Meeting' as const,
      date: meeting.activityAt,
      dateLabel: 'Scheduled',
      completed: false,
      status: meeting.outcome,
      detail: meeting.type,
      description: null,
      priority: null,
      owner: meeting.owner?.name,
    })),
    ...tasks.map((task) => ({
      id: `task-${task.id}`,
      title: task.title,
      kind: 'Task' as const,
      completed: task.status === 'COMPLETED' || Boolean(task.doneAt),
      date:
        task.status === 'COMPLETED' || task.doneAt
          ? (task.doneAt ?? task.dueAt)
          : task.dueAt,
      dateLabel:
        task.status === 'COMPLETED' || task.doneAt ? 'Completed' : 'Due',
      status: task.status,
      detail: task.taskType,
      description: task.notes,
      priority: task.priority,
      owner: task.assignee?.name,
    })),
  ];
  const pastActivities = activityItems
    .filter(
      (activity) =>
        activity.completed ||
        (activity.date !== null &&
          new Date(activity.date).getTime() <= Date.now()),
    )
    .sort(
      (a, b) =>
        new Date(b.date ?? 0).getTime() - new Date(a.date ?? 0).getTime(),
    );
  const upcomingActivities = activityItems
    .filter(
      (activity) =>
        !activity.completed &&
        (activity.date === null ||
          new Date(activity.date).getTime() > Date.now()),
    )
    .sort(
      (a, b) =>
        (a.date ? new Date(a.date).getTime() : Number.MAX_SAFE_INTEGER) -
        (b.date ? new Date(b.date).getTime() : Number.MAX_SAFE_INTEGER),
    );
  const formatDate = (value?: string | null) =>
    value && !Number.isNaN(new Date(value).getTime())
      ? new Date(value).toLocaleDateString('en-IN')
      : '—';
  const createdDate = formatDate(createdAt);
  const closingDate = formatDate(closeDate);
  const activityAge =
    createdAt && !Number.isNaN(new Date(createdAt).getTime())
      ? Math.max(
          0,
          Math.floor((Date.now() - new Date(createdAt).getTime()) / 86_400_000),
        )
      : null;
  return (
    <article
      ref={cardRef}
      className="group relative mt-2 cursor-grab rounded-xl border-2 border-[#4da3ff] bg-[#e8f6ff] p-2.5 text-xs text-[#213343] shadow-sm transition hover:border-[#1683ff] active:cursor-grabbing [&>p:nth-of-type(n+2)]:hidden"
      draggable
      onDragStart={onDragStart}
      onDoubleClick={onDoubleClick}
    >
      <h3
        className="truncate text-sm font-bold text-[#006b70]"
        title={companyName}
      >
        {companyName}
      </h3>
      <p
        className="mt-1 truncate text-sm font-semibold text-[#213343]"
        title={name}
      >
        {name}
      </p>
      <DealFieldTooltip label={`Create Date: ${createdDate}`}>
        <p className="mt-3 flex items-center gap-2">
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          {createdDate}
        </p>
      </DealFieldTooltip>
      <DealFieldTooltip label={`Close Date: ${closingDate}`}>
        <p className="mt-2 flex items-center gap-2">
          <CalendarCheck className="h-4 w-4" aria-hidden="true" />
          {closingDate}
        </p>
      </DealFieldTooltip>
      <DealFieldTooltip
        label={`Amount: ${amount == null ? 'Not set' : formatMoney(amount, currency)} `}
      >
        <p className="mt-2 flex items-center gap-2">
          <Coins className="h-4 w-4" aria-hidden="true" />
          {amount == null ? '—' : formatMoney(amount, currency, { decimals: 0 })}
        </p>
      </DealFieldTooltip>
      <DealFieldTooltip label={`Lead owner: ${ownerName}`}>
        <p className="mt-2 flex items-center gap-2">
          <UserRound className="h-4 w-4" aria-hidden="true" />
          {ownerName}
        </p>
      </DealFieldTooltip>
      {contactName ? (
        <DealFieldTooltip label={`Contact: ${contactName}`}>
          <p className="mt-3 flex items-center gap-2 border-b border-[#b9d2df] pb-3 font-medium text-[#006b70]">
            <ContactRound className="h-4 w-4" aria-hidden="true" />
            <span className="truncate">{contactName}</span>
          </p>
        </DealFieldTooltip>
      ) : null}
      <div className="relative mt-2 flex items-center justify-between border-t border-[#b9d2df] pt-2">
        <span className="flex items-center gap-3">
          <button
            className="grid h-7 w-7 place-items-center rounded p-1 text-[#213343] hover:bg-white"
            aria-label="Create note"
            onClick={onCreateNote}
            type="button"
          >
            <StickyNote className="h-4 w-4" />
          </button>
          <button
            className="grid h-7 w-7 place-items-center rounded p-1 text-[#213343] hover:bg-white"
            aria-label="Create task"
            onClick={onCreateTask}
            type="button"
          >
            <ListChecks className="h-4 w-4" />
          </button>
        </span>
        <div
          onMouseEnter={scheduleActivityOpen}
          onMouseLeave={() => closeActivitySoon()}
        >
          <button
            ref={activityButtonRef}
            className="flex items-center gap-2 rounded-lg border border-[#8d8d8d] bg-[#f7f7f7] px-3 py-1 text-sm text-[#4b4b4b]"
            type="button"
            aria-expanded={activityOpen}
            onFocus={showActivity}
          >
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            <span className="border-l border-[#b8b8b8] pl-2">
              {(upcomingActivities[0]?.date ?? pastActivities[0]?.date)
                ? new Date(
                    (upcomingActivities[0]?.date ?? pastActivities[0]?.date)!,
                  ).toLocaleDateString('en-IN')
                : activityItems.length
                  ? 'Activity'
                  : 'No activity'}
            </span>
            <Info className="h-4 w-4" aria-hidden="true" />
          </button>
          {activityOpen ? (
            <div
              className="fixed z-[120] grid max-h-[min(390px,calc(100dvh-24px))] w-[min(720px,calc(100vw-24px))] grid-cols-2 overflow-hidden rounded-2xl border border-[#d1d5db] bg-white text-sm shadow-2xl"
              style={{ left: activityPosition.left, top: activityPosition.top }}
              onMouseEnter={cancelActivityClose}
              onMouseLeave={(event) => {
                event.stopPropagation();
                closeActivitySoon(100);
              }}
            >
              <section className="min-h-0 overflow-y-auto border-r p-5">
                <h4 className="text-base font-bold">Previous activity</h4>
                {pastActivities.length ? (
                  <ul className="mt-4 space-y-4">
                    {pastActivities.map((activity) => (
                      <li
                        key={activity.id}
                        className="border-b border-[#e6eaf0] pb-3 last:border-0"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold">{activity.title}</p>
                          <span className="shrink-0 rounded-full bg-[#f2f5f8] px-2 py-0.5 text-xs text-[#52606d]">
                            {activity.kind}
                          </span>
                        </div>
                        <p className="mt-1 text-[#667085]">
                          {activity.date
                            ? new Date(activity.date).toLocaleString('en-IN', {
                                dateStyle: 'medium',
                                timeStyle: 'short',
                              })
                            : 'No due date'}
                        </p>
                        {activity.date ? (
                          <p className="mt-1 text-xs text-[#667085]">
                            {activity.dateLabel}
                          </p>
                        ) : null}
                        {activity.detail ? (
                          <p className="mt-1 text-[#52606d]">
                            {activity.kind === 'Task'
                              ? 'Task type'
                              : 'Meeting type'}
                            :{' '}
                            {activity.detail.replaceAll('_', ' ').toLowerCase()}
                          </p>
                        ) : null}
                        {activity.priority ? (
                          <p className="mt-1 text-[#52606d]">
                            Priority: {activity.priority.toLowerCase()}
                          </p>
                        ) : null}
                        {activity.description ? (
                          <p className="mt-1 whitespace-pre-wrap text-[#52606d]">
                            Notes: {activity.description}
                          </p>
                        ) : null}
                        {activity.status ? (
                          <p className="mt-1 text-[#52606d]">
                            {activity.kind === 'Task' ? 'Status' : 'Outcome'}:{' '}
                            {activity.kind === 'Task' &&
                            !activity.completed &&
                            activity.date &&
                            new Date(activity.date).getTime() < Date.now()
                              ? 'Overdue'
                              : activity.status
                                  .replaceAll('_', ' ')
                                  .toLowerCase()}
                          </p>
                        ) : null}
                        {activity.owner ? (
                          <p className="mt-1 text-[#52606d]">
                            {activity.kind === 'Task' ? 'Assignee' : 'Owner'}:{' '}
                            {activity.owner}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-[#667085]">
                    No previous activity linked to this deal.
                  </p>
                )}
              </section>
              <section className="min-h-0 overflow-y-auto p-5">
                <h4 className="text-lg font-bold">
                  {upcomingActivities.length
                    ? 'Upcoming activity'
                    : 'No upcoming activity'}
                </h4>
                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    {
                      label: 'Add note',
                      Icon: FilePenLine,
                      onClick: onCreateNote,
                      disabled: !companyName || companyName === '--',
                    },
                    {
                      label: 'Log email',
                      Icon: Mail,
                      onClick: onCreateEmail,
                      disabled: !contactName,
                    },
                    {
                      label: 'Log call',
                      Icon: PhoneCall,
                      onClick: onCreateCall,
                      disabled: !contactName,
                    },
                    {
                      label: 'Create task',
                      Icon: ListChecks,
                      onClick: onCreateTask,
                      disabled: !companyName || companyName === '--',
                    },
                    {
                      label: 'Schedule meeting',
                      Icon: CalendarPlus,
                      onClick: onCreateMeeting,
                      disabled: !companyName || companyName === '--',
                    },
                  ].map(({ label, Icon, onClick, disabled }) => (
                    <button
                      key={label}
                      type="button"
                      aria-label={label}
                      title={
                        disabled &&
                        (label === 'Log email' || label === 'Log call')
                          ? 'Associate a contact with this deal first'
                          : label
                      }
                      disabled={disabled}
                      onClick={onClick}
                      className="grid h-10 w-10 place-items-center rounded-full border border-[#d1d5db] text-[#344054] transition hover:border-[#ff5c35] hover:bg-[#fff4ef] hover:text-[#d94720] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5c35] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ))}
                </div>
                {upcomingActivities.length ? (
                  <ul className="mt-4 space-y-4">
                    {upcomingActivities.map((activity) => (
                      <li
                        key={activity.id}
                        className="border-b border-[#e6eaf0] pb-3 last:border-0"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold">{activity.title}</p>
                          <span className="shrink-0 rounded-full bg-[#f2f5f8] px-2 py-0.5 text-xs text-[#52606d]">
                            {activity.kind}
                          </span>
                        </div>
                        <p className="mt-1 text-[#667085]">
                          {activity.date
                            ? new Date(activity.date).toLocaleString('en-IN', {
                                dateStyle: 'medium',
                                timeStyle: 'short',
                              })
                            : 'No due date'}
                        </p>
                        {activity.date ? (
                          <p className="mt-1 text-xs text-[#667085]">
                            {activity.dateLabel}
                          </p>
                        ) : null}
                        {activity.detail ? (
                          <p className="mt-1 text-[#52606d]">
                            {activity.kind === 'Task'
                              ? 'Task type'
                              : 'Meeting type'}
                            :{' '}
                            {activity.detail.replaceAll('_', ' ').toLowerCase()}
                          </p>
                        ) : null}
                        {activity.priority ? (
                          <p className="mt-1 text-[#52606d]">
                            Priority: {activity.priority.toLowerCase()}
                          </p>
                        ) : null}
                        {activity.description ? (
                          <p className="mt-1 whitespace-pre-wrap text-[#52606d]">
                            Notes: {activity.description}
                          </p>
                        ) : null}
                        {activity.status ? (
                          <p className="mt-1 text-[#52606d]">
                            {activity.kind === 'Task' ? 'Status' : 'Outcome'}:{' '}
                            {activity.kind === 'Task' &&
                            !activity.completed &&
                            activity.date &&
                            new Date(activity.date).getTime() < Date.now()
                              ? 'Overdue'
                              : activity.status
                                  .replaceAll('_', ' ')
                                  .toLowerCase()}
                          </p>
                        ) : null}
                        {activity.owner ? (
                          <p className="mt-1 text-[#52606d]">
                            {activity.kind === 'Task' ? 'Assignee' : 'Owner'}:{' '}
                            {activity.owner}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-[#667085]">
                    There are no upcoming tasks or meetings linked to this deal.
                  </p>
                )}
              </section>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function NoteModal({
  companyId,
  companyName,
  onClose,
  onSaved,
}: {
  companyId: string;
  companyName: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const response = await fetch(`${API_URL}/notes`, {
        method: 'POST',
        headers: createHeaders(createIdempotencyKey()),
        body: JSON.stringify({ companyId, body }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok)
        throw new Error(payload?.message || 'Unable to save note');
      onSaved();
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : 'Unable to save note',
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <div
      className="fixed inset-0 z-[140] flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
    >
      <form
        className="w-full max-w-xl rounded-2xl bg-white shadow-2xl"
        onSubmit={submit}
      >
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 className="text-lg font-semibold">Add note</h2>
          <button
            className="rounded-md p-1 text-2xl text-[#52606d] hover:bg-[#f2f5f8]"
            onClick={onClose}
            type="button"
            aria-label="Close"
          >
            ?
          </button>
        </div>
        <div className="space-y-4 p-5">
          <p className="text-sm text-[#667085]">
            For <strong className="text-[#344054]">{companyName}</strong>
          </p>
          <textarea
            className="min-h-40 w-full resize-y rounded-lg border border-[#cbd5e1] p-3 outline-none focus:border-[#007a80] focus:ring-2 focus:ring-[#007a80]/15"
            placeholder="Write a note..."
            value={body}
            onChange={(event) => setBody(event.target.value)}
            required
          />
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
        </div>
        <div className="flex justify-end gap-2 border-t px-5 py-4">
          <button
            className="rounded-lg border px-4 py-2"
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="rounded-lg bg-[#006b70] px-4 py-2 font-semibold text-white disabled:opacity-50"
            type="submit"
            disabled={saving || !body.trim()}
          >
            {saving ? 'Saving?' : 'Save note'}
          </button>
        </div>
      </form>
    </div>
  );
}

function LogContactActivityModal({
  type,
  contact,
  onClose,
  onSaved,
}: {
  type: 'CALL' | 'EMAIL';
  contact: NonNullable<Deal['contact']>;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const label = type === 'CALL' ? 'Log call' : 'Log email';
  const contactName = `${contact.firstName} ${contact.lastName ?? ''}`.trim();
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const response = await fetch(
        `${API_URL}/contacts/${contact.id}/activities`,
        {
          method: 'POST',
          headers: createHeaders(createIdempotencyKey()),
          body: JSON.stringify({ type, subject, body }),
        },
      );
      const payload = await response.json().catch(() => null);
      if (!response.ok)
        throw new Error(payload?.message || `Unable to ${label.toLowerCase()}`);
      onSaved();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : `Unable to ${label.toLowerCase()}`,
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <div
      className="fixed inset-0 z-[140] flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
    >
      <form
        className="w-full max-w-xl rounded-2xl bg-white shadow-2xl"
        onSubmit={submit}
      >
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 className="text-lg font-semibold">{label}</h2>
          <button
            className="rounded-md p-1 text-2xl text-[#52606d] hover:bg-[#f2f5f8]"
            onClick={onClose}
            type="button"
            aria-label="Close"
          >
            ?
          </button>
        </div>
        <div className="space-y-4 p-5">
          <p className="text-sm text-[#667085]">
            For <strong className="text-[#344054]">{contactName}</strong>
            {contact.email ? ` ? ${contact.email}` : ''}
          </p>
          <label className="block text-sm font-medium text-[#344054]">
            Subject
            <input
              className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 outline-none focus:border-[#007a80] focus:ring-2 focus:ring-[#007a80]/15"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              required
            />
          </label>
          <label className="block text-sm font-medium text-[#344054]">
            Notes
            <textarea
              className="mt-1 min-h-28 w-full rounded-lg border border-[#cbd5e1] p-3 outline-none focus:border-[#007a80] focus:ring-2 focus:ring-[#007a80]/15"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="Add details (optional)"
            />
          </label>
          <p className="text-xs text-[#667085]">
            This activity will be logged under your account.
          </p>
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
        </div>
        <div className="flex justify-end gap-2 border-t px-5 py-4">
          <button
            className="rounded-lg border px-4 py-2"
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="rounded-lg bg-[#006b70] px-4 py-2 font-semibold text-white disabled:opacity-50"
            type="submit"
            disabled={saving || !subject.trim()}
          >
            {saving ? 'Saving?' : label}
          </button>
        </div>
      </form>
    </div>
  );
}

function PropertyFilter({
  property,
  filter,
  ownerOptions,
  onChange,
  onClear,
  onClose,
}: {
  property: string;
  filter: DealFilter;
  ownerOptions: string[];
  onChange: (filter: DealFilter) => void;
  onClear: () => void;
  onClose: () => void;
}) {
  const isDate = property in DATE_FILTER_FIELDS;
  const needsNoValue =
    filter.operator === 'is known' || filter.operator === 'is unknown';
  const toggleOwner = (name: string) =>
    onChange({
      ...filter,
      values: filter.values.includes(name)
        ? filter.values.filter((value) => value !== name)
        : [...filter.values, name],
    });
  return (
    // z-[60] clears the board's sticky stage headers (z-30) and the sticky
    // horizontal scrollbar strip (z-40) underneath the filter bar.
    <div className="absolute left-0 top-8 z-[60] w-[390px] max-w-[calc(100vw-2rem)] rounded-2xl border border-[#d0d0d0] bg-white p-5 shadow-xl">
      <div className="absolute -top-2 left-12 h-4 w-4 rotate-45 border-l border-t border-[#d0d0d0] bg-white" />
      <select
        className="relative mb-3 h-10 border-0 bg-transparent px-0 text-base font-medium outline-none"
        aria-label={`${property} operator`}
        value={filter.operator}
        onChange={(event) =>
          // A new operator starts from a clean value: a date range makes no
          // sense carried over to "is unknown", and vice versa.
          onChange({
            ...emptyFilter(property),
            operator: event.target.value,
            values:
              event.target.value === 'is any of' ||
              event.target.value === 'is none of'
                ? filter.values
                : [],
          })
        }
      >
        {filterOperatorsFor(property).map((operator) => (
          <option key={operator}>{operator}</option>
        ))}
      </select>
      {needsNoValue ? (
        <p className="text-sm font-normal text-[#516f90]">
          No value needed for this condition.
        </p>
      ) : isDate ? (
        <div className="flex items-center gap-2">
          <input
            className="relative h-10 w-full rounded-lg border border-[#333] bg-white px-3 text-sm outline-none"
            aria-label={
              filter.operator === 'is between'
                ? `${property} start date`
                : `${property} value`
            }
            type="date"
            value={filter.from}
            onChange={(event) =>
              onChange({ ...filter, from: event.target.value })
            }
          />
          {filter.operator === 'is between' ? (
            <input
              className="relative h-10 w-full rounded-lg border border-[#333] bg-white px-3 text-sm outline-none"
              aria-label={`${property} end date`}
              type="date"
              value={filter.to}
              onChange={(event) =>
                onChange({ ...filter, to: event.target.value })
              }
            />
          ) : null}
        </div>
      ) : (
        <div className="max-h-56 overflow-y-auto rounded-lg border border-[#333] bg-white px-3 py-2">
          {ownerOptions.length ? (
            ownerOptions.map((name) => (
              <label
                className="flex cursor-pointer items-center gap-2 py-1.5 text-sm font-normal"
                key={name}
              >
                <input
                  checked={filter.values.includes(name)}
                  onChange={() => toggleOwner(name)}
                  type="checkbox"
                />
                {name}
              </label>
            ))
          ) : (
            <p className="py-1.5 text-sm font-normal text-[#516f90]">
              No lead owners to filter by.
            </p>
          )}
        </div>
      )}
      <div className="mt-4 flex items-center justify-between text-sm font-semibold">
        <button
          className="text-[#006b70] underline"
          onClick={onClear}
          type="button"
        >
          Clear
        </button>
        <button
          className="rounded-full bg-[#005b5d] px-5 py-2 text-white"
          onClick={onClose}
          type="button"
        >
          Done
        </button>
      </div>
    </div>
  );
}

function DealsTableEmpty({ deals }: { deals: Deal[] }) {
  if (deals.length > 0)
    return (
      <div className="overflow-x-auto rounded-xl border border-[#dbe4ed]">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-[#dbe4ed] bg-[#f7f9fb]">
            <tr>
              <th className="px-4 py-3">Account</th>
              <th className="px-4 py-3">Deal name</th>
              <th className="px-4 py-3">Deal stage</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Close date</th>
              <th className="px-4 py-3">Deal owner</th>
            </tr>
          </thead>
          <tbody>
            {deals.map((deal) => (
              <tr className="border-b border-[#e7edf3]" key={deal.id}>
                <td className="px-4 py-3 font-semibold text-[#213343]">
                  {deal.company?.name ?? '--'}
                </td>
                <td className="px-4 py-3 font-bold text-[#007a8a]">
                  {deal.name}
                </td>
                <td className="px-4 py-3">{deal.stage}</td>
                <td className="px-4 py-3">
                  {deal.amount == null ? '—' : formatMoney(deal.amount, deal.currency)}
                </td>
                <td className="px-4 py-3">
                  {deal.closeDate
                    ? new Date(deal.closeDate).toLocaleDateString()
                    : '—'}
                </td>
                <td className="px-4 py-3">
                  {deal.owner?.name ?? deal.company?.owner?.name ?? 'No owner'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  return (
    <div className="rounded-xl border border-[#dbe4ed] bg-white p-10 text-center">
      <Image
        className="mx-auto object-contain"
        src="/Omsons Logo.png"
        alt="Omsons logo"
        width={140}
        height={94}
      />
      <h2 className="mt-4 text-xl font-bold">No deals yet</h2>
      <p className="mt-2 text-sm text-[#516f90]">
        Switch to board view or add your first deal to start tracking
        opportunities.
      </p>
    </div>
  );
}

function CircleButton({
  icon: Icon,
  label,
  onClick,
  spinning = false,
}: {
  icon: typeof Plus;
  label: string;
  onClick?: () => void;
  spinning?: boolean;
}) {
  return (
    <button
      className="grid h-10 w-10 place-items-center rounded-full border border-[#dbe4ed] bg-white text-[#213343]"
      aria-label={label}
      onClick={onClick}
      type="button"
    >
      <Icon className={`h-4 w-4 ${spinning ? 'animate-spin' : ''}`} />
    </button>
  );
}
