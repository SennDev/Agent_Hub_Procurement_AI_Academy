import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Bot,
  Briefcase,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { Translations } from '../i18n/translations';
import {
  AgentItem,
  DomainKey,
  Language,
  LicenseTier,
  PromptComplexity,
  PromptItem,
  PurchasingTrackKey,
} from '../types/catalog';
import {
  DEFAULT_M365_CHAT_URL,
  derivePromptFacets,
  extractPromptVariables,
  filterPrompts,
  populatePromptVariables,
  PURCHASING_TRACKS,
  recommendAgentForPrompt,
  sanitizeSessionVariablesMap,
  splitPromptVariables,
  validateAgentLaunchUrl,
} from '../utils/catalogLogic';
import { PromptBanner } from './PromptBanner';

interface PromptLibraryProps {
  prompts: PromptItem[];
  agents: AgentItem[];
  pinnedPromptIds: string[];
  focusedPromptRef?: string | null;
  onTogglePinPrompt: (promptId: string) => void;
  onSelectAgent: (agent: AgentItem) => void;
  onClearFocusedPrompt?: () => void;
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
    const saved = sessionStorage.getItem(SESSION_VARS_KEY);
    if (!saved) return {};
    return sanitizeSessionVariablesMap(JSON.parse(saved) as unknown);
  } catch {
    return {};
  }
}

export function PromptLibrary({
  prompts,
  agents,
  pinnedPromptIds,
  focusedPromptRef,
  onTogglePinPrompt,
  onSelectAgent,
  onClearFocusedPrompt,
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
  const [visibleLimit, setVisibleLimit] = useState<number>(PAGE_SIZE);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedRawId, setCopiedRawId] = useState<string | null>(null);
  const [openFillers, setOpenFillers] = useState<Record<string, boolean>>({});
  const [sessionVariables, setSessionVariables] = useState<Record<string, string>>(
    loadSessionVariables
  );

  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    try {
      if (Object.keys(sessionVariables).length === 0) {
        sessionStorage.removeItem(SESSION_VARS_KEY);
      } else {
        sessionStorage.setItem(SESSION_VARS_KEY, JSON.stringify(sessionVariables));
      }
    } catch {
      // Ignore storage quota or sandbox restrictions
    }
  }, [sessionVariables]);

  const facets = useMemo(() => derivePromptFacets(prompts), [prompts]);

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
        pinnedPromptIds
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
  }, [matchedDeepLinkedPromptId, filtered, visibleLimit]);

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
    String(prompts.length)
  );

  const hasActiveFilters =
    query.trim().length > 0 ||
    domain !== 'all' ||
    category !== 'all' ||
    complexity !== 'all' ||
    license !== 'all' ||
    track !== 'all' ||
    onlyPinned;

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

  const handleCopyPromptText = async (
    promptId: string,
    textToCopy: string,
    isRaw = false
  ) => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      if (isRaw) {
        setCopiedRawId(promptId);
        setTimeout(() => setCopiedRawId((prev) => (prev === promptId ? null : prev)), 2000);
      } else {
        setCopiedId(promptId);
        setTimeout(() => setCopiedId((prev) => (prev === promptId ? null : prev)), 2000);
      }
    } catch {
      if (isRaw) setCopiedRawId(null);
      else setCopiedId(null);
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
      {/* Editorial Header & Live Counter */}
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2">
            <h1
              id="prompt-library-heading"
              className="text-2xl sm:text-3xl font-bold text-[#002733] dark:text-white tracking-tight [text-wrap:balance]"
            >
              {t.promptSectionTitle}
            </h1>
            <p className="text-sm sm:text-base text-[#002733]/75 dark:text-[#F0F6F6]/75 max-w-3xl">
              {t.promptSectionSubtitle}
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#008C82] dark:text-[#C2FE06]">
                <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t.promptVariableHint}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#002733]/65 dark:text-[#F0F6F6]/65">
                <ShieldCheck
                  className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06] shrink-0"
                  aria-hidden="true"
                />
                <span>{t.promptGovernanceTip}</span>
              </span>
              {activeSessionVarCount > 0 && (
                <span className="inline-flex items-center gap-2 text-[#008C82] dark:text-[#C2FE06] font-medium">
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

          <p
            data-testid="prompt-results-count"
            className="text-xs sm:text-sm font-mono-tabular text-[#002733]/70 dark:text-[#F0F6F6]/70 whitespace-nowrap shrink-0"
          >
            {t.showingCount}{' '}
            <span className="font-bold text-[#002733] dark:text-white">
              {filtered.length}
            </span>{' '}
            {t.ofTotal}{' '}
            <span className="font-semibold text-[#002733] dark:text-white">
              {prompts.length}
            </span>{' '}
            {t.promptsUnit}
          </p>
        </div>

        {/* Unified Multi-Facet Filter Bar */}
        <div className="liquid-glass organic-panel border border-white/80 dark:border-white/10 shadow-[0_8px_24px_-8px_var(--neu-shadow-dark)] p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-col xl:flex-row xl:items-center gap-3">
            {/* Search Input */}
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

            {/* Domain & Category Selects */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="relative">
                <label htmlFor="prompt-domain-select" className="sr-only">
                  {t.filterDomainLabel}
                </label>
                <select
                  id="prompt-domain-select"
                  value={domain}
                  onChange={(e) =>
                    updateFilter(setDomain, e.target.value as DomainKey | 'all')
                  }
                  className="neu-inset rounded-full pl-3.5 pr-8 py-2 text-xs font-medium text-[#002733] dark:text-[#F0F6F6] appearance-none cursor-pointer max-w-[220px] truncate focus:outline-none"
                >
                  <option
                    value="all"
                    className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                  >
                    {t.filterDomainLabel}: {t.filterAll} ({prompts.length})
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
                  className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
              </div>

              <div className="relative">
                <label htmlFor="prompt-category-select" className="sr-only">
                  {t.filterCategoryLabel}
                </label>
                <select
                  id="prompt-category-select"
                  value={category}
                  onChange={(e) => updateFilter(setCategory, e.target.value)}
                  className="neu-inset rounded-full pl-3.5 pr-8 py-2 text-xs font-medium text-[#002733] dark:text-[#F0F6F6] appearance-none cursor-pointer max-w-[215px] truncate focus:outline-none"
                >
                  <option
                    value="all"
                    className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                  >
                    {t.filterCategoryLabel}: {t.filterAll}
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
                  className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          {/* Complexity, License & Pinned Favorites Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Complexity Pill */}
              <div
                role="group"
                aria-label={t.promptComplexityLabel}
                className="neu-inset p-1 rounded-full inline-flex items-center gap-0.5 flex-wrap"
              >
                {COMPLEXITIES.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => updateFilter(setComplexity, lvl)}
                    aria-pressed={complexity === lvl}
                    className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer ${
                      complexity === lvl
                        ? 'neu-btn-active font-semibold'
                        : 'text-[#002733]/75 dark:text-[#F0F6F6]/75 hover:text-[#002733] dark:hover:text-white'
                    }`}
                  >
                    {t.promptComplexities[lvl]}
                  </button>
                ))}
              </div>

              {/* License Pill */}
              <div
                role="group"
                aria-label={t.filterLicenseLabel}
                className="neu-inset p-1 rounded-full inline-flex items-center gap-0.5"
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
                      className={`px-2.5 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                        active
                          ? 'neu-btn-active font-semibold'
                          : 'text-[#002733]/75 dark:text-[#F0F6F6]/75 hover:text-[#002733] dark:hover:text-white'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {'count' in opt && (
                        <span className="font-mono-tabular text-[10px] opacity-75">
                          {opt.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Pinned Prompts Toggle */}
              <button
                type="button"
                onClick={() => updateFilter(setOnlyPinned, !onlyPinned)}
                aria-pressed={onlyPinned}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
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
                  ({pinnedPromptIds.length})
                </span>
              </button>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="neu-btn px-3 py-1.5 rounded-full text-xs font-semibold text-[#002733] dark:text-[#F0F6F6] flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw
                  className="w-3 h-3 text-[#008C82] dark:text-[#C2FE06]"
                  aria-hidden="true"
                />
                <span>{t.clearFilters}</span>
              </button>
            )}
          </div>

          {/* Purchasing Role / Track Filter Strip */}
          <div className="pt-2 border-t border-[#002733]/8 dark:border-white/8 flex flex-wrap items-center gap-2">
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
                const isActive = track === trackKey;
                return (
                  <button
                    key={trackKey}
                    type="button"
                    onClick={() => updateFilter(setTrack, trackKey)}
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
        </div>
      </div>

      {/* Empty State or Visual Banner Prompt Grid */}
      {filtered.length === 0 ? (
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
          <div
            data-testid="prompts-grid"
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            {visiblePrompts.map((item) => {
              const isPinned = pinnedPromptIds.includes(item.id);
              const isFocused = matchedDeepLinkedPromptId === item.id;
              const isCopied = copiedId === item.id;
              const isRawCopied = copiedRawId === item.id;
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
                <article
                  key={item.id}
                  ref={(el) => {
                    cardRefs.current[item.id] = el;
                  }}
                  data-testid={`prompt-card-${item.id}`}
                  data-focused-prompt={isFocused ? 'true' : undefined}
                  className={`neu-card organic-card p-4 sm:p-5 flex flex-col justify-between gap-4 transition-shadow ${
                    isFocused
                      ? 'ring-2 ring-[#008C82] dark:ring-[#C2FE06] shadow-[0_0_0_4px_rgba(0,140,130,0.12)]'
                      : ''
                  }`}
                >
                  <div className="space-y-3.5">
                    {/* Visual Banner Header with Official Palette & SVG Motif */}
                    <PromptBanner prompt={item} lang={lang} t={t} />

                    {/* Recommended Agent Chip & Pin Toggle Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
                      {recommendedAgent ? (
                        <button
                          type="button"
                          onClick={() => onSelectAgent(recommendedAgent)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#008C82]/10 dark:bg-[#C2FE06]/12 text-[#006861] dark:text-[#C2FE06] hover:bg-[#008C82]/18 dark:hover:bg-[#C2FE06]/20 transition-colors cursor-pointer max-w-full"
                        >
                          <Bot className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span className="opacity-75 shrink-0">
                            {t.promptRecommendedAgentLabel}:
                          </span>
                          <span className="font-semibold truncate">
                            {recommendedAgent.title[lang]}
                          </span>
                        </button>
                      ) : (
                        <span />
                      )}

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
                        className={`p-1.5 rounded-full transition-colors shrink-0 cursor-pointer ${
                          isPinned
                            ? 'text-[#008C82] dark:text-[#C2FE06] bg-[#008C82]/12 dark:bg-[#C2FE06]/14'
                            : 'text-[#002733]/40 dark:text-[#F0F6F6]/40 hover:text-[#008C82] dark:hover:text-[#C2FE06]'
                        }`}
                      >
                        <Bookmark
                          className={`w-4 h-4 ${isPinned ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    {/* HERO ELEMENT: The Prompt Text Itself with Live Variable Highlighting & Session-Aware Filler */}
                    <div className="neu-inset rounded-2xl p-4 sm:p-5 space-y-3 border border-[#008C82]/25 dark:border-[#C2FE06]/25">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#008C82] dark:text-[#C2FE06]">
                          <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{t.promptTemplateLabel}</span>
                        </div>

                        {variables.length > 0 && (
                          <button
                            type="button"
                            onClick={() => toggleFiller(item.id)}
                            aria-expanded={isFillerOpen}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                              isFillerOpen || hasFilledValues
                                ? 'neu-btn-active'
                                : 'neu-btn text-[#002733] dark:text-[#F0F6F6]'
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

                      <p className="text-[13.5px] sm:text-[15px] font-medium text-[#002733] dark:text-white leading-relaxed">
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
                                  ? 'bg-[#008C82]/25 dark:bg-[#C2FE06]/28 text-[#002733] dark:text-[#C2FE06] underline decoration-[#008C82]/60 dark:decoration-[#C2FE06]/60'
                                  : 'bg-[#008C82]/16 dark:bg-[#C2FE06]/20 text-[#006861] dark:text-[#C2FE06]'
                              }`}
                            >
                              {filledVal || seg.text}
                            </mark>
                          );
                        })}
                      </p>

                      {/* Collapsible Inline Interactive Variable Filler */}
                      {isFillerOpen && variables.length > 0 && (
                        <div className="pt-3 border-t border-[#002733]/10 dark:border-white/10 space-y-2.5">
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
                      )}
                    </div>

                    {/* Supporting Description / Operational Tip */}
                    <p className="text-xs sm:text-[13px] text-[#002733]/75 dark:text-[#F0F6F6]/75 leading-relaxed px-1">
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
                          onClick={() => handleCopyPromptText(item.id, rawTemplate, true)}
                          className="neu-btn px-3 py-2 rounded-full text-xs font-medium text-[#002733]/80 dark:text-[#F0F6F6]/80 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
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
                          handleCopyPromptText(
                            item.id,
                            hasFilledValues ? populatedText : rawTemplate,
                            false
                          )
                        }
                        className="neu-btn px-3.5 py-2 rounded-full text-xs font-semibold text-[#002733] dark:text-[#F0F6F6] flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        {isCopied ? (
                          <>
                            <Check
                              className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]"
                              aria-hidden="true"
                            />
                            <span>{t.copiedBtn}</span>
                          </>
                        ) : (
                          <>
                            <Copy
                              className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]"
                              aria-hidden="true"
                            />
                            <span>
                              {hasFilledValues ? t.promptCopyPopulatedBtn : t.copyPromptBtn}
                            </span>
                          </>
                        )}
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
                        className="neu-btn-primary px-3.5 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <span>{t.promptCopyAndOpenBtn}</span>
                        <ExternalLink
                          className="w-3.5 h-3.5 text-[#C2FE06]"
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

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
