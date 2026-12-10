import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import officialCatalogJson from './data/catalog.json';
import { TRANSLATIONS } from './i18n/translations';
import {
  AgentFilters,
  AgentItem,
  CatalogData,
  Language,
  LicenseTier,
  RecentItem,
  ThemeMode,
  WorkspaceTab,
} from './types/catalog';
import {
  buildUrlSearch,
  computeCatalogMetrics,
  DEFAULT_FILTERS,
  deriveDynamicFacets,
  filterAgents,
  parseUrlState,
  sanitizeCatalogData,
  sanitizeRecentItems,
  sanitizeStoredStringArray,
  upsertRecentItem,
} from './utils/catalogLogic';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { FilterBar } from './components/FilterBar';
import { AgentCard } from './components/AgentCard';
import { AgentDetailDrawer } from './components/AgentDetailDrawer';
import { PromptLibrary } from './components/PromptLibrary';
import { M365AccessView } from './components/M365AccessView';
import { AdminStudioPage } from './components/AdminStudioPage';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { GuidedHelperModal } from './components/GuidedHelperModal';
import { RecentActivityStrip } from './components/RecentActivityStrip';
import { ToastBanner } from './components/ToastBanner';
import { Footer } from './components/Footer';
import { OfflineIndicator } from './components/PWAControls';

const STORAGE_LANG_KEY = 'procurement_ai_academy_lang';
const STORAGE_THEME_KEY = 'procurement_ai_academy_theme';
const STORAGE_PINNED_KEY = 'procurement_ai_academy_pinned';
const STORAGE_PINNED_PROMPTS_KEY = 'procurement_ai_academy_pinned_prompts';
const STORAGE_RECENT_KEY = 'procurement_ai_academy_recent_items';
const STORAGE_CATALOG_KEY = 'procurement_ai_academy_preview_catalog';

const OFFICIAL_CATALOG = officialCatalogJson as CatalogData;

function getInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    if (saved === 'es' || saved === 'en' || saved === 'de') {
      return saved;
    }
  } catch {
    // Ignore storage restrictions
  }
  return 'es';
}

function getInitialThemeState(): { theme: ThemeMode; isManual: boolean } {
  try {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    if (saved === 'light' || saved === 'dark') {
      return { theme: saved, isManual: true };
    }
  } catch {
    // Ignore storage restrictions
  }

  const osDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  return { theme: osDark ? 'dark' : 'light', isManual: false };
}

function getInitialPinned(storageKey: string): string[] {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      return sanitizeStoredStringArray(JSON.parse(saved) as unknown);
    }
  } catch {
    // Ignore storage restrictions
  }
  return [];
}

function getInitialRecentItems(): RecentItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_RECENT_KEY);
    if (saved) {
      return sanitizeRecentItems(JSON.parse(saved) as unknown);
    }
  } catch {
    // Ignore storage restrictions
  }
  return [];
}

function getInitialCatalog(): { catalog: CatalogData; isPreview: boolean } {
  try {
    const saved = localStorage.getItem(STORAGE_CATALOG_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as unknown;
      const sanitized = sanitizeCatalogData(parsed, OFFICIAL_CATALOG);
      if (sanitized) {
        return { catalog: sanitized, isPreview: true };
      }
    }
  } catch {
    // Fall back to static official catalog
  }
  return { catalog: OFFICIAL_CATALOG, isPreview: false };
}

export default function App() {
  const initialUrl = useMemo(() => parseUrlState(window.location.search), []);
  const initialThemeState = useMemo(() => getInitialThemeState(), []);

  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [theme, setTheme] = useState<ThemeMode>(initialThemeState.theme);
  const isManualThemeRef = useRef<boolean>(initialThemeState.isManual);

  const [{ catalog, isPreview }, setCatalogState] = useState(getInitialCatalog);
  const [pinnedIds, setPinnedIds] = useState<string[]>(() =>
    getInitialPinned(STORAGE_PINNED_KEY)
  );
  const [pinnedPromptIds, setPinnedPromptIds] = useState<string[]>(() =>
    getInitialPinned(STORAGE_PINNED_PROMPTS_KEY)
  );
  const [recentItems, setRecentItems] = useState<RecentItem[]>(getInitialRecentItems);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(initialUrl.tab);
  const [filters, setFilters] = useState<AgentFilters>(initialUrl.filters);
  const [focusedPromptId, setFocusedPromptId] = useState<string | null>(
    initialUrl.promptId
  );
  const [selectedAgent, setSelectedAgent] = useState<AgentItem | null>(() => {
    if (!initialUrl.agentId) return null;
    return (
      catalog.agents.find((a) => a.id === initialUrl.agentId) ?? null
    );
  });
  const [isBuilderOpen, setIsBuilderOpen] = useState<boolean>(initialUrl.openAdmin);
  const [isCmdPaletteOpen, setIsCmdPaletteOpen] = useState<boolean>(false);
  const [isHelperOpen, setIsHelperOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const brandClickTimestamps = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  const t = TRANSLATIONS[lang];

  // Listen to OS color-scheme changes while user hasn't manually chosen Light/Dark
  useEffect(() => {
    if (!window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = (e: MediaQueryListEvent) => {
      if (!isManualThemeRef.current) {
        setTheme(e.matches ? 'dark' : 'light');
      }
    };
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, []);

  // Sync .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Sync <html lang> and localStorage
  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // Ignore storage restrictions
    }
  }, [lang]);

  // Persist pinned agents, prompts, and recents
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PINNED_KEY, JSON.stringify(pinnedIds));
    } catch {
      // Ignore storage restrictions
    }
  }, [pinnedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_PINNED_PROMPTS_KEY,
        JSON.stringify(pinnedPromptIds)
      );
    } catch {
      // Ignore storage restrictions
    }
  }, [pinnedPromptIds]);

  useEffect(() => {
    try {
      if (recentItems.length === 0) {
        localStorage.removeItem(STORAGE_RECENT_KEY);
      } else {
        localStorage.setItem(STORAGE_RECENT_KEY, JSON.stringify(recentItems));
      }
    } catch {
      // Ignore storage restrictions
    }
  }, [recentItems]);

  // Cleanup toast timer on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Sync deep-link URL query parameters
  useEffect(() => {
    const nextSearch = buildUrlSearch({
      agentId: selectedAgent?.id ?? null,
      promptId: focusedPromptId,
      tab: activeTab,
      filters,
      studioOpen: isBuilderOpen,
    });
    const nextUrl = `${window.location.pathname}${nextSearch}`;
    if (window.location.search !== nextSearch) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [selectedAgent, focusedPromptId, activeTab, filters, isBuilderOpen]);

  // Global keyboard shortcuts: Cmd/Ctrl+K opens Command Palette from ANY tab; '/' focuses search or opens palette; Ctrl/Cmd+Shift+E opens Stealth Builder
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setIsBuilderOpen((prev) => !prev);
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCmdPaletteOpen((prev) => !prev);
        return;
      }

      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const target = e.target as HTMLElement | null;
        const isTyping =
          target?.tagName === 'INPUT' ||
          target?.tagName === 'TEXTAREA' ||
          target?.tagName === 'SELECT' ||
          target?.isContentEditable;
        if (!isTyping) {
          e.preventDefault();
          if (activeTab === 'agents' && searchInputRef.current) {
            searchInputRef.current.focus();
          } else {
            setIsCmdPaletteOpen(true);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  const recordRecent = useCallback((type: 'agent' | 'prompt', id: string) => {
    setRecentItems((prev) => upsertRecentItem(prev, { type, id }, 4));
  }, []);

  const clearRecents = useCallback(() => {
    setRecentItems([]);
  }, []);

  const handleSelectTab = useCallback((nextTab: WorkspaceTab) => {
    setIsBuilderOpen(false);
    setActiveTab(nextTab);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const navigateToPrompt = useCallback((promptCodeOrId: string) => {
    setIsBuilderOpen(false);
    setActiveTab('prompts');
    setFocusedPromptId(promptCodeOrId);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleBrandEmblemClick = useCallback(() => {
    setActiveTab('agents');
    const now = Date.now();
    brandClickTimestamps.current = [
      ...brandClickTimestamps.current.filter((ts) => now - ts < 2500),
      now,
    ];
    if (brandClickTimestamps.current.length >= 5) {
      brandClickTimestamps.current = [];
      setIsBuilderOpen(true);
    }
  }, []);

  const handleSelectTheme = useCallback((nextTheme: ThemeMode) => {
    isManualThemeRef.current = true;
    setTheme(nextTheme);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, nextTheme);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const handleTogglePin = useCallback((agentId: string) => {
    setPinnedIds((prev) =>
      prev.includes(agentId) ? prev.filter((id) => id !== agentId) : [...prev, agentId]
    );
  }, []);

  const handleTogglePinPrompt = useCallback((promptId: string) => {
    setPinnedPromptIds((prev) =>
      prev.includes(promptId) ? prev.filter((id) => id !== promptId) : [...prev, promptId]
    );
  }, []);

  const metrics = useMemo(() => computeCatalogMetrics(catalog), [catalog]);
  const facets = useMemo(() => deriveDynamicFacets(catalog.agents), [catalog.agents]);

  const filteredAgents = useMemo(
    () => filterAgents(catalog.agents, filters, lang, pinnedIds),
    [catalog.agents, filters, lang, pinnedIds]
  );

  const handleApplyCatalog = (nextCatalog: CatalogData) => {
    const sanitized = sanitizeCatalogData(nextCatalog, OFFICIAL_CATALOG) ?? OFFICIAL_CATALOG;
    setCatalogState({ catalog: sanitized, isPreview: true });
    try {
      localStorage.setItem(STORAGE_CATALOG_KEY, JSON.stringify(sanitized));
    } catch {
      // Ignore storage quota issues
    }
  };

  const handleResetCatalog = () => {
    setCatalogState({ catalog: OFFICIAL_CATALOG, isPreview: false });
    try {
      localStorage.removeItem(STORAGE_CATALOG_KEY);
    } catch {
      // Ignore storage restrictions
    }
  };

  const handleGoToAgentsFromGovernance = (licenseFilter?: LicenseTier) => {
    setActiveTab('agents');
    setFilters(
      licenseFilter
        ? { ...DEFAULT_FILTERS, license: licenseFilter }
        : DEFAULT_FILTERS
    );
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <div className="min-h-screen flex flex-col relative bg-[#F0F6F6] dark:bg-[#09151B] text-[#002733] dark:text-[#F0F6F6] transition-colors duration-300">
      {/* Subtle Ambient Background Canvas Layer (reduced-motion safe) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      >
        <div className="ambient-orb-a absolute -top-24 -left-24 w-[480px] h-[480px] rounded-full" />
        <div className="ambient-orb-b absolute top-1/3 -right-28 w-[440px] h-[440px] rounded-full" />
      </div>

      <Header
        lang={lang}
        onChangeLang={setLang}
        theme={theme}
        onChangeTheme={handleSelectTheme}
        activeTab={activeTab}
        isStudioOpen={isBuilderOpen}
        onChangeTab={handleSelectTab}
        onBrandEmblemClick={handleBrandEmblemClick}
        onOpenCommandPalette={() => setIsCmdPaletteOpen(true)}
        t={t}
      />

      <main className="relative z-10 flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 lg:px-10 pt-5 sm:pt-8 space-y-6 sm:space-y-7">
        {isBuilderOpen ? (
          <AdminStudioPage
            currentCatalog={catalog}
            isPreviewActive={isPreview}
            lang={lang}
            t={t}
            onBackToHub={() => setIsBuilderOpen(false)}
            onApplyCatalog={handleApplyCatalog}
            onResetCatalog={handleResetCatalog}
            onNotifyToast={showToast}
          />
        ) : (
          <>
            {activeTab === 'agents' && (
              <div className="view-settle space-y-6">
                <HeroSection
                  metrics={metrics}
                  updatedAt={catalog.updatedAt}
                  isLocalPreviewActive={isPreview}
                  onOpenGovernance={() => handleSelectTab('governance')}
                  onOpenGuidedHelper={() => setIsHelperOpen(true)}
                  t={t}
                />

                <FilterBar
                  filters={filters}
                  facets={facets}
                  lang={lang}
                  pinnedCount={pinnedIds.length}
                  filteredCount={filteredAgents.length}
                  totalCount={catalog.agents.length}
                  searchInputRef={searchInputRef}
                  onChange={setFilters}
                  onReset={() => setFilters(DEFAULT_FILTERS)}
                  onOpenCommandPalette={() => setIsCmdPaletteOpen(true)}
                  t={t}
                />

                <RecentActivityStrip
                  recentItems={recentItems}
                  agents={catalog.agents}
                  prompts={catalog.prompts}
                  lang={lang}
                  t={t}
                  onSelectAgent={(agent) => {
                    recordRecent('agent', agent.id);
                    setSelectedAgent(agent);
                  }}
                  onNavigateToPrompt={(ref) => {
                    navigateToPrompt(ref);
                  }}
                  onClear={clearRecents}
                />

                {filteredAgents.length === 0 ? (
                  <div className="neu-panel organic-panel p-10 sm:p-14 text-center space-y-3">
                    <h2 className="text-lg sm:text-xl font-bold text-[#002733] dark:text-white">
                      {t.emptyTitle}
                    </h2>
                    <p className="text-sm text-[#002733]/75 dark:text-[#F0F6F6]/75 max-w-md mx-auto">
                      {t.emptyBody}
                    </p>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => setFilters(DEFAULT_FILTERS)}
                        className="neu-btn-primary px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
                      >
                        {t.emptyResetBtn}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    data-testid="agents-grid"
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7"
                  >
                    {filteredAgents.map((agent) => (
                      <AgentCard
                        key={agent.id}
                        agent={agent}
                        lang={lang}
                        isPinned={pinnedIds.includes(agent.id)}
                        onTogglePin={handleTogglePin}
                        onSelect={setSelectedAgent}
                        onRecordRecent={recordRecent}
                        onNotifyToast={showToast}
                        t={t}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'prompts' && (
              <PromptLibrary
                prompts={catalog.prompts}
                agents={catalog.agents}
                pinnedPromptIds={pinnedPromptIds}
                focusedPromptRef={focusedPromptId}
                onTogglePinPrompt={handleTogglePinPrompt}
                onSelectAgent={(agent) => {
                  recordRecent('agent', agent.id);
                  setSelectedAgent(agent);
                }}
                onClearFocusedPrompt={() => setFocusedPromptId(null)}
                onRecordRecent={recordRecent}
                onNotifyToast={showToast}
                lang={lang}
                t={t}
              />
            )}

            {activeTab === 'governance' && (
              <M365AccessView
                agents={catalog.agents}
                metrics={metrics}
                updatedAt={catalog.updatedAt}
                lang={lang}
                onGoToAgents={handleGoToAgentsFromGovernance}
                t={t}
              />
            )}
          </>
        )}
      </main>

      <Footer
        theme={theme}
        catalogVersion={catalog.version}
        onSelectTab={handleSelectTab}
        onBrandEmblemClick={handleBrandEmblemClick}
        t={t}
      />

      <AgentDetailDrawer
        agent={selectedAgent}
        allAgents={catalog.agents}
        prompts={catalog.prompts}
        lang={lang}
        isPinned={selectedAgent ? pinnedIds.includes(selectedAgent.id) : false}
        onTogglePin={handleTogglePin}
        onNavigateToPrompt={navigateToPrompt}
        onRecordRecent={recordRecent}
        onNotifyToast={showToast}
        t={t}
        onClose={() => setSelectedAgent(null)}
      />

      <CommandPaletteModal
        isOpen={isCmdPaletteOpen}
        onClose={() => setIsCmdPaletteOpen(false)}
        agents={catalog.agents}
        prompts={catalog.prompts}
        lang={lang}
        t={t}
        onSelectAgent={setSelectedAgent}
        onNavigateToPrompt={navigateToPrompt}
        onRecordRecent={recordRecent}
        onNotifyToast={showToast}
      />

      <GuidedHelperModal
        isOpen={isHelperOpen}
        onClose={() => setIsHelperOpen(false)}
        agents={catalog.agents}
        prompts={catalog.prompts}
        lang={lang}
        t={t}
        onSelectAgent={setSelectedAgent}
        onNavigateToPrompt={navigateToPrompt}
        onRecordRecent={recordRecent}
        onNotifyToast={showToast}
      />

      <ToastBanner message={toastMessage} />
      <OfflineIndicator t={t} />
    </div>
  );
}

