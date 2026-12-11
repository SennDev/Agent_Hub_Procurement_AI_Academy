import { KeyboardEvent, RefObject, useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  LayoutGrid,
  Link2,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Translations } from '../i18n/translations';
import {
  AgentFilters,
  AgentViewMode,
  CategoryKey,
  DomainKey,
  DynamicFacets,
  Language,
  LauncherType,
  LicenseProfile,
  LicenseTier,
  PurchasingTrackKey,
} from '../types/catalog';
import { PURCHASING_TRACKS } from '../utils/catalogLogic';
import { MICRO_FADE_TRANSITION, PILL_SPRING } from '../utils/motionConfig';
import { AnimatedBadgeCount } from './MotionPrimitives';

export interface SharedKitBannerProps {
  agentCount: number;
  promptCount: number;
  onlyKit: boolean;
  onToggleOnlyKit: () => void;
  onMergeKit: () => void;
  onDismissKit: () => void;
}

interface FilterBarProps {
  filters: AgentFilters;
  facets: DynamicFacets;
  lang: Language;
  licenseProfile: LicenseProfile;
  onChangeLicenseProfile: (next: LicenseProfile) => void;
  pinnedCount: number;
  pinnedTotalCount: number;
  onCopyKitUrl: () => void;
  sharedKit?: SharedKitBannerProps | null;
  filteredCount: number;
  totalCount: number;
  viewMode: AgentViewMode;
  onChangeViewMode: (mode: AgentViewMode) => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
  onChange: (next: AgentFilters) => void;
  onReset: () => void;
  t: Translations;
}

export function FilterBar({
  filters,
  facets,
  lang,
  licenseProfile,
  onChangeLicenseProfile,
  pinnedCount,
  pinnedTotalCount,
  onCopyKitUrl,
  sharedKit = null,
  filteredCount,
  totalCount,
  viewMode,
  onChangeViewMode,
  searchInputRef,
  onChange,
  onReset,
  t,
}: FilterBarProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const popoverContainerRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const activeTrack: PurchasingTrackKey = filters.track ?? 'all';
  const activeLauncher: LauncherType | 'all' = filters.launcher ?? 'all';

  const secondaryFilterCount =
    (filters.domain !== 'all' ? 1 : 0) +
    (filters.category !== 'all' ? 1 : 0) +
    (filters.license !== 'all' ? 1 : 0) +
    (activeLauncher !== 'all' ? 1 : 0);

  const hasActiveFilters =
    filters.query.trim().length > 0 ||
    secondaryFilterCount > 0 ||
    Boolean(filters.onlyPinned) ||
    activeTrack !== 'all';

  useEffect(() => {
    if (!filtersOpen) return;

    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFiltersOpen(false);
      }
    };

    const handlePointerDown = (e: MouseEvent) => {
      if (
        popoverContainerRef.current &&
        !popoverContainerRef.current.contains(e.target as Node)
      ) {
        setFiltersOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [filtersOpen]);

  const handleTrackKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex = index;
    if (e.key === 'ArrowRight') {
      nextIndex = (index + 1) % PURCHASING_TRACKS.length;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (index - 1 + PURCHASING_TRACKS.length) % PURCHASING_TRACKS.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = PURCHASING_TRACKS.length - 1;
    } else {
      return;
    }

    e.preventDefault();
    const nextTrack = PURCHASING_TRACKS[nextIndex];
    onChange({ ...filters, track: nextTrack });
    tabRefs.current[nextIndex]?.focus();
  };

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
    {
      value: 'Copilot 365 (Premium)',
      label: t.filterLicenseShort.premium,
      count: premiumCount,
    },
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
      className="liquid-glass organic-panel border border-white/75 dark:border-white/10 shadow-[0_6px_20px_-8px_var(--neu-shadow-dark)] p-3.5 sm:p-4 space-y-3 relative z-20"
    >
      {/* Primary Single-Row Bar: Search + Unified Filters Popover + Pinned + Density + Count */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-2.5 sm:gap-3">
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
            className="neu-inset w-full rounded-full pl-10 pr-10 py-2.5 text-xs sm:text-sm text-[#002733] dark:text-[#F0F6F6] placeholder:text-[#002733]/50 dark:placeholder:text-[#F0F6F6]/45 focus:outline-none"
          />
          {filters.query && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, query: '' })}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#002733]/60 dark:text-[#F0F6F6]/60 hover:text-[#002733] dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            {/* Unified Secondary Filters Popover (Desktop + Mobile) */}
            <div ref={popoverContainerRef} className="relative">
              <button
                type="button"
                onClick={() => setFiltersOpen((prev) => !prev)}
                aria-expanded={filtersOpen}
                aria-controls="agent-secondary-filters"
                data-testid="agent-filters-toggle"
                className={`px-3.5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer ${
                  filtersOpen || secondaryFilterCount > 0
                    ? 'neu-btn-active'
                    : 'neu-btn text-[#002733] dark:text-[#F0F6F6]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.mobileFiltersBtn}</span>
                {secondaryFilterCount > 0 && (
                  <AnimatedBadgeCount
                    value={secondaryFilterCount}
                    className="text-[10px] px-1.5 rounded-full bg-white/20"
                  />
                )}
              </button>

              <AnimatePresence>
                {filtersOpen && (
                  <motion.div
                    key="agent-secondary-filters"
                    id="agent-secondary-filters"
                    role="region"
                    aria-label={t.mobileFiltersBtn}
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.98 }}
                    transition={MICRO_FADE_TRANSITION}
                    className="neu-panel organic-panel absolute left-0 lg:left-auto lg:right-0 mt-2 w-[min(90vw,360px)] p-4 space-y-4 z-30 border border-white/80 dark:border-white/15 shadow-xl"
                  >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="filter-domain-select"
                        className="block text-[11px] font-semibold text-[#002733]/70 dark:text-[#F0F6F6]/70 mb-1"
                      >
                        {t.filterDomainLabel}
                      </label>
                      <div className="relative">
                        <select
                          id="filter-domain-select"
                          value={filters.domain}
                          onChange={(e) =>
                            onChange({
                              ...filters,
                              domain: e.target.value as DomainKey | 'all',
                            })
                          }
                          className="neu-inset w-full rounded-full pl-3 pr-7 py-2 text-xs font-medium text-[#002733] dark:text-[#F0F6F6] appearance-none cursor-pointer truncate focus:outline-none"
                        >
                          <option
                            value="all"
                            className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                          >
                            {t.filterAll} ({totalCount})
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
                          className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="filter-category-select"
                        className="block text-[11px] font-semibold text-[#002733]/70 dark:text-[#F0F6F6]/70 mb-1"
                      >
                        {t.filterCategoryLabel}
                      </label>
                      <div className="relative">
                        <select
                          id="filter-category-select"
                          value={filters.category}
                          onChange={(e) =>
                            onChange({
                              ...filters,
                              category: e.target.value as CategoryKey | 'all',
                            })
                          }
                          className="neu-inset w-full rounded-full pl-3 pr-7 py-2 text-xs font-medium text-[#002733] dark:text-[#F0F6F6] appearance-none cursor-pointer truncate focus:outline-none"
                        >
                          <option
                            value="all"
                            className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                          >
                            {t.filterAll}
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
                          className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="block text-[11px] font-semibold text-[#002733]/70 dark:text-[#F0F6F6]/70">
                      {t.filterLicenseLabel}
                    </span>
                    <LayoutGroup id="agent-popover-license">
                      <div
                        role="group"
                        aria-label={t.filterLicenseLabel}
                        className="neu-inset p-1 rounded-full inline-flex items-center gap-0.5 flex-wrap"
                      >
                        {licenseOptions.map((opt) => {
                          const active = filters.license === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => onChange({ ...filters, license: opt.value })}
                              aria-pressed={active}
                              className={`relative px-2.5 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap cursor-pointer transition-colors ${
                                active
                                  ? 'text-white font-semibold'
                                  : 'text-[#002733]/75 dark:text-[#F0F6F6]/75 hover:text-[#002733] dark:hover:text-white'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layout="position"
                                  layoutId="agent-popover-license-pill"
                                  style={{ borderRadius: 9999 }}
                                  transition={PILL_SPRING}
                                  aria-hidden="true"
                                  className="neu-btn-active absolute inset-0 rounded-full"
                                />
                              )}
                              <span className="relative z-10 inline-flex items-center gap-1">
                                <span>{opt.label}</span>
                                {typeof opt.count === 'number' && (
                                  <span className="font-mono-tabular text-[10px] opacity-75">
                                    {opt.count}
                                  </span>
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </LayoutGroup>
                  </div>

                  <div className="space-y-1.5">
                    <span className="block text-[11px] font-semibold text-[#002733]/70 dark:text-[#F0F6F6]/70">
                      {t.filterLauncherLabel}
                    </span>
                    <LayoutGroup id="agent-popover-launcher">
                      <div
                        role="group"
                        aria-label={t.filterLauncherLabel}
                        className="neu-inset p-1 rounded-full inline-flex items-center gap-0.5 flex-wrap"
                      >
                        {launcherOptions.map((opt) => {
                          const active = activeLauncher === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => onChange({ ...filters, launcher: opt.value })}
                              aria-pressed={active}
                              className={`relative px-2.5 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap cursor-pointer transition-colors ${
                                active
                                  ? 'text-white font-semibold'
                                  : 'text-[#002733]/75 dark:text-[#F0F6F6]/75 hover:text-[#002733] dark:hover:text-white'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layout="position"
                                  layoutId="agent-popover-launcher-pill"
                                  style={{ borderRadius: 9999 }}
                                  transition={PILL_SPRING}
                                  aria-hidden="true"
                                  className="neu-btn-active absolute inset-0 rounded-full"
                                />
                              )}
                              <span className="relative z-10 inline-flex items-center gap-1">
                                <span>{opt.label}</span>
                                {typeof opt.count === 'number' && (
                                  <span className="font-mono-tabular text-[10px] opacity-75">
                                    {opt.count}
                                  </span>
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </LayoutGroup>
                  </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Pinned Favorites Toggle & Share Kit Action */}
            <button
              type="button"
              onClick={() =>
                onChange({ ...filters, onlyPinned: !filters.onlyPinned })
              }
              aria-pressed={Boolean(filters.onlyPinned)}
              className={`px-3 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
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
              <span className="font-mono-tabular opacity-75">
                (<AnimatedBadgeCount value={pinnedCount} />)
              </span>
            </button>

            {pinnedTotalCount > 0 && (
              <button
                type="button"
                onClick={onCopyKitUrl}
                data-testid="share-kit-btn"
                title={t.shareKitBtn}
                className="neu-btn px-3 py-2 rounded-full text-xs font-semibold text-[#002733] dark:text-[#F0F6F6] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
                <span>{t.shareKitBtn}</span>
              </button>
            )}

            {/* Clear Active Filters Chip */}
            {(hasActiveFilters || Boolean(sharedKit?.onlyKit)) && (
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

          {/* Right Cluster: Compact Live Count + Grid/Table Density Toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            <span
              data-testid="agent-results-count"
              className="text-xs font-mono-tabular text-[#002733]/70 dark:text-[#F0F6F6]/70 whitespace-nowrap"
            >
              {hasActiveFilters || Boolean(sharedKit?.onlyKit) ? (
                <>
                  <strong className="text-[#002733] dark:text-white">
                    <AnimatedBadgeCount value={filteredCount} />
                  </strong>{' '}
                  {t.ofTotal} {totalCount} {t.agentsUnit}
                </>
              ) : (
                <>
                  <strong className="text-[#002733] dark:text-white">
                    <AnimatedBadgeCount value={totalCount} />
                  </strong>{' '}
                  {t.agentsUnit}
                </>
              )}
            </span>

            <LayoutGroup id="agent-view-mode">
              <div
                role="group"
                aria-label="Agent display density"
                className="neu-inset p-1 rounded-full inline-flex items-center gap-0.5 shrink-0"
              >
                <button
                  type="button"
                  onClick={() => onChangeViewMode('grid')}
                  aria-pressed={viewMode === 'grid'}
                  data-testid="agent-view-grid-btn"
                  className={`relative px-2.5 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors duration-150 ${
                    viewMode === 'grid'
                      ? 'text-white font-semibold'
                      : 'text-[#002733]/75 dark:text-[#F0F6F6]/75 hover:text-[#002733] dark:hover:text-white'
                  }`}
                >
                  {viewMode === 'grid' && (
                    <motion.span
                      layout="position"
                      layoutId="agent-view-pill"
                      style={{ borderRadius: 9999 }}
                      transition={PILL_SPRING}
                      aria-hidden="true"
                      className="neu-btn-active absolute inset-0 rounded-full"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">{t.agentViewGrid}</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeViewMode('table')}
                  aria-pressed={viewMode === 'table'}
                  data-testid="agent-view-table-btn"
                  className={`relative px-2.5 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors duration-150 ${
                    viewMode === 'table'
                      ? 'text-white font-semibold'
                      : 'text-[#002733]/75 dark:text-[#F0F6F6]/75 hover:text-[#002733] dark:hover:text-white'
                  }`}
                >
                  {viewMode === 'table' && (
                    <motion.span
                      layout="position"
                      layoutId="agent-view-pill"
                      style={{ borderRadius: 9999 }}
                      transition={PILL_SPRING}
                      aria-hidden="true"
                      className="neu-btn-active absolute inset-0 rounded-full"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <List className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">{t.agentViewTable}</span>
                  </span>
                </button>
              </div>
            </LayoutGroup>
          </div>
        </div>
      </div>

      {/* Purchasing Role / Track Strip + My License Mode Switcher */}
      <div className="pt-2.5 border-t border-[#002733]/8 dark:border-white/8 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <span className="text-[11px] font-semibold text-[#002733]/55 dark:text-[#F0F6F6]/55 mr-1">
            {t.filterTrackLabel}:
          </span>
          <LayoutGroup id="agent-track-tabs">
            <div
              role="tablist"
              aria-label={t.filterTrackLabel}
              className="flex flex-wrap items-center gap-1"
            >
              {PURCHASING_TRACKS.map((trackKey, index) => {
                const isActive = activeTrack === trackKey;
                return (
                  <button
                    key={trackKey}
                    ref={(el) => {
                      tabRefs.current[index] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => onChange({ ...filters, track: trackKey })}
                    onKeyDown={(e) => handleTrackKeyDown(e, index)}
                    className={`relative px-3 py-1 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      isActive
                        ? 'text-white font-semibold'
                        : 'text-[#002733]/70 dark:text-[#F0F6F6]/70 hover:text-[#002733] dark:hover:text-white hover:bg-[#002733]/5 dark:hover:bg-white/6'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layout="position"
                        layoutId="agent-track-pill"
                        style={{ borderRadius: 9999 }}
                        transition={PILL_SPRING}
                        aria-hidden="true"
                        className="neu-btn-active absolute inset-0 rounded-full"
                      />
                    )}
                    <span className="relative z-10">{t.tracks[trackKey]}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        </div>

        {/* My License Segmented Profile */}
        <div className="flex items-center gap-1.5 shrink-0 max-w-full">
          <span className="text-[11px] font-semibold text-[#002733]/55 dark:text-[#F0F6F6]/55">
            {t.myLicenseLabel}:
          </span>
          <LayoutGroup id="agent-license-profile">
            <div
              role="group"
              aria-label={t.myLicenseLabel}
              data-testid="license-profile-switcher"
              className="neu-inset p-0.5 rounded-full inline-flex items-center gap-0.5 flex-wrap"
            >
              {(
                [
                  { value: 'all', label: t.myLicenseAll, testId: 'license-profile-all' },
                  { value: 'Copilot Chat', label: t.myLicenseChat, testId: 'license-profile-chat' },
                  {
                    value: 'Copilot 365 (Premium)',
                    label: t.myLicensePremium,
                    testId: 'license-profile-premium',
                  },
                ] as const
              ).map((opt) => {
                const active = licenseProfile === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    data-testid={opt.testId}
                    onClick={() => onChangeLicenseProfile(opt.value)}
                    aria-pressed={active}
                    className={`relative px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      active
                        ? 'text-white font-semibold'
                        : 'text-[#002733]/72 dark:text-[#F0F6F6]/72 hover:text-[#002733] dark:hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layout="position"
                        layoutId="agent-license-pill"
                        style={{ borderRadius: 9999 }}
                        transition={PILL_SPRING}
                        aria-hidden="true"
                        className="neu-btn-active absolute inset-0 rounded-full"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        </div>
      </div>

      {/* Inline Shared Kit Strip (Visible only when ?kit=... is active) */}
      <AnimatePresence>
        {sharedKit && (
          <motion.div
            key="agent-shared-kit-banner"
            data-testid="shared-kit-banner"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={MICRO_FADE_TRANSITION}
            className="pt-2.5 border-t border-[#008C82]/20 dark:border-[#C2FE06]/20 flex flex-wrap items-center justify-between gap-2.5 text-xs"
          >
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span className="font-bold text-[#006861] dark:text-[#C2FE06]">
                {t.sharedKitBannerTitle}
              </span>
              <span className="font-mono-tabular text-[11px] text-[#002733]/75 dark:text-[#F0F6F6]/75">
                {t.sharedKitCountTemplate
                  .replace('{agents}', String(sharedKit.agentCount))
                  .replace('{prompts}', String(sharedKit.promptCount))}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={sharedKit.onToggleOnlyKit}
                data-testid="shared-kit-toggle-btn"
                className="neu-btn px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer"
              >
                {sharedKit.onlyKit ? t.sharedKitShowAllBtn : t.sharedKitFilterBtn}
              </button>
              <button
                type="button"
                onClick={sharedKit.onMergeKit}
                data-testid="shared-kit-merge-btn"
                className="neu-btn-primary px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer"
              >
                {t.sharedKitMergeBtn}
              </button>
              <button
                type="button"
                onClick={sharedKit.onDismissKit}
                data-testid="shared-kit-dismiss-btn"
                className="neu-btn-ghost px-2 py-1 rounded-full text-[11px] font-medium text-[#002733]/70 dark:text-[#F0F6F6]/70 cursor-pointer"
              >
                {t.sharedKitDismissBtn}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
