import { RefObject, useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { Translations } from '../i18n/translations';
import {
  AgentFilters,
  CategoryKey,
  DomainKey,
  DynamicFacets,
  Language,
  LauncherType,
  LicenseTier,
  PurchasingTrackKey,
} from '../types/catalog';
import { PURCHASING_TRACKS } from '../utils/catalogLogic';

interface FilterBarProps {
  filters: AgentFilters;
  facets: DynamicFacets;
  lang: Language;
  pinnedCount: number;
  filteredCount: number;
  totalCount: number;
  searchInputRef: RefObject<HTMLInputElement | null>;
  onChange: (next: AgentFilters) => void;
  onReset: () => void;
  onOpenCommandPalette?: () => void;
  t: Translations;
}

export function FilterBar({
  filters,
  facets,
  lang,
  pinnedCount,
  filteredCount,
  totalCount,
  searchInputRef,
  onChange,
  onReset,
  onOpenCommandPalette,
  t,
}: FilterBarProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const activeTrack: PurchasingTrackKey = filters.track ?? 'all';
  const activeLauncher: LauncherType | 'all' = filters.launcher ?? 'all';

  const secondaryFilterCount =
    (filters.domain !== 'all' ? 1 : 0) +
    (filters.category !== 'all' ? 1 : 0) +
    (filters.license !== 'all' ? 1 : 0) +
    (activeLauncher !== 'all' ? 1 : 0) +
    (filters.onlyPinned ? 1 : 0);

  const hasActiveFilters =
    filters.query.trim().length > 0 ||
    secondaryFilterCount > 0 ||
    activeTrack !== 'all';

  const premiumCount =
    facets.licenses.find((l) => l.key === 'Copilot 365 (Premium)')?.count ?? 0;
  const chatCount =
    facets.licenses.find((l) => l.key === 'Copilot Chat')?.count ?? 0;

  const teamsCount = facets.launchers.find((l) => l.key === 'teams')?.count ?? 0;
  const m365Count = facets.launchers.find((l) => l.key === 'm365')?.count ?? 0;

  const licenseOptions: {
    value: LicenseTier | 'all';
    label: string;
    count?: number;
  }[] = [
    { value: 'all', label: t.filterLicenseShort.all },
    { value: 'Copilot 365 (Premium)', label: t.filterLicenseShort.premium, count: premiumCount },
    { value: 'Copilot Chat', label: t.filterLicenseShort.chat, count: chatCount },
  ];

  const launcherOptions: {
    value: LauncherType | 'all';
    label: string;
    count?: number;
  }[] = [
    { value: 'all', label: t.launcherFilters.all },
    { value: 'teams', label: t.launcherFilters.teams, count: teamsCount },
    { value: 'm365', label: t.launcherFilters.m365, count: m365Count },
  ];

  return (
    <section
      aria-label="Search and filter catalog"
      className="liquid-glass organic-panel border border-white/75 dark:border-white/10 shadow-[0_6px_20px_-8px_var(--neu-shadow-dark)] p-3.5 sm:p-4 space-y-3"
    >
      <div className="flex flex-col xl:flex-row xl:items-center gap-2.5 sm:gap-3">
        {/* Search Input Row + Mobile Collapsible Filter Toggle */}
        <div className="flex items-center gap-2 flex-1 min-w-0 xl:min-w-[270px]">
          <div className="relative flex-1 min-w-0">
            <Search
              className="w-4 h-4 text-[#008C82] dark:text-[#C2FE06] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="agent-search-input" className="sr-only">
              {t.searchPlaceholder}
            </label>
            <input
              ref={searchInputRef}
              id="agent-search-input"
              type="search"
              value={filters.query}
              onChange={(e) => onChange({ ...filters, query: e.target.value })}
              placeholder={t.searchPlaceholder}
              className="neu-inset w-full rounded-full pl-10 pr-10 sm:pr-16 py-2.5 text-xs sm:text-sm text-[#002733] dark:text-[#F0F6F6] placeholder:text-[#002733]/50 dark:placeholder:text-[#F0F6F6]/45 focus:outline-none"
            />
            {filters.query ? (
              <button
                type="button"
                onClick={() => onChange({ ...filters, query: '' })}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#002733]/60 dark:text-[#F0F6F6]/60 hover:text-[#002733] dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                title={t.cmdPaletteTitle}
                aria-label={t.cmdPaletteTitle}
                className="hidden sm:inline-flex items-center font-mono-tabular text-[11px] font-medium text-[#002733]/55 dark:text-[#F0F6F6]/55 hover:text-[#002733] dark:hover:text-white px-2 py-0.5 rounded-full absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                {t.searchShortcutHint}
              </button>
            )}
          </div>

          {/* Mobile (< 640px) Secondary Filter Disclosure Toggle */}
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            aria-expanded={mobileFiltersOpen}
            aria-controls="agent-secondary-filters"
            data-testid="mobile-agent-filters-toggle"
            className={`sm:hidden px-3 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer ${
              mobileFiltersOpen || secondaryFilterCount > 0
                ? 'neu-btn-active'
                : 'neu-btn text-[#002733] dark:text-[#F0F6F6]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.mobileFiltersBtn}</span>
            {secondaryFilterCount > 0 && (
              <span className="font-mono-tabular text-[10px] px-1.5 py-0.2 rounded-full bg-white/20">
                {secondaryFilterCount}
              </span>
            )}
          </button>

          {/* Mobile Compact Live Counter */}
          <span className="sm:hidden text-xs font-mono-tabular text-[#002733]/70 dark:text-[#F0F6F6]/70 whitespace-nowrap shrink-0">
            <strong className="text-[#002733] dark:text-white">{filteredCount}</strong>
            /{totalCount}
          </span>
        </div>

        {/* Secondary Controls: Always visible on sm+, collapsible on < 640px */}
        <div
          id="agent-secondary-filters"
          className={`${
            mobileFiltersOpen ? 'flex' : 'hidden sm:flex'
          } flex-wrap items-center gap-2 shrink-0`}
        >
          {/* Domain Compact Dropdown */}
          <div className="relative">
            <label htmlFor="filter-domain-select" className="sr-only">
              {t.filterDomainLabel}
            </label>
            <select
              id="filter-domain-select"
              value={filters.domain}
              onChange={(e) =>
                onChange({ ...filters, domain: e.target.value as DomainKey | 'all' })
              }
              className="neu-inset rounded-full pl-3.5 pr-8 py-2 text-xs font-medium text-[#002733] dark:text-[#F0F6F6] appearance-none cursor-pointer max-w-[205px] truncate focus:outline-none"
            >
              <option
                value="all"
                className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
              >
                {t.filterDomainLabel}: {t.filterAll} ({totalCount})
              </option>
              {facets.domains.map((facet) => (
                <option
                  key={facet.key}
                  value={facet.key}
                  className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                >
                  {facet.label[lang] || t.domains[facet.key]} ({facet.count})
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
          </div>

          {/* Category Compact Dropdown */}
          <div className="relative">
            <label htmlFor="filter-category-select" className="sr-only">
              {t.filterCategoryLabel}
            </label>
            <select
              id="filter-category-select"
              value={filters.category}
              onChange={(e) =>
                onChange({ ...filters, category: e.target.value as CategoryKey | 'all' })
              }
              className="neu-inset rounded-full pl-3.5 pr-8 py-2 text-xs font-medium text-[#002733] dark:text-[#F0F6F6] appearance-none cursor-pointer max-w-[175px] truncate focus:outline-none"
            >
              <option
                value="all"
                className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
              >
                {t.filterCategoryLabel}: {t.filterAll}
              </option>
              {facets.categories.map((facet) => (
                <option
                  key={facet.key}
                  value={facet.key}
                  className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                >
                  {facet.label[lang] || t.categories[facet.key]} ({facet.count})
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
          </div>

          {/* License Segmented Pill */}
          <div
            role="group"
            aria-label={t.filterLicenseLabel}
            className="neu-inset p-1 rounded-full inline-flex items-center gap-0.5 shrink-0"
          >
            {licenseOptions.map((opt) => {
              const active = filters.license === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChange({ ...filters, license: opt.value })}
                  aria-pressed={active}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'neu-btn-active font-semibold'
                      : 'text-[#002733]/75 dark:text-[#F0F6F6]/75 hover:text-[#002733] dark:hover:text-white'
                  }`}
                >
                  <span>{opt.label}</span>
                  {typeof opt.count === 'number' && (
                    <span className="font-mono-tabular text-[10px] opacity-75">
                      {opt.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Pinned Favorites Toggle */}
          <button
            type="button"
            onClick={() =>
              onChange({ ...filters, onlyPinned: !filters.onlyPinned })
            }
            aria-pressed={Boolean(filters.onlyPinned)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              filters.onlyPinned
                ? 'neu-btn-active'
                : 'neu-btn text-[#002733] dark:text-[#F0F6F6]'
            }`}
          >
            <Bookmark
              className={`w-3.5 h-3.5 ${
                filters.onlyPinned
                  ? 'text-[#C2FE06] fill-[#C2FE06]'
                  : 'text-[#008C82] dark:text-[#C2FE06]'
              }`}
              aria-hidden="true"
            />
            <span>{t.filterPinnedOnly}</span>
            <span className="font-mono-tabular opacity-75">({pinnedCount})</span>
          </button>

          {/* Desktop Compact Live Counter */}
          <span className="hidden sm:inline text-xs font-mono-tabular text-[#002733]/70 dark:text-[#F0F6F6]/70 whitespace-nowrap px-1.5">
            <strong className="text-[#002733] dark:text-white">{filteredCount}</strong>
            /{totalCount}
          </span>

          {/* Clear Active Filters Chip */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="neu-btn-ghost px-2.5 py-1.5 rounded-full text-xs font-semibold text-[#008C82] dark:text-[#C2FE06] flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>{t.clearFilters}</span>
            </button>
          )}
        </div>
      </div>

      {/* Purchasing Role / Track + Environment: Clean Unboxed Text Tabs (Zero Pill Stack) */}
      <div className="pt-2.5 border-t border-[#002733]/8 dark:border-white/8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-[#002733]/55 dark:text-[#F0F6F6]/55 mr-1.5">
            {t.filterTrackLabel}:
          </span>
          <div
            role="group"
            aria-label={t.filterTrackLabel}
            className="flex flex-wrap items-center gap-1"
          >
            {PURCHASING_TRACKS.map((trackKey) => {
              const isActive = activeTrack === trackKey;
              return (
                <button
                  key={trackKey}
                  type="button"
                  onClick={() => onChange({ ...filters, track: trackKey })}
                  aria-pressed={isActive}
                  className={`px-3 py-1 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap cursor-pointer transition-all ${
                    isActive
                      ? 'neu-btn-active font-semibold'
                      : 'text-[#002733]/70 dark:text-[#F0F6F6]/70 hover:text-[#002733] dark:hover:text-white hover:bg-[#002733]/5 dark:hover:bg-white/6'
                  }`}
                >
                  {t.tracks[trackKey]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact Teams vs M365 Environment Filter (hidden on < sm unless expanded) */}
        <div
          className={`${
            mobileFiltersOpen ? 'flex' : 'hidden sm:flex'
          } items-center gap-1.5 shrink-0`}
        >
          <span className="text-[11px] font-semibold text-[#002733]/55 dark:text-[#F0F6F6]/55 mr-0.5">
            {t.filterLauncherLabel}:
          </span>
          <div
            role="group"
            aria-label={t.filterLauncherLabel}
            className="inline-flex items-center gap-1"
          >
            {launcherOptions.map((opt) => {
              const active = activeLauncher === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChange({ ...filters, launcher: opt.value })}
                  aria-pressed={active}
                  className={`px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                    active
                      ? 'neu-btn-active font-semibold'
                      : 'text-[#002733]/70 dark:text-[#F0F6F6]/70 hover:text-[#002733] dark:hover:text-white hover:bg-[#002733]/5 dark:hover:bg-white/6'
                  }`}
                >
                  <span>{opt.label}</span>
                  {typeof opt.count === 'number' && (
                    <span className="font-mono-tabular text-[10px] opacity-75">
                      {opt.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
