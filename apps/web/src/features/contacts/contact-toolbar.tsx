"use client";
import { CollectionPageHeader, IconButton } from '@/components/ui/crm-page-template';
import { SortMenu, type SortDirection } from '@/components/ui/sort-menu';
import { ChevronDown, Columns3, Filter, Grid2X2, Plus, Search, SlidersHorizontal, UsersRound } from 'lucide-react';
const contactSortOptions = [
  { value: 'firstName', label: 'First name' },
  { value: 'lastName', label: 'Last name' },
  { value: 'createdAt', label: 'Create date' },
  { value: 'department', label: 'Department' },
  { value: 'roleInPurchase', label: 'Role in purchase' },
  { value: 'company', label: 'Account' },
  { value: 'owner', label: 'Contact owner' },
  { value: 'leadStatus', label: 'Lead status' },
  { value: 'lifecycleStage', label: 'Lifecycle stage' },
  { value: 'title', label: 'Job title' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone number' },
  { value: 'contactSource', label: 'Contact source' },
];
export function ContactToolbar({
  activeSegment,
  setActiveSegment,
  onTable,
  filtersVisible,
  setFiltersVisible,
  sortBy,
  sortDirection,
  setSortBy,
  setSortDirection,
  search,
  setSearch,
  activeView,
  onBoard,
}: {
  activeSegment: string;
  setActiveSegment: (value: string) => void;
  onTable: () => void;
  filtersVisible: boolean;
  setFiltersVisible: (value: boolean) => void;
  sortBy: string;
  sortDirection: SortDirection;
  setSortBy: (value: string) => void;
  setSortDirection: (value: SortDirection) => void;
  search: string;
  setSearch: (value: string) => void;
  activeView: 'board' | 'table';
  onBoard?: () => void;
}) {
  return (
    <CollectionPageHeader
      activeView={activeSegment}
      onViewChange={setActiveSegment}
      savedViews={['All contacts', 'My contacts'].map((label) => ({ label, icon: <UsersRound className="h-4 w-4" /> }))}
      toolbar={
        <>
          <label className="flex h-10 w-64 items-center gap-2 rounded-md border border-[#cbd6e2] px-3 text-sm text-[#516f90]">
            <Search className="h-4 w-4" />
            <input
              className="min-w-0 flex-1 outline-none"
              placeholder="Search contacts..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <button
            className="inline-flex h-10 items-center gap-2 rounded-md border border-[#cbd6e2] px-3 text-sm font-semibold"
            onClick={() => setFiltersVisible(!filtersVisible)}
            type="button"
          >
            <Filter className="h-4 w-4" />
            Filter
          </button>
          <SortMenu
            options={contactSortOptions}
            value={sortBy}
            direction={sortDirection}
            onChange={(value, direction) => {
              setSortBy(value);
              setSortDirection(direction);
            }}
          />
        </>
      }
      actions={
        <div className="flex items-center gap-2">
          <IconButton
            active={activeView === 'board'}
            onClick={onBoard}
            aria-label="Board view"
          >
            <Grid2X2 className="h-4 w-4" />
          </IconButton>
          <IconButton
            active={activeView === 'table'}
            onClick={onTable}
            aria-label="Table view"
          >
            <Columns3 className="h-4 w-4" />
          </IconButton>
          <button className="inline-flex h-10 items-center gap-2 rounded-md border border-[#cbd6e2] px-3 text-sm font-semibold">
            <SlidersHorizontal className="h-4 w-4" />
            Columns
          </button>
        </div>
      }
      filters={
        <>
          <span>
            Contact owner <ChevronDown className="inline h-4 w-4" />
          </span>
          <span>
            Create date <ChevronDown className="inline h-4 w-4" />
          </span>
          <span>
            Last activity date <ChevronDown className="inline h-4 w-4" />
          </span>
          <span>
            Lead status <ChevronDown className="inline h-4 w-4" />
          </span>
          <IconButton className="h-8 w-8 rounded-full">
            <Plus className="h-4 w-4" />
          </IconButton>
          <button className="font-semibold text-[#ff5c35]">
            {' '}
            &nbsp;Advanced filters
          </button>
        </>
      }
    />
  );

}

