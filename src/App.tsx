import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import officialCatalogJson from './data/catalog.json';
import { TRANSLATIONS } from './i18n/translations';
import {
  AgentFilters,
  AgentItem,
  CatalogData,
  Language,
  LicenseTier,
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
  sanitizeStoredStringArray,
} from './utils/catalogLogic';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { FilterBar } from './components/FilterBar';
import { AgentCard } from './components/AgentCard';
import { AgentDetailDrawer } from './components/AgentDetailDrawer';
import { PromptLibrary } from './components/PromptLibrary';
import { M365AccessView } from './components/M365AccessView';
import { StealthCatalogBuilderModal } from './components/StealthCatalogBuilderModal';
import { Footer } from './components/Footer';
import { OfflineIndicator } from './components/PWAControls';

const STORAGE_LANG_KEY = 'procurement_ai_academy_lang';
const STORAGE_THEME_KEY = 'procurement_ai_academy_theme';
const STORAGE_PINNED_KEY = 'procurement_ai_academy_pinned';
const STORAGE_PINNED_PROMPTS_KEY = 'procurement_ai_academy_pinned_prompts';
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

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const brandClickTimestamps = useRef<number[]>([]);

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

  // Persist pinned agents and prompts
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

  // Sync deep-link URL query parameters
  useEffect(() => {
    const nextSearch = buildUrlSearch({
      agentId: selectedAgent?.id ?? null,
      promptId: focusedPromptId,
      tab: activeTab,
      filters,
    });
    const nextUrl = `${window.location.pathname}${nextSearch}`;
    if (window.location.search !== nextSearch) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [selectedAgent, focusedPromptId, activeTab, filters]);

  // Keyboard shortcuts: Cmd/Ctrl+K or '/' focuses search; Ctrl/Cmd+Shift+E opens Stealth Builder
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setIsBuilderOpen((prev) => !prev);
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setActiveTab('agents');
        requestAnimationFrame(() => searchInputRef.current?.focus());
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
          setActiveTab('agents');
          requestAnimationFrame(() => searchInputRef.current?.focus());
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col relative bg-[#F0F6F6] dark:bg-[#09151B] text-[#002733] dark:text-[#F0F6F6] transition-colors duration-300">
      {/* Subtle Ambient Background Canvas Layer (3%–6% opacity, reduced-motion safe) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      >
        <div className="absolute inset-0 ambient-dot-grid opacity-55 dark:opacity-35" />
        <div className="ambient-orb-a absolute -top-24 -left-24 w-[480px] h-[480px] rounded-full" />
        <div className="ambient-orb-b absolute top-1/3 -right-28 w-[440px] h-[440px] rounded-full" />
      </div>

      <Header
        lang={lang}
        onChangeLang={setLang}
        theme={theme}
        onChangeTheme={handleSelectTheme}
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        onBrandEmblemClick={handleBrandEmblemClick}
        t={t}
      />

      <main className="relative z-10 flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 lg:px-10 pt-5 sm:pt-7 space-y-6">
        {activeTab === 'agents' && (
          <div className="view-settle space-y-5">
            <HeroSection
              metrics={metrics}
              updatedAt={catalog.updatedAt}
              isLocalPreviewActive={isPreview}
              onOpenGovernance={() => setActiveTab('governance')}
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
              t={t}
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
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {filteredAgents.map((agent) => (
                  <AgentCard
                    key={agent.id}
                    agent={agent}
                    lang={lang}
                    isPinned={pinnedIds.includes(agent.id)}
                    onTogglePin={handleTogglePin}
                    onSelect={setSelectedAgent}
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
            onSelectAgent={setSelectedAgent}
            onClearFocusedPrompt={() => setFocusedPromptId(null)}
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
      </main>

      <Footer
        theme={theme}
        catalogVersion={catalog.version}
        onSelectTab={setActiveTab}
        onBrandEmblemClick={handleBrandEmblemClick}
        t={t}
      />

      <AgentDetailDrawer
        agent={selectedAgent}
        lang={lang}
        isPinned={selectedAgent ? pinnedIds.includes(selectedAgent.id) : false}
        onTogglePin={handleTogglePin}
        t={t}
        onClose={() => setSelectedAgent(null)}
      />

      <StealthCatalogBuilderModal
        isOpen={isBuilderOpen}
        currentCatalog={catalog}
        isPreviewActive={isPreview}
        lang={lang}
        t={t}
        onClose={() => setIsBuilderOpen(false)}
        onApplyCatalog={handleApplyCatalog}
        onResetCatalog={handleResetCatalog}
      />

      <OfflineIndicator t={t} />
    </div>
  );
}
