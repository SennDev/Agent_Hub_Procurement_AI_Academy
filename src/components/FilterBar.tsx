import { RefObject } from 'react';
import { Bookmark, Briefcase, ChevronDown, RotateCcw, Search, X } from 'lucide-react';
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
  t,
}: FilterBarProps) {
  const activeTrack: PurchasingTrackKey = filters.track ?? 'all';
  const activeLauncher: LauncherType | 'all' = filters.launcher ?? 'all';
  const hasActiveFilters =
    filters.query.trim().length > 0 ||
    filters.domain !== 'all' ||
    filters.license !== 'all' ||
    filters.category !== 'all' ||
    activeLauncher !== 'all' ||
    activeTrack !== 'all' ||
    Boolean(filters.onlyPinned);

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
      className="liquid-glass organic-panel border border-white/80 dark:border-white/10 shadow-[0_8px_24px_-8px_var(--neu-shadow-dark)] p-3 sm:p-4 space-y-2.5"
    >
      <div className="flex flex-col xl:flex-row xl:items-center gap-2.5 sm:gap-3">
        {/* Search Input with Shortcut Hint */}
        <div className="relative flex-1 min-w-0 xl:min-w-[270px]">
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
            className="neu-inset w-full rounded-full pl-10 pr-16 py-2.5 text-xs sm:text-sm text-[#002733] dark:text-[#F0F6F6] placeholder:text-[#002733]/50 dark:placeholder:text-[#F0F6F6]/45 focus:outline-none"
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
            <span
              aria-hidden="true"
              className="hidden sm:inline-flex items-center font-mono-tabular text-[11px] font-medium text-[#002733]/50 dark:text-[#F0F6F6]/45 bg-[#002733]/6 dark:bg-white/8 px-2 py-0.5 rounded-full absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
            >
              {t.searchShortcutHint}
            </span>
          )}
        </div>

        {/* Ergonomic Single-Row Controls: Domain Select · Category Select · License Segmented · Pinned · Live Count */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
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

          {/* Compact Live Counter */}
          <span className="text-xs font-mono-tabular text-[#002733]/70 dark:text-[#F0F6F6]/70 whitespace-nowrap px-1.5">
            <strong className="text-[#002733] dark:text-white">{filteredCount}</strong>
            /{totalCount}
          </span>

          {/* Clear Active Filters Chip */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="neu-btn px-3 py-1.5 rounded-full text-xs font-semibold text-[#002733] dark:text-[#F0F6F6] flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw
                className="w-3 h-3 text-[#008C82] dark:text-[#C2FE06]"
                aria-hidden="true"
              />
              <span>{t.clearFilters}</span>
            </button>
          )}
        </div>
      </div>

      {/* Purchasing Role / Track + Environment (Teams vs M365) Row */}
      <div className="pt-2 border-t border-[#002733]/8 dark:border-white/8 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#002733]/65 dark:text-[#F0F6F6]/65 mr-1">
            <Briefcase className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
            <span>{t.filterTrackLabel}:</span>
          </span>
          <div
            role="group"
            aria-label={t.filterTrackLabel}
            className="flex flex-wrap items-center gap-1.5"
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
                      : 'neu-inset text-[#002733]/75 dark:text-[#F0F6F6]/75 hover:text-[#002733] dark:hover:text-white'
                  }`}
                >
                  {t.tracks[trackKey]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact Teams vs M365 Environment Filter */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] font-semibold text-[#002733]/65 dark:text-[#F0F6F6]/65">
            {t.filterLauncherLabel}:
          </span>
          <div
            role="group"
            aria-label={t.filterLauncherLabel}
            className="neu-inset p-1 rounded-full inline-flex items-center gap-0.5"
          >
            {launcherOptions.map((opt) => {
              const active = activeLauncher === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChange({ ...filters, launcher: opt.value })}
                  aria-pressed={active}
                  className={`px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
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
        </div>
      </div>
    </section>
  );
}
