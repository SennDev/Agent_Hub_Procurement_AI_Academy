import { KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Bot,
  Check,
  ChevronDown,
  ExternalLink,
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
  AgentItem,
  DomainKey,
  Language,
  LicenseProfile,
  LicenseTier,
  PromptComplexity,
  PromptItem,
  PromptViewMode,
  PurchasingTrackKey,
} from '../types/catalog';
import {
  buildPromptShareUrl,
  DEFAULT_M365_CHAT_URL,
  derivePromptFacets,
  extractPromptVariables,
  filterPrompts,
  normalizePromptComplexity,
  populatePromptVariables,
  PURCHASING_TRACKS,
  recommendAgentForPrompt,
  sanitizeSessionVariablesMap,
  splitPromptVariables,
  validateAgentLaunchUrl,
} from '../utils/catalogLogic';
import { copyTextToClipboard } from '../utils/clipboard';
import { safeStorageGet, safeStorageRemove, safeStorageSet } from '../utils/safeBrowser';
import { MICRO_FADE_TRANSITION, PILL_SPRING } from '../utils/motionConfig';
import { SharedKitBannerProps } from './FilterBar';
import {
  AnimatedBadgeCount,
  AnimatedCopyIcon,
  FirstViewportReveal,
} from './MotionPrimitives';
import { PromptBanner } from './PromptBanner';

interface PromptLibraryProps {
  prompts: PromptItem[];
  promptsLoading?: boolean;
  agents: AgentItem[];
  pinnedPromptIds: string[];
  pinnedTotalCount: number;
  licenseProfile: LicenseProfile;
  onChangeLicenseProfile: (next: LicenseProfile) => void;
  onCopyKitUrl: () => void;
  kitPromptIds?: string[];
  sharedKit?: SharedKitBannerProps | null;
  focusedPromptRef?: string | null;
  onTogglePinPrompt: (promptId: string) => void;
  onSelectAgent: (agent: AgentItem) => void;
  onClearFocusedPrompt?: () => void;
  onRecordRecent?: (type: 'agent' | 'prompt', id: string) => void;
  onNotifyToast?: (message: string) => void;
  lang: Language;
  t: Translations;
}

const COMPLEXITIES: ('all' | PromptComplexity)[] = [
  'all',
  'basic',
  'intermediate',
  'advanced',
];

const PAGE_SIZE = 24;
const SESSION_VARS_KEY = 'procurement_ai_academy_session_vars';

function loadSessionVariables(): Record<string, string> {
  try {
    const saved = safeStorageGet('session', SESSION_VARS_KEY);
    if (!saved) return {};
    return sanitizeSessionVariablesMap(JSON.parse(saved) as unknown);
  } catch {
    return {};
  }
}

export function PromptLibrary({
  prompts,
  promptsLoading = false,
  agents,
  pinnedPromptIds,
  pinnedTotalCount,
  licenseProfile,
  onChangeLicenseProfile,
  onCopyKitUrl,
  kitPromptIds,
  sharedKit = null,
  focusedPromptRef,
  onTogglePinPrompt,
  onSelectAgent,
  onClearFocusedPrompt,
  onRecordRecent,
  onNotifyToast,
  lang,
  t,
}: PromptLibraryProps) {
  const [query, setQuery] = useState('');
  const [domain, setDomain] = useState<DomainKey | 'all'>('all');
  const [category, setCategory] = useState<string>('all');
  const [complexity, setComplexity] = useState<'all' | PromptComplexity>('all');
  const [license, setLicense] = useState<LicenseTier | 'all'>('all');
  const [track, setTrack] = useState<PurchasingTrackKey>('all');
  const [onlyPinned, setOnlyPinned] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [viewMode, setViewMode] = useState<PromptViewMode>('cards');
  const [visibleLimit, setVisibleLimit] = useState<number>(PAGE_SIZE);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedRawId, setCopiedRawId] = useState<string | null>(null);
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);
  const [openFillers, setOpenFillers] = useState<Record<string, boolean>>({});
  const [sessionVariables, setSessionVariables] = useState<Record<string, string>>(
    loadSessionVariables
  );

  const cardRefs = useRef<Record<string, HTMLElement | null>>({});
  const popoverContainerRef = useRef<HTMLDivElement | null>(null);
  const trackTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (Object.keys(sessionVariables).length === 0) {
      safeStorageRemove('session', SESSION_VARS_KEY);
    } else {
      safeStorageSet('session', SESSION_VARS_KEY, JSON.stringify(sessionVariables));
    }
  }, [sessionVariables]);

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

  const facets = useMemo(() => derivePromptFacets(prompts), [prompts]);

  const activeKitPromptIds = sharedKit?.onlyKit ? kitPromptIds : undefined;

  const filtered = useMemo(
    () =>
      filterPrompts(
        prompts,
        query,
        domain,
        lang,
        complexity,
        license,
        category,
        track,
        onlyPinned,
        pinnedPromptIds,
        licenseProfile,
        activeKitPromptIds
      ),
    [
      prompts,
      query,
      domain,
      lang,
      complexity,
      license,
      category,
      track,
      onlyPinned,
      pinnedPromptIds,
      licenseProfile,
      activeKitPromptIds,
    ]
  );

  const matchedDeepLinkedPromptId = useMemo(() => {
    if (!focusedPromptRef) return null;
    const norm = focusedPromptRef.trim().toLowerCase();
    const match = prompts.find(
      (p) =>
        p.id.toLowerCase() === norm ||
        (p.code ? p.code.toLowerCase() === norm : false)
    );
    return match?.id ?? null;
  }, [focusedPromptRef, prompts]);

  useEffect(() => {
    if (!matchedDeepLinkedPromptId) return;
    const indexInFiltered = filtered.findIndex(
      (item) => item.id === matchedDeepLinkedPromptId
    );
    if (indexInFiltered >= visibleLimit) {
      setVisibleLimit(indexInFiltered + PAGE_SIZE);
      return;
    }
    if (indexInFiltered >= 0) {
      const targetEl = cardRefs.current[matchedDeepLinkedPromptId];
      if (targetEl && typeof targetEl.scrollIntoView === 'function') {
        requestAnimationFrame(() => {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      }
    }
  }, [matchedDeepLinkedPromptId, filtered, visibleLimit, viewMode]);

  const visiblePrompts = useMemo(
    () => filtered.slice(0, visibleLimit),
    [filtered, visibleLimit]
  );

  const premiumCount =
    facets.licenses.find((l) => l.key === 'Copilot 365 (Premium)')?.count ?? 0;
  const chatCount =
    facets.licenses.find((l) => l.key === 'Copilot Chat')?.count ?? 0;

  const searchPlaceholder = t.promptSearchPlaceholder.replace(
    '{totalPrompts}',
    String(prompts.length || 139)
  );

  const secondaryFilterCount =
    (domain !== 'all' ? 1 : 0) +
    (category !== 'all' ? 1 : 0) +
    (complexity !== 'all' ? 1 : 0) +
    (license !== 'all' ? 1 : 0);

  const hasActiveFilters =
    query.trim().length > 0 ||
    secondaryFilterCount > 0 ||
    onlyPinned ||
    track !== 'all';

  const resetAllFilters = () => {
    setQuery('');
    setDomain('all');
    setCategory('all');
    setComplexity('all');
    setLicense('all');
    setTrack('all');
    setOnlyPinned(false);
    setVisibleLimit(PAGE_SIZE);
    onClearFocusedPrompt?.();
  };

  const updateFilter = <T,>(setter: (val: T) => void, val: T) => {
    setter(val);
    setVisibleLimit(PAGE_SIZE);
  };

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
    updateFilter(setTrack, nextTrack);
    trackTabRefs.current[nextIndex]?.focus();
  };

  const handleCopyPromptText = async (
    promptId: string,
    textToCopy: string,
    isRaw = false
  ) => {
    const ok = await copyTextToClipboard(textToCopy);
    if (ok) {
      onRecordRecent?.('prompt', promptId);
      onNotifyToast?.(t.toastPromptCopied);
      if (isRaw) {
        setCopiedRawId(promptId);
        setTimeout(() => setCopiedRawId((prev) => (prev === promptId ? null : prev)), 2000);
      } else {
        setCopiedId(promptId);
        setTimeout(() => setCopiedId((prev) => (prev === promptId ? null : prev)), 2000);
      }
    } else {
      if (isRaw) setCopiedRawId(null);
      else setCopiedId(null);
    }
  };

  const handleCopyShareLink = async (prompt: PromptItem) => {
    const shareUrl = buildPromptShareUrl(prompt);
    const ok = await copyTextToClipboard(shareUrl);
    if (ok) {
      setCopiedLinkId(prompt.id);
      onNotifyToast?.(t.toastPromptLinkCopied);
      setTimeout(() => setCopiedLinkId((prev) => (prev === prompt.id ? null : prev)), 2000);
    } else {
      setCopiedLinkId(null);
    }
  };

  const toggleFiller = (promptId: string) => {
    setOpenFillers((prev) => ({ ...prev, [promptId]: !prev[promptId] }));
  };

  const updateSessionVariable = (token: string, value: string) => {
    setSessionVariables((prev) => {
      const next = { ...prev };
      if (!value) {
        delete next[token];
      } else {
        next[token] = value.slice(0, 500);
      }
      return next;
    });
  };

  const clearTokens = (tokens: string[]) => {
    setSessionVariables((prev) => {
      const next = { ...prev };
      for (const token of tokens) {
        delete next[token];
      }
      return next;
    });
  };

  const clearAllSessionVariables = () => {
    setSessionVariables({});
  };

  const activeSessionVarCount = Object.keys(sessionVariables).length;

  return (
    <section
      aria-labelledby="prompt-library-heading"
      className="view-settle space-y-6"
    >
      {/* Editorial Header, Concise Counter & Density Switcher */}
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h1
              id="prompt-library-heading"
              className="text-2xl sm:text-3xl font-bold text-[#002733] dark:text-white tracking-tight [text-wrap:balance]"
            >
              {t.promptSectionTitle}
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <p className="text-sm sm:text-[15px] text-[#002733]/75 dark:text-[#F0F6F6]/75 max-w-2xl">
                {t.promptSectionSubtitle}
              </p>
              {activeSessionVarCount > 0 && (
                <span className="inline-flex items-center gap-2 text-xs text-[#008C82] dark:text-[#C2FE06] font-medium">
                  <span>
                    {t.promptSessionMemoryHint} ({activeSessionVarCount})
                  </span>
                  <button
                    type="button"
                    onClick={clearAllSessionVariables}
                    className="underline hover:opacity-80 cursor-pointer"
                  >
                    {t.promptClearSessionVarsBtn}
                  </button>
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <p
              data-testid="prompt-results-count"
              className="text-xs sm:text-sm font-mono-tabular text-[#002733]/70 dark:text-[#F0F6F6]/70 whitespace-nowrap"
            >
              {hasActiveFilters || filtered.length !== prompts.length ? (
                <>
                  <AnimatedBadgeCount
                    value={filtered.length}
                    className="font-bold text-[#002733] dark:text-white"
                  />{' '}
                  {t.ofTotal}{' '}
                  <span className="font-semibold text-[#002733] dark:text-white">
                    {prompts.length}
                  </span>{' '}
                  {t.promptsUnit}
                </>
              ) : (
                <>
                  <span className="font-bold text-[#002733] dark:text-white">
                    {prompts.length}
                  </span>{' '}
                  {t.promptsUnit}
                </>
              )}
            </p>

            {/* Density Toggle: Visual Cards vs Compact Rows */}
            <LayoutGroup id="prompt-view-mode">
              <div
                role="group"
                aria-label="Prompt display density"
                className="neu-inset p-1 rounded-full inline-flex items-center gap-0.5"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('cards')}
                  aria-pressed={viewMode === 'cards'}
                  data-testid="prompt-view-cards-btn"
                  className={`press-scale relative px-2.5 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors duration-150 ${
                    viewMode === 'cards'
                      ? 'text-white font-semibold'
                      : 'text-[#002733]/75 dark:text-[#F0F6F6]/75 hover:text-[#002733] dark:hover:text-white'
                  }`}
                >
                  {viewMode === 'cards' && (
                    <motion.span
                      layout="position"
                      layoutId="prompt-view-pill"
                      style={{ borderRadius: 9999 }}
                      transition={PILL_SPRING}
                      aria-hidden="true"
                      className="neu-btn-active absolute inset-0 rounded-full"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.promptViewCards}</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('compact')}
                  aria-pressed={viewMode === 'compact'}
                  data-testid="prompt-view-compact-btn"
                  className={`press-scale relative px-2.5 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors duration-150 ${
                    viewMode === 'compact'
                      ? 'text-white font-semibold'
                      : 'text-[#002733]/75 dark:text-[#F0F6F6]/75 hover:text-[#002733] dark:hover:text-white'
                  }`}
                >
                  {viewMode === 'compact' && (
                    <motion.span
                      layout="position"
                      layoutId="prompt-view-pill"
                      style={{ borderRadius: 9999 }}
                      transition={PILL_SPRING}
                      aria-hidden="true"
                      className="neu-btn-active absolute inset-0 rounded-full"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <List className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.promptViewCompact}</span>
                  </span>
                </button>
              </div>
            </LayoutGroup>
          </div>
        </div>

        {/* Clean Single-Row Filter Bar + Unified Desktop/Mobile Filters Popover */}
        <div className="liquid-glass organic-panel border border-white/80 dark:border-white/10 shadow-[0_8px_24px_-8px_var(--neu-shadow-dark)] p-3.5 sm:p-4 space-y-3 relative z-20">
          <div className="flex flex-col lg:flex-row lg:items-center gap-2.5 sm:gap-3">
            <div className="relative flex-1 min-w-0">
              <Search
                className="w-4 h-4 text-[#008C82] dark:text-[#C2FE06] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="prompt-search-input" className="sr-only">
                {searchPlaceholder}
              </label>
              <input
                id="prompt-search-input"
                type="search"
                value={query}
                onChange={(e) => updateFilter(setQuery, e.target.value)}
                placeholder={searchPlaceholder}
                className="neu-inset w-full rounded-full pl-10 pr-10 py-2.5 text-xs sm:text-sm text-[#002733] dark:text-[#F0F6F6] placeholder:text-[#002733]/50 dark:placeholder:text-[#F0F6F6]/45 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => updateFilter(setQuery, '')}
                  aria-label="Clear prompt search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#002733]/60 dark:text-[#F0F6F6]/60 hover:text-[#002733] dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div ref={popoverContainerRef} className="relative">
                <button
                  type="button"
                  onClick={() => setFiltersOpen((prev) => !prev)}
                  aria-expanded={filtersOpen}
                  aria-controls="prompt-secondary-filters"
                  data-testid="prompt-filters-toggle"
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
                      key="prompt-secondary-filters"
                      id="prompt-secondary-filters"
                      role="region"
                      aria-label={t.mobileFiltersBtn}
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.98 }}
                      transition={MICRO_FADE_TRANSITION}
                      className="neu-panel organic-panel absolute left-0 lg:left-auto lg:right-0 mt-2 w-[min(90vw,390px)] p-4 space-y-4 z-30 border border-white/80 dark:border-white/15 shadow-xl"
                    >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="prompt-domain-select"
                          className="block text-[11px] font-semibold text-[#002733]/70 dark:text-[#F0F6F6]/70 mb-1"
                        >
                          {t.filterDomainLabel}
                        </label>
                        <div className="relative">
                          <select
                            id="prompt-domain-select"
                            value={domain}
                            onChange={(e) =>
                              updateFilter(
                                setDomain,
                                e.target.value as DomainKey | 'all'
                              )
                            }
                            className="neu-inset w-full rounded-full pl-3 pr-7 py-2 text-xs font-medium text-[#002733] dark:text-[#F0F6F6] appearance-none cursor-pointer truncate focus:outline-none"
                          >
                            <option
                              value="all"
                              className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                            >
                              {t.filterAll} ({prompts.length})
                            </option>
                            {facets.domains.map((facet) => (
                              <option
                                key={facet.key}
                                value={facet.key}
                                className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                              >
                                {t.domains[facet.key]} ({facet.count})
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
                          htmlFor="prompt-category-select"
                          className="block text-[11px] font-semibold text-[#002733]/70 dark:text-[#F0F6F6]/70 mb-1"
                        >
                          {t.filterCategoryLabel}
                        </label>
                        <div className="relative">
                          <select
                            id="prompt-category-select"
                            value={category}
                            onChange={(e) =>
                              updateFilter(setCategory, e.target.value)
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
                                key={facet.raw}
                                value={facet.raw}
                                className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                              >
                                {facet.label[lang]} ({facet.count})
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
                        {t.promptComplexityLabel}
                      </span>
                      <LayoutGroup id="prompt-popover-complexity">
                        <div
                          role="group"
                          aria-label={t.promptComplexityLabel}
                          className="neu-inset p-1 rounded-full inline-flex items-center gap-0.5 flex-wrap"
                        >
                          {COMPLEXITIES.map((lvl) => {
                            const active = complexity === lvl;
                            return (
                              <button
                                key={lvl}
                                type="button"
                                onClick={() => updateFilter(setComplexity, lvl)}
                                aria-pressed={active}
                                className={`relative px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                                  active
                                    ? 'text-white font-semibold'
                                    : 'text-[#002733]/75 dark:text-[#F0F6F6]/75 hover:text-[#002733] dark:hover:text-white'
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layout="position"
                                    layoutId="prompt-popover-complexity-pill"
                                    style={{ borderRadius: 9999 }}
                                    transition={PILL_SPRING}
                                    aria-hidden="true"
                                    className="neu-btn-active absolute inset-0 rounded-full"
                                  />
                                )}
                                <span className="relative z-10">
                                  {t.promptComplexities[lvl]}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </LayoutGroup>
                    </div>

                    <div className="space-y-1.5">
                      <span className="block text-[11px] font-semibold text-[#002733]/70 dark:text-[#F0F6F6]/70">
                        {t.filterLicenseLabel}
                      </span>
                      <LayoutGroup id="prompt-popover-license">
                        <div
                          role="group"
                          aria-label={t.filterLicenseLabel}
                          className="neu-inset p-1 rounded-full inline-flex items-center gap-0.5 flex-wrap"
                        >
                          {(
                            [
                              { value: 'all', label: t.filterLicenseShort.all },
                              {
                                value: 'Copilot 365 (Premium)',
                                label: t.filterLicenseShort.premium,
                                count: premiumCount,
                              },
                              {
                                value: 'Copilot Chat',
                                label: t.filterLicenseShort.chat,
                                count: chatCount,
                              },
                            ] as const
                          ).map((opt) => {
                            const active = license === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => updateFilter(setLicense, opt.value)}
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
                                    layoutId="prompt-popover-license-pill"
                                    style={{ borderRadius: 9999 }}
                                    transition={PILL_SPRING}
                                    aria-hidden="true"
                                    className="neu-btn-active absolute inset-0 rounded-full"
                                  />
                                )}
                                <span className="relative z-10 inline-flex items-center gap-1">
                                  <span>{opt.label}</span>
                                  {'count' in opt && (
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

              {/* Pinned Prompts Toggle & Share Kit */}
              <button
                type="button"
                onClick={() => updateFilter(setOnlyPinned, !onlyPinned)}
                aria-pressed={onlyPinned}
                className={`px-3 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  onlyPinned
                    ? 'neu-btn-active'
                    : 'neu-btn text-[#002733] dark:text-[#F0F6F6]'
                }`}
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${
                    onlyPinned
                      ? 'text-[#C2FE06] fill-[#C2FE06]'
                      : 'text-[#008C82] dark:text-[#C2FE06]'
                  }`}
                  aria-hidden="true"
                />
                <span>{t.filterPinnedOnly}</span>
                <span className="font-mono-tabular opacity-75">
                  (<AnimatedBadgeCount value={pinnedPromptIds.length} />)
                </span>
              </button>

              {pinnedTotalCount > 0 && (
                <button
                  type="button"
                  onClick={onCopyKitUrl}
                  title={t.shareKitBtn}
                  className="neu-btn px-3 py-2 rounded-full text-xs font-semibold text-[#002733] dark:text-[#F0F6F6] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Link2 className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
                  <span>{t.shareKitBtn}</span>
                </button>
              )}

              {(hasActiveFilters || Boolean(sharedKit?.onlyKit)) && (
                <button
                  type="button"
                  onClick={() => {
                    resetAllFilters();
                    if (sharedKit?.onlyKit) {
                      sharedKit.onToggleOnlyKit();
                    }
                  }}
                  className="neu-btn-ghost px-2.5 py-1.5 rounded-full text-xs font-semibold text-[#008C82] dark:text-[#C2FE06] flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>{t.clearFilters}</span>
                </button>
              )}
            </div>
          </div>

          {/* Purchasing Role / Track Filter Strip + My License Switcher */}
          <div className="pt-2.5 border-t border-[#002733]/8 dark:border-white/8 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              <span className="text-[11px] font-semibold text-[#002733]/55 dark:text-[#F0F6F6]/55 mr-1">
                {t.filterTrackLabel}:
              </span>
              <LayoutGroup id="prompt-track-tabs">
                <div
                  role="tablist"
                  aria-label={t.filterTrackLabel}
                  className="flex flex-wrap items-center gap-1"
                >
                  {PURCHASING_TRACKS.map((trackKey, index) => {
                    const isActive = track === trackKey;
                    return (
                      <button
                        key={trackKey}
                        ref={(el) => {
                          trackTabRefs.current[index] = el;
                        }}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        tabIndex={isActive ? 0 : -1}
                        onClick={() => updateFilter(setTrack, trackKey)}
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
                            layoutId="prompt-track-pill"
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

            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[11px] font-semibold text-[#002733]/55 dark:text-[#F0F6F6]/55">
                {t.myLicenseLabel}:
              </span>
              <LayoutGroup id="prompt-license-profile">
                <div
                  role="group"
                  aria-label={t.myLicenseLabel}
                  className="neu-inset p-0.5 rounded-full inline-flex items-center gap-0.5"
                >
                  {(
                    [
                      { value: 'all', label: t.myLicenseAll },
                      { value: 'Copilot Chat', label: t.myLicenseChat },
                      { value: 'Copilot 365 (Premium)', label: t.myLicensePremium },
                    ] as const
                  ).map((opt) => {
                    const active = licenseProfile === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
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
                            layoutId="prompt-license-pill"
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

          <AnimatePresence>
            {sharedKit && (
              <motion.div
                key="prompt-shared-kit-banner"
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
                    className="neu-btn px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer"
                  >
                    {sharedKit.onlyKit ? t.sharedKitShowAllBtn : t.sharedKitFilterBtn}
                  </button>
                  <button
                    type="button"
                    onClick={sharedKit.onMergeKit}
                    className="neu-btn-primary px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer"
                  >
                    {t.sharedKitMergeBtn}
                  </button>
                  <button
                    type="button"
                    onClick={sharedKit.onDismissKit}
                    className="neu-btn-ghost px-2 py-1 rounded-full text-[11px] font-medium text-[#002733]/70 dark:text-[#F0F6F6]/70 cursor-pointer"
                  >
                    {t.sharedKitDismissBtn}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Loading, Empty State, Visual Banner Prompt Grid, or Compact Scannable List */}
      {promptsLoading && prompts.length === 0 ? (
        <div
          data-testid="prompts-loading"
          className="neu-panel organic-panel p-10 text-center space-y-2"
        >
          <p className="text-sm font-semibold text-[#002733] dark:text-white">
            {t.promptsLoadingLabel}
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="neu-panel organic-panel p-10 text-center space-y-3">
          <h2 className="text-lg font-bold text-[#002733] dark:text-white">
            {t.promptEmptyTitle}
          </h2>
          <p className="text-sm text-[#002733]/70 dark:text-[#F0F6F6]/70 max-w-md mx-auto">
            {t.promptEmptyBody}
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="neu-btn-primary px-5 py-2 rounded-full text-xs font-semibold cursor-pointer"
          >
            {t.emptyResetBtn}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {viewMode === 'compact' ? (
            <div data-testid="prompts-compact-list" className="space-y-3">
              {visiblePrompts.map((item, idx) => {
                const isPinned = pinnedPromptIds.includes(item.id);
                const isFocused = matchedDeepLinkedPromptId === item.id;
                const isCopied = copiedId === item.id;
                const isLinkCopied = copiedLinkId === item.id;
                const rawTemplate = item.promptText[lang];
                const variables = extractPromptVariables(rawTemplate);
                const hasFilledValues = variables.some((v) =>
                  Boolean(sessionVariables[v]?.trim())
                );
                const populatedText = populatePromptVariables(
                  rawTemplate,
                  sessionVariables
                );
                const isFillerOpen = Boolean(openFillers[item.id]);
                const recommendedAgent = recommendAgentForPrompt(item, agents);
                const complexityKey = normalizePromptComplexity(item.complexity);
                const isPremiumPrompt =
                  item.recommendedTool === 'Copilot 365 (Premium)';
                const launchUrl = recommendedAgent
                  ? validateAgentLaunchUrl(recommendedAgent.url).normalizedUrl
                  : DEFAULT_M365_CHAT_URL;

                return (
                  <FirstViewportReveal key={item.id} index={idx}>
                    <article
                      ref={(el) => {
                        cardRefs.current[item.id] = el;
                      }}
                    data-testid={`prompt-row-${item.id}`}
                    data-focused-prompt={isFocused ? 'true' : undefined}
                    className={`prompt-row-cv neu-list-row organic-panel p-4 sm:px-5 sm:py-4 space-y-3 ${
                      isFocused
                        ? '!border-2 !border-[#008C82] dark:!border-[#C2FE06]'
                        : ''
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
                      <div className="min-w-0 flex-1 flex items-start gap-3 sm:gap-4">
                        <span className="font-mono-tabular text-xs font-bold text-[#008C82] dark:text-[#C2FE06] shrink-0 pt-0.5 w-16">
                          {item.code || item.id}
                        </span>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#002733]/68 dark:text-[#F0F6F6]/68">
                            <span>{t.promptComplexities[complexityKey]}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular font-semibold">
                              {isPremiumPrompt
                                ? t.filterLicenseShort.premium
                                : t.filterLicenseShort.chat}
                            </span>
                            {recommendedAgent && (
                              <>
                                <span aria-hidden="true">·</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onRecordRecent?.('agent', recommendedAgent.id);
                                    onSelectAgent(recommendedAgent);
                                  }}
                                  className="inline-flex items-center gap-1 text-[#006861] dark:text-[#C2FE06] font-semibold cursor-pointer hover:underline"
                                >
                                  <Bot className="w-3 h-3 shrink-0" aria-hidden="true" />
                                  <span className="truncate max-w-[180px]">
                                    {recommendedAgent.title[lang]}
                                  </span>
                                </button>
                              </>
                            )}
                          </div>

                          <h3 className="text-sm sm:text-[15px] font-bold text-[#002733] dark:text-white leading-snug">
                            {item.title[lang]}
                          </h3>
                          <p className="text-xs text-[#002733]/75 dark:text-[#F0F6F6]/75 line-clamp-2">
                            {hasFilledValues ? populatedText : rawTemplate}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0 pl-0 sm:pl-2">
                        <button
                          type="button"
                          onClick={() => onTogglePinPrompt(item.id)}
                          aria-pressed={isPinned}
                          aria-label={isPinned ? t.promptUnpinLabel : t.promptPinLabel}
                          className={`press-scale p-2 rounded-full cursor-pointer ${
                            isPinned
                              ? 'text-[#008C82] dark:text-[#C2FE06] bg-[#008C82]/12 dark:bg-[#C2FE06]/14'
                              : 'neu-btn-ghost text-[#002733]/55 dark:text-[#F0F6F6]/55 hover:text-[#008C82] dark:hover:text-[#C2FE06]'
                          }`}
                        >
                          <Bookmark
                            className={`w-3.5 h-3.5 ${isPinned ? 'fill-current' : ''}`}
                            aria-hidden="true"
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleCopyShareLink(item)}
                          aria-label={`${t.copyPromptLinkBtn}: ${item.code || item.id}`}
                          title={t.copyPromptLinkBtn}
                          data-testid={`prompt-share-btn-${item.id}`}
                          className="neu-btn-ghost w-8 h-8 rounded-full flex items-center justify-center text-[#002733]/65 dark:text-[#F0F6F6]/65 hover:text-[#008C82] dark:hover:text-[#C2FE06] cursor-pointer"
                        >
                          {isLinkCopied ? (
                            <Check className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
                          ) : (
                            <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>

                        {variables.length > 0 && (
                          <button
                            type="button"
                            onClick={() => toggleFiller(item.id)}
                            aria-expanded={isFillerOpen}
                            aria-label={`${t.promptFillVarsBtn}: ${variables.length}`}
                            title={t.promptFillVarsBtn}
                            className={`px-2.5 py-1.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                              isFillerOpen || hasFilledValues
                                ? 'neu-btn-active'
                                : 'neu-btn-ghost text-[#002733]/75 dark:text-[#F0F6F6]/75'
                            }`}
                          >
                            <SlidersHorizontal className="w-3 h-3" aria-hidden="true" />
                            <span className="font-mono-tabular">{variables.length}</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            void handleCopyPromptText(
                              item.id,
                              hasFilledValues ? populatedText : rawTemplate,
                              false
                            )
                          }
                          className="neu-btn px-3 py-1.5 rounded-full text-xs font-semibold text-[#002733] dark:text-[#F0F6F6] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <AnimatedCopyIcon
                            copied={isCopied}
                            className="w-3.5 h-3.5"
                            copyClassName="text-[#008C82] dark:text-[#C2FE06]"
                          />
                          <span>{isCopied ? t.copiedBtn : t.copyPromptBtn}</span>
                        </button>

                        <a
                          href={launchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            void handleCopyPromptText(
                              item.id,
                              hasFilledValues ? populatedText : rawTemplate,
                              false
                            )
                          }
                          className="group neu-btn-primary px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          <span>{t.promptCopyAndOpenBtn}</span>
                          <ExternalLink
                            className="w-3 h-3 text-[#C2FE06] icon-nudge-ne"
                            aria-hidden="true"
                          />
                        </a>
                      </div>
                    </div>

                    <AnimatePresence initial={false}>
                      {isFillerOpen && variables.length > 0 && (
                        <motion.div
                          key={`filler-compact-${item.id}`}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={MICRO_FADE_TRANSITION}
                          className="overflow-hidden"
                        >
                          <div className="pt-2.5 border-t border-[#002733]/10 dark:border-white/10 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-[11px] font-medium text-[#002733]/70 dark:text-[#F0F6F6]/70">
                                {t.promptVarInputHint}
                              </p>
                              {hasFilledValues && (
                                <button
                                  type="button"
                                  onClick={() => clearTokens(variables)}
                                  className="text-[11px] font-semibold text-[#008C82] dark:text-[#C2FE06] hover:underline cursor-pointer"
                                >
                                  {t.promptResetVarsBtn}
                                </button>
                              )}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              {variables.map((varToken) => {
                                const cleanLabel = varToken.replace(/^[[<]|[\]>]$/g, '');
                                return (
                                  <label key={varToken} className="space-y-1 min-w-0">
                                    <span className="block text-[11px] font-semibold text-[#002733]/80 dark:text-[#F0F6F6]/80 truncate">
                                      {cleanLabel}
                                    </span>
                                    <input
                                      type="text"
                                      value={sessionVariables[varToken] ?? ''}
                                      onChange={(e) =>
                                        updateSessionVariable(varToken, e.target.value)
                                      }
                                      placeholder={varToken}
                                      className="w-full rounded-xl px-2.5 py-1.5 text-xs bg-[#F6FAFA] dark:bg-[#0B1920] text-[#002733] dark:text-white border border-[#002733]/15 dark:border-white/15 focus:outline-none"
                                    />
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </article>
                  </FirstViewportReveal>
                );
              })}
            </div>
          ) : (
            <div
              data-testid="prompts-grid"
              className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-7"
            >
              {visiblePrompts.map((item, idx) => {
                const isPinned = pinnedPromptIds.includes(item.id);
                const isFocused = matchedDeepLinkedPromptId === item.id;
                const isCopied = copiedId === item.id;
                const isRawCopied = copiedRawId === item.id;
                const isLinkCopied = copiedLinkId === item.id;
                const rawTemplate = item.promptText[lang];
                const segments = splitPromptVariables(rawTemplate);
                const variables = extractPromptVariables(rawTemplate);
                const hasFilledValues = variables.some((v) =>
                  Boolean(sessionVariables[v]?.trim())
                );
                const populatedText = populatePromptVariables(
                  rawTemplate,
                  sessionVariables
                );
                const isFillerOpen = Boolean(openFillers[item.id]);
                const recommendedAgent = recommendAgentForPrompt(item, agents);
                const launchUrl = recommendedAgent
                  ? validateAgentLaunchUrl(recommendedAgent.url).normalizedUrl
                  : DEFAULT_M365_CHAT_URL;

                return (
                  <FirstViewportReveal key={item.id} index={idx} className="h-full">
                    <article
                      ref={(el) => {
                        cardRefs.current[item.id] = el;
                      }}
                      data-testid={`prompt-card-${item.id}`}
                      data-focused-prompt={isFocused ? 'true' : undefined}
                      className={`prompt-card-cv neu-card organic-card p-5 sm:p-6 flex flex-col justify-between gap-4 h-full ${
                      isFocused
                        ? '!border-2 !border-[#008C82] dark:!border-[#C2FE06]'
                        : ''
                    }`}
                  >
                    <div className="space-y-4">
                      {/* Visual Banner Header with Official Palette & SVG Motif */}
                      <PromptBanner prompt={item} lang={lang} t={t} />

                      {/* Recommended Agent Link & Pin/Share Controls */}
                      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
                        {recommendedAgent ? (
                          <button
                            type="button"
                            onClick={() => {
                              onRecordRecent?.('agent', recommendedAgent.id);
                              onSelectAgent(recommendedAgent);
                            }}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#006861] dark:text-[#C2FE06] hover:underline cursor-pointer max-w-full"
                          >
                            <Bot className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span className="text-[#002733]/60 dark:text-[#F0F6F6]/60 shrink-0">
                              {t.promptRecommendedAgentLabel}:
                            </span>
                            <span className="font-semibold truncate">
                              {recommendedAgent.title[lang]}
                            </span>
                          </button>
                        ) : (
                          <span />
                        )}

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleCopyShareLink(item)}
                            aria-label={`${t.copyPromptLinkBtn}: ${item.code || item.id}`}
                            title={t.copyPromptLinkBtn}
                            data-testid={`prompt-share-btn-${item.id}`}
                            className="neu-btn-ghost w-8 h-8 rounded-full flex items-center justify-center text-[#002733]/55 dark:text-[#F0F6F6]/55 hover:text-[#008C82] dark:hover:text-[#C2FE06] cursor-pointer"
                          >
                            {isLinkCopied ? (
                              <Check className="w-4 h-4 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
                            ) : (
                              <Link2 className="w-4 h-4" aria-hidden="true" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => onTogglePinPrompt(item.id)}
                            aria-pressed={isPinned}
                            aria-label={
                              isPinned
                                ? `${t.promptUnpinLabel}: ${item.title[lang]}`
                                : `${t.promptPinLabel}: ${item.title[lang]}`
                            }
                            title={isPinned ? t.promptUnpinLabel : t.promptPinLabel}
                            className={`press-scale w-8 h-8 rounded-full flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                              isPinned
                                ? 'text-[#008C82] dark:text-[#C2FE06] bg-[#008C82]/12 dark:bg-[#C2FE06]/14'
                                : 'neu-btn-ghost text-[#002733]/45 dark:text-[#F0F6F6]/45 hover:text-[#008C82] dark:hover:text-[#C2FE06]'
                            }`}
                          >
                            <Bookmark
                              className={`w-4 h-4 ${isPinned ? 'fill-current' : ''}`}
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      </div>

                      {/* HERO ELEMENT: Unboxed Prompt Text with Live Variable Highlighting & Session-Aware Filler */}
                      <div className="px-0.5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-[#008C82] dark:text-[#C2FE06]">
                            {t.promptTemplateLabel}
                          </span>

                          {variables.length > 0 && (
                            <button
                              type="button"
                              onClick={() => toggleFiller(item.id)}
                              aria-expanded={isFillerOpen}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                                isFillerOpen || hasFilledValues
                                  ? 'neu-btn-active'
                                  : 'neu-btn-ghost text-[#002733]/75 dark:text-[#F0F6F6]/75'
                              }`}
                            >
                              <SlidersHorizontal className="w-3 h-3" aria-hidden="true" />
                              <span>
                                {isFillerOpen
                                  ? t.promptFillVarsHideBtn
                                  : `${t.promptFillVarsBtn} (${variables.length})`}
                              </span>
                            </button>
                          )}
                        </div>

                        <p className="text-[14px] sm:text-[15px] font-medium text-[#002733] dark:text-white leading-relaxed">
                          {segments.map((seg, idx) => {
                            if (!seg.isVariable) {
                              return <span key={idx}>{seg.text}</span>;
                            }
                            const filledVal = sessionVariables[seg.text]?.trim();
                            return (
                              <mark
                                key={idx}
                                className={`font-mono font-semibold px-1.5 py-0.5 rounded-md mx-0.5 ${
                                  filledVal
                                    ? 'bg-[#008C82]/22 dark:bg-[#C2FE06]/24 text-[#002733] dark:text-[#C2FE06] underline decoration-[#008C82]/60 dark:decoration-[#C2FE06]/60'
                                    : 'bg-[#008C82]/14 dark:bg-[#C2FE06]/18 text-[#006861] dark:text-[#C2FE06]'
                                }`}
                              >
                                {filledVal || seg.text}
                              </mark>
                            );
                          })}
                        </p>

                        {/* Collapsible Inline Interactive Variable Filler */}
                        <AnimatePresence initial={false}>
                          {isFillerOpen && variables.length > 0 && (
                            <motion.div
                              key={`filler-card-${item.id}`}
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={MICRO_FADE_TRANSITION}
                              className="overflow-hidden"
                            >
                              <div className="pt-3 border-t border-[#002733]/8 dark:border-white/10 space-y-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <p className="text-[11px] font-medium text-[#002733]/70 dark:text-[#F0F6F6]/70">
                                    {t.promptVarInputHint}
                                  </p>
                                  {hasFilledValues && (
                                    <button
                                      type="button"
                                      onClick={() => clearTokens(variables)}
                                      className="text-[11px] font-semibold text-[#008C82] dark:text-[#C2FE06] hover:underline cursor-pointer shrink-0"
                                    >
                                      {t.promptResetVarsBtn}
                                    </button>
                                  )}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  {variables.map((varToken) => {
                                    const cleanLabel = varToken.replace(/^[[<]|[\]>]$/g, '');
                                    return (
                                      <label key={varToken} className="space-y-1 min-w-0">
                                        <span className="block text-[11px] font-semibold text-[#002733]/80 dark:text-[#F0F6F6]/80 truncate">
                                          {cleanLabel}
                                        </span>
                                        <input
                                          type="text"
                                          value={sessionVariables[varToken] ?? ''}
                                          onChange={(e) =>
                                            updateSessionVariable(varToken, e.target.value)
                                          }
                                          placeholder={varToken}
                                          className="w-full rounded-xl px-2.5 py-1.5 text-xs bg-[#F6FAFA] dark:bg-[#0B1920] text-[#002733] dark:text-white border border-[#002733]/15 dark:border-white/15 focus:outline-none"
                                        />
                                      </label>
                                    );
                                  })}
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Supporting Operational Tip separated cleanly */}
                      <p className="pt-3 border-t border-[#002733]/8 dark:border-white/8 text-xs sm:text-[13px] text-[#002733]/72 dark:text-[#F0F6F6]/72 leading-relaxed px-0.5">
                        {item.contextTip[lang]}
                      </p>
                    </div>

                    {/* Clean Action Footer with Copy & Copy + Open */}
                    <div className="pt-3 border-t border-[#002733]/8 dark:border-white/10 flex flex-wrap items-center justify-between gap-2.5">
                      <span className="text-xs text-[#002733]/65 dark:text-[#F0F6F6]/65 truncate">
                        {item.author}
                      </span>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {hasFilledValues && (
                          <button
                            type="button"
                            onClick={() =>
                              void handleCopyPromptText(item.id, rawTemplate, true)
                            }
                            className="neu-btn-ghost px-3 py-2 rounded-full text-xs font-medium text-[#002733]/80 dark:text-[#F0F6F6]/80 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                          >
                            {isRawCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
                                <span>{t.copiedBtn}</span>
                              </>
                            ) : (
                              <span>{t.promptCopyRawBtn}</span>
                            )}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            void handleCopyPromptText(
                              item.id,
                              hasFilledValues ? populatedText : rawTemplate,
                              false
                            )
                          }
                          className="neu-btn px-3.5 py-2 rounded-full text-xs font-semibold text-[#002733] dark:text-[#F0F6F6] flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                        >
                          <AnimatedCopyIcon
                            copied={isCopied}
                            className="w-3.5 h-3.5"
                            copyClassName="text-[#008C82] dark:text-[#C2FE06]"
                          />
                          <span>
                            {isCopied
                              ? t.copiedBtn
                              : hasFilledValues
                                ? t.promptCopyPopulatedBtn
                                : t.copyPromptBtn}
                          </span>
                        </button>

                        <a
                          href={launchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            void handleCopyPromptText(
                              item.id,
                              hasFilledValues ? populatedText : rawTemplate,
                              false
                            )
                          }
                          className="group neu-btn-primary px-3.5 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <span>{t.promptCopyAndOpenBtn}</span>
                          <ExternalLink
                            className="w-3.5 h-3.5 text-[#C2FE06] icon-nudge-ne"
                            aria-hidden="true"
                          />
                        </a>
                      </div>
                    </div>
                    </article>
                  </FirstViewportReveal>
                );
              })}
            </div>
          )}

          {/* Progressive Load More Controls for 139 Prompts */}
          {visibleLimit < filtered.length && (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
                className="neu-btn px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-[#002733] dark:text-[#F0F6F6] cursor-pointer whitespace-nowrap"
              >
                {t.promptShowMoreBtn} (
                {Math.min(PAGE_SIZE, filtered.length - visibleLimit)})
              </button>
              <button
                type="button"
                onClick={() => setVisibleLimit(filtered.length)}
                className="neu-btn-primary px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                {t.promptShowAllBtn} ({filtered.length})
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

