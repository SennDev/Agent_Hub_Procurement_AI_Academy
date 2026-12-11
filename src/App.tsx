import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import officialAgentsJson from './data/agents.json';
import { TRANSLATIONS } from './i18n/translations';
import {
  AgentFilters,
  AgentItem,
  AgentsCatalogFile,
  AgentViewMode,
  CatalogData,
  Language,
  LicenseProfile,
  LicenseTier,
  PromptItem,
  PromptsCatalogFile,
  RecentItem,
  ThemeMode,
  WorkspaceTab,
} from './types/catalog';
import {
  buildKitShareUrl,
  buildUrlSearch,
  computeCatalogMetrics,
  deepFreeze,
  DEFAULT_FILTERS,
  deriveDynamicFacets,
  filterAgents,
  kitHasPromptReferences,
  parseUrlState,
  resolveKitTokens,
  sanitizeCatalogData,
  sanitizeLicenseProfile,
  sanitizeRecentItems,
  sanitizeStoredStringArray,
  upsertRecentItem,
} from './utils/catalogLogic';
import { copyTextToClipboard } from './utils/clipboard';
import {
  safeMatchMedia,
  safeStorageGet,
  safeStorageRemove,
  safeStorageSet,
} from './utils/safeBrowser';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { FilterBar, SharedKitBannerProps } from './components/FilterBar';
import { AgentCard } from './components/AgentCard';
import { AgentTableView } from './components/AgentTableView';
import { RecentActivityStrip } from './components/RecentActivityStrip';
import { ToastBanner } from './components/ToastBanner';
import { Footer } from './components/Footer';
import { OfflineIndicator } from './components/PWAControls';
import { FirstViewportReveal } from './components/MotionPrimitives';

const PromptLibrary = lazy(() =>
  import('./components/PromptLibrary').then((m) => ({ default: m.PromptLibrary }))
);
const M365AccessView = lazy(() =>
  import('./components/M365AccessView').then((m) => ({ default: m.M365AccessView }))
);
const AdminStudioPage = lazy(() =>
  import('./components/AdminStudioPage').then((m) => ({ default: m.AdminStudioPage }))
);
const AgentDetailDrawer = lazy(() =>
  import('./components/AgentDetailDrawer').then((m) => ({ default: m.AgentDetailDrawer }))
);
const CommandPaletteModal = lazy(() =>
  import('./components/CommandPaletteModal').then((m) => ({ default: m.CommandPaletteModal }))
);
const GuidedHelperModal = lazy(() =>
  import('./components/GuidedHelperModal').then((m) => ({ default: m.GuidedHelperModal }))
);

const STORAGE_LANG_KEY = 'procurement_ai_academy_lang';
const STORAGE_THEME_KEY = 'procurement_ai_academy_theme';
const STORAGE_PINNED_KEY = 'procurement_ai_academy_pinned';
const STORAGE_PINNED_PROMPTS_KEY = 'procurement_ai_academy_pinned_prompts';
const STORAGE_RECENT_KEY = 'procurement_ai_academy_recent_items';
const STORAGE_CATALOG_KEY = 'procurement_ai_academy_preview_catalog';
const STORAGE_LICENSE_PROFILE_KEY = 'procurement_ai_academy_license_profile';

const OFFICIAL_AGENTS_META = officialAgentsJson as AgentsCatalogFile;
const OFFICIAL_BASE_CATALOG: CatalogData = deepFreeze({
  version: OFFICIAL_AGENTS_META.version,
  updatedAt: OFFICIAL_AGENTS_META.updatedAt,
  agents: OFFICIAL_AGENTS_META.agents,
  prompts: [],
});

function getInitialLanguage(): Language {
  const saved = safeStorageGet('local', STORAGE_LANG_KEY);
  if (saved === 'es' || saved === 'en' || saved === 'de') {
    return saved;
  }
  return 'es';
}

function getInitialThemeState(): { theme: ThemeMode; isManual: boolean } {
  const saved = safeStorageGet('local', STORAGE_THEME_KEY);
  if (saved === 'light' || saved === 'dark') {
    return { theme: saved, isManual: true };
  }

  const osDark = safeMatchMedia('(prefers-color-scheme: dark)')?.matches ?? false;
  return { theme: osDark ? 'dark' : 'light', isManual: false };
}

function getInitialLicenseProfile(): LicenseProfile {
  return sanitizeLicenseProfile(safeStorageGet('local', STORAGE_LICENSE_PROFILE_KEY));
}

function getInitialPinned(storageKey: string): string[] {
  try {
    const saved = safeStorageGet('local', storageKey);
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
    const saved = safeStorageGet('local', STORAGE_RECENT_KEY);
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
    const saved = safeStorageGet('local', STORAGE_CATALOG_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as unknown;
      const sanitized = sanitizeCatalogData(parsed, OFFICIAL_BASE_CATALOG);
      if (sanitized) {
        return { catalog: deepFreeze(sanitized), isPreview: true };
      }
    }
  } catch {
    // Fall back to static official agents catalog
  }
  return { catalog: OFFICIAL_BASE_CATALOG, isPreview: false };
}

export default function App() {
  const initialUrl = useMemo(() => parseUrlState(window.location.search), []);
  const initialThemeState = useMemo(() => getInitialThemeState(), []);

  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [theme, setTheme] = useState<ThemeMode>(initialThemeState.theme);
  const isManualThemeRef = useRef<boolean>(initialThemeState.isManual);
  const [licenseProfile, setLicenseProfile] = useState<LicenseProfile>(
    getInitialLicenseProfile
  );

  const [{ catalog, isPreview }, setCatalogState] = useState(getInitialCatalog);
  const [loadedPrompts, setLoadedPrompts] = useState<PromptItem[] | null>(null);
  const [promptsLoading, setPromptsLoading] = useState<boolean>(false);
  const promptsLoadingRef = useRef<boolean>(false);

  const [pinnedIds, setPinnedIds] = useState<string[]>(() =>
    getInitialPinned(STORAGE_PINNED_KEY)
  );
  const [pinnedPromptIds, setPinnedPromptIds] = useState<string[]>(() =>
    getInitialPinned(STORAGE_PINNED_PROMPTS_KEY)
  );
  const [recentItems, setRecentItems] = useState<RecentItem[]>(getInitialRecentItems);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(initialUrl.tab);
  const [filters, setFilters] = useState<AgentFilters>(initialUrl.filters);
  const [kitTokens, setKitTokens] = useState<string[]>(initialUrl.kit);
  const [onlyKit, setOnlyKit] = useState<boolean>(initialUrl.kit.length > 0);
  const [agentViewMode, setAgentViewMode] = useState<AgentViewMode>('grid');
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
  const [drawerEverOpened, setDrawerEverOpened] = useState<boolean>(Boolean(initialUrl.agentId));
  const [cmdEverOpened, setCmdEverOpened] = useState<boolean>(false);
  const [helperEverOpened, setHelperEverOpened] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (selectedAgent) setDrawerEverOpened(true);
  }, [selectedAgent]);

  useEffect(() => {
    if (isCmdPaletteOpen) setCmdEverOpened(true);
  }, [isCmdPaletteOpen]);

  useEffect(() => {
    if (isHelperOpen) setHelperEverOpened(true);
  }, [isHelperOpen]);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const brandClickTimestamps = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  const t = TRANSLATIONS[lang];

  const ensurePromptsLoaded = useCallback(async () => {
    if (loadedPrompts !== null || promptsLoadingRef.current) return;
    promptsLoadingRef.current = true;
    setPromptsLoading(true);
    try {
      const mod = await import('./data/prompts.json');
      const data = mod.default as PromptsCatalogFile;
      if (Array.isArray(data?.prompts)) {
        setLoadedPrompts(deepFreeze(data.prompts));
      } else {
        setLoadedPrompts([]);
      }
    } catch {
      setLoadedPrompts([]);
    } finally {
      promptsLoadingRef.current = false;
      setPromptsLoading(false);
    }
  }, [loadedPrompts]);

  // Lazy-load 139 prompts chunk only when needed (including ?kit= references or Copy Kit)
  useEffect(() => {
    const needsPrompts =
      activeTab === 'prompts' ||
      focusedPromptId !== null ||
      isCmdPaletteOpen ||
      isHelperOpen ||
      isBuilderOpen ||
      selectedAgent !== null ||
      pinnedPromptIds.length > 0 ||
      kitHasPromptReferences(kitTokens, catalog.agents) ||
      recentItems.some((item) => item.type === 'prompt');

    if (needsPrompts && loadedPrompts === null) {
      void ensurePromptsLoaded();
    }
  }, [
    activeTab,
    focusedPromptId,
    isCmdPaletteOpen,
    isHelperOpen,
    isBuilderOpen,
    selectedAgent,
    pinnedPromptIds.length,
    kitTokens,
    catalog.agents,
    recentItems,
    loadedPrompts,
    ensurePromptsLoaded,
  ]);

  const effectiveCatalog = useMemo<CatalogData>(() => {
    const activePrompts =
      isPreview && catalog.prompts.length > 0
        ? catalog.prompts
        : loadedPrompts ?? catalog.prompts;
    return {
      ...catalog,
      prompts: activePrompts,
    };
  }, [catalog, isPreview, loadedPrompts]);

  // Listen to OS color-scheme changes while user hasn't manually chosen Light/Dark
  useEffect(() => {
    const media = safeMatchMedia('(prefers-color-scheme: dark)');
    if (!media) return;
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
    safeStorageSet('local', STORAGE_LANG_KEY, lang);
  }, [lang]);

  // Persist license profile cleanly
  useEffect(() => {
    safeStorageSet('local', STORAGE_LICENSE_PROFILE_KEY, licenseProfile);
  }, [licenseProfile]);

  // Persist pinned agents, prompts, and recents
  useEffect(() => {
    safeStorageSet('local', STORAGE_PINNED_KEY, JSON.stringify(pinnedIds));
  }, [pinnedIds]);

  useEffect(() => {
    safeStorageSet(
      'local',
      STORAGE_PINNED_PROMPTS_KEY,
      JSON.stringify(pinnedPromptIds)
    );
  }, [pinnedPromptIds]);

  useEffect(() => {
    if (recentItems.length === 0) {
      safeStorageRemove('local', STORAGE_RECENT_KEY);
    } else {
      safeStorageSet('local', STORAGE_RECENT_KEY, JSON.stringify(recentItems));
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
      kit: kitTokens,
    });
    const nextUrl = `${window.location.pathname}${nextSearch}`;
    if (window.location.search !== nextSearch) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [selectedAgent, focusedPromptId, activeTab, filters, isBuilderOpen, kitTokens]);

  // Global keyboard shortcuts: Cmd/Ctrl+K opens Command Palette from ANY tab; '/' focuses search or opens palette; Ctrl/Cmd+Shift+E opens Studio
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setSelectedAgent(null);
        setIsCmdPaletteOpen(false);
        setIsHelperOpen(false);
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
    setSelectedAgent(null);
    setIsCmdPaletteOpen(false);
    setIsHelperOpen(false);
    setIsBuilderOpen(false);
    setActiveTab(nextTab);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const navigateToPrompt = useCallback((promptCodeOrId: string) => {
    setSelectedAgent(null);
    setIsCmdPaletteOpen(false);
    setIsHelperOpen(false);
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
    safeStorageSet('local', STORAGE_THEME_KEY, nextTheme);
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

  const resolvedKit = useMemo(
    () =>
      resolveKitTokens(
        kitTokens,
        effectiveCatalog.agents,
        effectiveCatalog.prompts
      ),
    [kitTokens, effectiveCatalog.agents, effectiveCatalog.prompts]
  );

  const kitAgentIds = useMemo(
    () => resolvedKit.agents.map((a) => a.id),
    [resolvedKit.agents]
  );

  const kitPromptIds = useMemo(
    () => resolvedKit.prompts.map((p) => p.id),
    [resolvedKit.prompts]
  );

  const handleCopyKitUrl = useCallback(async () => {
    const shareUrl = buildKitShareUrl(
      pinnedIds,
      pinnedPromptIds,
      effectiveCatalog.agents,
      effectiveCatalog.prompts
    );
    if (!shareUrl) return;
    const ok = await copyTextToClipboard(shareUrl);
    if (ok) {
      showToast(t.toastKitCopied);
    }
  }, [
    pinnedIds,
    pinnedPromptIds,
    effectiveCatalog.agents,
    effectiveCatalog.prompts,
    showToast,
    t.toastKitCopied,
  ]);

  const handleMergeKitToPinned = useCallback(() => {
    if (resolvedKit.agents.length > 0) {
      setPinnedIds((prev) =>
        sanitizeStoredStringArray([...prev, ...resolvedKit.agents.map((a) => a.id)])
      );
    }
    if (resolvedKit.prompts.length > 0) {
      setPinnedPromptIds((prev) =>
        sanitizeStoredStringArray([...prev, ...resolvedKit.prompts.map((p) => p.id)])
      );
    }
    showToast(t.sharedKitMergedToast);
  }, [resolvedKit, showToast, t.sharedKitMergedToast]);

  const handleDismissKit = useCallback(() => {
    setKitTokens([]);
    setOnlyKit(false);
  }, []);

  const sharedKitBanner: SharedKitBannerProps | null =
    kitTokens.length > 0
      ? {
          agentCount: resolvedKit.agents.length,
          promptCount: resolvedKit.prompts.length,
          onlyKit,
          onToggleOnlyKit: () => setOnlyKit((prev) => !prev),
          onMergeKit: handleMergeKitToPinned,
          onDismissKit: handleDismissKit,
        }
      : null;

  const pinnedTotalCount = pinnedIds.length + pinnedPromptIds.length;

  const promptCountDisplay =
    effectiveCatalog.prompts.length > 0
      ? effectiveCatalog.prompts.length
      : OFFICIAL_AGENTS_META.promptCount;

  const metrics = useMemo(
    () => computeCatalogMetrics(effectiveCatalog, promptCountDisplay),
    [effectiveCatalog, promptCountDisplay]
  );
  const facets = useMemo(
    () => deriveDynamicFacets(effectiveCatalog.agents),
    [effectiveCatalog.agents]
  );

  const filteredAgents = useMemo(
    () =>
      filterAgents(
        effectiveCatalog.agents,
        filters,
        lang,
        pinnedIds,
        licenseProfile,
        onlyKit && kitTokens.length > 0 ? kitAgentIds : undefined
      ),
    [
      effectiveCatalog.agents,
      filters,
      lang,
      pinnedIds,
      licenseProfile,
      onlyKit,
      kitTokens.length,
      kitAgentIds,
    ]
  );

  const handleApplyCatalog = (nextCatalog: CatalogData) => {
    const fallbackWithLoadedPrompts: CatalogData = {
      ...OFFICIAL_BASE_CATALOG,
      prompts: loadedPrompts ?? [],
    };
    const sanitized =
      sanitizeCatalogData(nextCatalog, fallbackWithLoadedPrompts) ??
      fallbackWithLoadedPrompts;
    const frozen = deepFreeze(sanitized);
    setCatalogState({ catalog: frozen, isPreview: true });
    safeStorageSet('local', STORAGE_CATALOG_KEY, JSON.stringify(frozen));
  };

  const handleResetCatalog = () => {
    setCatalogState({ catalog: OFFICIAL_BASE_CATALOG, isPreview: false });
    safeStorageRemove('local', STORAGE_CATALOG_KEY);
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

  const routeFallback = (
    <div className="neu-panel organic-panel p-10 text-center text-sm font-medium text-[#002733]/70 dark:text-[#F0F6F6]/70">
      {t.promptsLoadingLabel}
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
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

        <main
          id="main-content"
          tabIndex={-1}
          className="relative z-10 flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 lg:px-10 pt-5 sm:pt-8 space-y-6 sm:space-y-7 focus:outline-none"
        >
          {isBuilderOpen ? (
            <Suspense fallback={routeFallback}>
              <AdminStudioPage
                currentCatalog={effectiveCatalog}
                isPreviewActive={isPreview}
                lang={lang}
                t={t}
                onBackToHub={() => setIsBuilderOpen(false)}
                onApplyCatalog={handleApplyCatalog}
                onResetCatalog={handleResetCatalog}
                onNotifyToast={showToast}
              />
            </Suspense>
          ) : (
          <>
            {activeTab === 'agents' && (
              <div className="view-settle space-y-6">
                <HeroSection
                  metrics={metrics}
                  updatedAt={effectiveCatalog.updatedAt}
                  isLocalPreviewActive={isPreview}
                  onOpenGovernance={() => handleSelectTab('governance')}
                  onOpenGuidedHelper={() => setIsHelperOpen(true)}
                  t={t}
                />

                <FilterBar
                  filters={filters}
                  facets={facets}
                  lang={lang}
                  licenseProfile={licenseProfile}
                  onChangeLicenseProfile={setLicenseProfile}
                  pinnedCount={pinnedIds.length}
                  pinnedTotalCount={pinnedTotalCount}
                  onCopyKitUrl={() => void handleCopyKitUrl()}
                  sharedKit={sharedKitBanner}
                  filteredCount={filteredAgents.length}
                  totalCount={effectiveCatalog.agents.length}
                  viewMode={agentViewMode}
                  onChangeViewMode={setAgentViewMode}
                  searchInputRef={searchInputRef}
                  onChange={setFilters}
                  onReset={() => {
                    setFilters(DEFAULT_FILTERS);
                    setOnlyKit(false);
                  }}
                  t={t}
                />

                <RecentActivityStrip
                  recentItems={recentItems}
                  agents={effectiveCatalog.agents}
                  prompts={effectiveCatalog.prompts}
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
                        onClick={() => {
                          setFilters(DEFAULT_FILTERS);
                          setOnlyKit(false);
                        }}
                        className="neu-btn-primary px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
                      >
                        {t.emptyResetBtn}
                      </button>
                    </div>
                  </div>
                ) : agentViewMode === 'table' ? (
                  <AgentTableView
                    agents={filteredAgents}
                    lang={lang}
                    licenseProfile={licenseProfile}
                    pinnedIds={pinnedIds}
                    onTogglePin={handleTogglePin}
                    onSelect={setSelectedAgent}
                    onRecordRecent={recordRecent}
                    onNotifyToast={showToast}
                    t={t}
                  />
                ) : (
                  <div
                    data-testid="agents-grid"
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7"
                  >
                    {filteredAgents.map((agent, idx) => (
                      <FirstViewportReveal key={agent.id} index={idx} className="h-full">
                        <AgentCard
                          agent={agent}
                          lang={lang}
                          licenseProfile={licenseProfile}
                          isPinned={pinnedIds.includes(agent.id)}
                          onTogglePin={handleTogglePin}
                          onSelect={setSelectedAgent}
                          onRecordRecent={recordRecent}
                          onNotifyToast={showToast}
                          t={t}
                        />
                      </FirstViewportReveal>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'prompts' && (
              <Suspense fallback={routeFallback}>
                <PromptLibrary
                  prompts={effectiveCatalog.prompts}
                  promptsLoading={promptsLoading}
                  agents={effectiveCatalog.agents}
                  pinnedPromptIds={pinnedPromptIds}
                  pinnedTotalCount={pinnedTotalCount}
                  licenseProfile={licenseProfile}
                  onChangeLicenseProfile={setLicenseProfile}
                  onCopyKitUrl={() => void handleCopyKitUrl()}
                  kitPromptIds={kitPromptIds}
                  sharedKit={sharedKitBanner}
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
              </Suspense>
            )}

            {activeTab === 'governance' && (
              <Suspense fallback={routeFallback}>
                <M365AccessView
                  agents={effectiveCatalog.agents}
                  metrics={metrics}
                  updatedAt={effectiveCatalog.updatedAt}
                  lang={lang}
                  onGoToAgents={handleGoToAgentsFromGovernance}
                  t={t}
                />
              </Suspense>
            )}
          </>
        )}
      </main>

      <Footer
        theme={theme}
        catalogVersion={effectiveCatalog.version}
        onSelectTab={handleSelectTab}
        onBrandEmblemClick={handleBrandEmblemClick}
        t={t}
      />

      {drawerEverOpened && (
        <Suspense fallback={null}>
          <AgentDetailDrawer
            agent={selectedAgent}
            allAgents={effectiveCatalog.agents}
            prompts={effectiveCatalog.prompts}
            lang={lang}
            licenseProfile={licenseProfile}
            isPinned={selectedAgent ? pinnedIds.includes(selectedAgent.id) : false}
            onTogglePin={handleTogglePin}
            onNavigateToPrompt={navigateToPrompt}
            onRecordRecent={recordRecent}
            onNotifyToast={showToast}
            t={t}
            onClose={() => setSelectedAgent(null)}
          />
        </Suspense>
      )}

      {cmdEverOpened && (
        <Suspense fallback={null}>
          <CommandPaletteModal
            isOpen={isCmdPaletteOpen}
            onClose={() => setIsCmdPaletteOpen(false)}
            agents={effectiveCatalog.agents}
            prompts={effectiveCatalog.prompts}
            lang={lang}
            licenseProfile={licenseProfile}
            t={t}
            onSelectAgent={setSelectedAgent}
            onNavigateToPrompt={navigateToPrompt}
            onRecordRecent={recordRecent}
            onNotifyToast={showToast}
          />
        </Suspense>
      )}

      {helperEverOpened && (
        <Suspense fallback={null}>
          <GuidedHelperModal
            isOpen={isHelperOpen}
            onClose={() => setIsHelperOpen(false)}
            agents={effectiveCatalog.agents}
            prompts={effectiveCatalog.prompts}
            lang={lang}
            t={t}
            onSelectAgent={setSelectedAgent}
            onNavigateToPrompt={navigateToPrompt}
            onRecordRecent={recordRecent}
            onNotifyToast={showToast}
          />
        </Suspense>
      )}

      <ToastBanner message={toastMessage} />
      <OfflineIndicator t={t} />
      </div>
    </MotionConfig>
  );
}
