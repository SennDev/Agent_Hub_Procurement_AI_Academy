import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileCode2,
  GitBranch,
  KeyRound,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { TRANSLATIONS, Translations } from '../i18n/translations';
import {
  AccentColor,
  AgentItem,
  ArtworkTheme,
  CatalogData,
  CategoryKey,
  DomainKey,
  Language,
  LauncherType,
  LicenseTier,
  LocalizedList,
  LocalizedText,
  PromptArtworkTheme,
  PromptComplexity,
  PromptItem,
} from '../types/catalog';
import {
  buildGitHubIssueUrl,
  buildSingleLanguageAgentPayload,
  clearFailedAttempts,
  createSaltedHashRecord,
  getActiveHashSpec,
  getLockoutState,
  isStudioSessionUnlocked,
  lockStudioSession,
  publishCatalogToGitHub,
  recordFailedAttempt,
  saveLocalSessionHashSpec,
  setStudioSessionUnlocked,
  suggestNextAgentCodeAndId,
  suggestNextPromptCodeAndId,
  verifyAdminPassword,
} from '../utils/adminAuth';
import {
  inferLauncherType,
  inspectAgentUrl,
  isSafeImageUrl,
  normalizeSearch,
  parseCatalogImport,
  sanitizeCorporateAgentUrl,
  splitPromptVariables,
  validateAgentLaunchUrl,
} from '../utils/catalogLogic';
import { copyTextToClipboard } from '../utils/clipboard';
import { MICRO_FADE_TRANSITION, PILL_SPRING } from '../utils/motionConfig';
import { AgentCard } from './AgentCard';
import { AnimatedCopyIcon } from './MotionPrimitives';
import { PromptBanner } from './PromptBanner';

interface AdminStudioPageProps {
  currentCatalog: CatalogData;
  isPreviewActive: boolean;
  lang: Language;
  t: Translations;
  onBackToHub: () => void;
  onApplyCatalog: (nextCatalog: CatalogData) => void;
  onResetCatalog: () => void;
  onNotifyToast?: (message: string) => void;
}

const DOMAIN_OPTIONS: DomainKey[] = [
  'productivity-collaboration',
  'evaluation-sourcing',
  'knowledge-management',
  'market-intelligence',
  'data-infrastructure',
  'document-systems',
  'negotiation-contracts',
  'cost-analysis',
];

const CATEGORY_OPTIONS: CategoryKey[] = [
  'create',
  'edit',
  'understand',
  'ask',
  'research-verification',
  'negotiation-research',
  'general',
];

const ARTWORK_THEMES: ArtworkTheme[] = [
  'excel-grid',
  'urgent-radar',
  'executive-quill',
  'audio-transcript',
  'grammar-check',
  'parts-scanner',
  'talent-lens',
  'cxp-ledger',
  'fx-analytics',
  'enas-download',
  'popeye-beacon',
  'deck-audit',
];

const PROMPT_THEMES: PromptArtworkTheme[] = [
  'data-grid',
  'mail-dispatch',
  'calendar-timeline',
  'deck-slides',
  'market-pulse',
  'strategy-compass',
  'knowledge-brief',
];

const ACCENT_COLORS: AccentColor[] = ['teal', 'neon', 'lime', 'orchid'];

interface AgentDraftState {
  id: string;
  code: string;
  titleEs: string;
  titleEn: string;
  titleDe: string;
  shortEs: string;
  shortEn: string;
  shortDe: string;
  fullEs: string;
  fullEn: string;
  fullDe: string;
  useCasesEs: string;
  useCasesEn: string;
  useCasesDe: string;
  domainKey: DomainKey;
  categoryKey: CategoryKey;
  license: LicenseTier;
  launcherType: LauncherType;
  contact: string;
  url: string;
  imageUrl: string;
  keywords: string;
  promptEs: string;
  promptEn: string;
  promptDe: string;
  extraPrompts?: LocalizedList;
  artworkTheme: ArtworkTheme;
  accentColor: AccentColor;
  isFeatured?: boolean;
}

interface PromptDraftState {
  id: string;
  code: string;
  titleEs: string;
  titleEn: string;
  titleDe: string;
  domainKey: DomainKey;
  recommendedTool: LicenseTier;
  complexity: PromptComplexity;
  author: string;
  bodyEs: string;
  bodyEn: string;
  bodyDe: string;
  tipEs: string;
  tipEn: string;
  tipDe: string;
  category?: LocalizedText;
  categoryRaw?: string;
  visualHint?: LocalizedText;
  artworkTheme: PromptArtworkTheme;
  accentColor: AccentColor;
}

function createInitialAgentDraft(catalog: CatalogData): AgentDraftState {
  const suggested = suggestNextAgentCodeAndId(catalog.agents);
  return {
    id: suggested.id,
    code: suggested.code,
    titleEs: '',
    titleEn: '',
    titleDe: '',
    shortEs: '',
    shortEn: '',
    shortDe: '',
    fullEs: '',
    fullEn: '',
    fullDe: '',
    useCasesEs: '',
    useCasesEn: '',
    useCasesDe: '',
    domainKey: 'evaluation-sourcing',
    categoryKey: 'understand',
    license: 'Copilot 365 (Premium)',
    launcherType: 'm365',
    contact: 'Equipo M-BZ',
    url: 'https://m365.cloud.microsoft:443/chat/',
    imageUrl: `/agents/${suggested.id}.png`,
    keywords: 'contratos, clausulas, riesgo, proveedores, contracts',
    promptEs: '',
    promptEn: '',
    promptDe: '',
    artworkTheme: 'popeye-beacon',
    accentColor: 'teal',
  };
}

function createInitialPromptDraft(catalog: CatalogData): PromptDraftState {
  const suggested = suggestNextPromptCodeAndId(catalog.prompts);
  return {
    id: suggested.id,
    code: suggested.code,
    titleEs: 'Análisis de Variación de Costo (Cost Breakdown)',
    titleEn: 'Cost Breakdown Variance Analysis',
    titleDe: 'Kostenaufschlüsselungs-Abweichungsanalyse',
    domainKey: 'evaluation-sourcing',
    recommendedTool: 'Copilot 365 (Premium)',
    complexity: 'advanced',
    author: 'Equipo M-BZ',
    bodyEs:
      'Analiza el desglose de costos del proveedor [Proveedor] para el componente [Número de Parte] e identifica oportunidades de ahorro en [Materia Prima / Proceso].',
    bodyEn:
      'Analyze the cost breakdown from supplier [Supplier] for component [Part Number] and identify savings levers across [Raw Material / Process].',
    bodyDe:
      'Analysieren Sie die Kostenaufschlüsselung von [Lieferant] für Komponente [Teilenummer] und identifizieren Sie Einsparpotenziale bei [Rohmaterial / Prozess].',
    tipEs: 'Adjunta la hoja de cotización (CBD) en Microsoft 365 Copilot.',
    tipEn: 'Attach the supplier Cost Breakdown sheet in Microsoft 365 Copilot.',
    tipDe: 'Fügen Sie das Cost-Breakdown-Sheet direkt in M365 Copilot bei.',
    artworkTheme: 'data-grid',
    accentColor: 'teal',
  };
}

function parseLines(raw: string, fallback: string): string[] {
  const lines = raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  return lines.length > 0 ? lines : [fallback];
}

export function AdminStudioPage({
  currentCatalog,
  isPreviewActive,
  lang,
  t,
  onBackToHub,
  onApplyCatalog,
  onResetCatalog,
  onNotifyToast,
}: AdminStudioPageProps) {
  const envAdminHash = (import.meta.env?.VITE_ADMIN_HASH as string | undefined) ?? '';
  const [hashInfo, setHashInfo] = useState(() => getActiveHashSpec(envAdminHash));
  const [isUnlocked, setIsUnlocked] = useState(() =>
    isStudioSessionUnlocked(getActiveHashSpec(envAdminHash).spec)
  );

  // Login screen state
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [lockoutRemainingSec, setLockoutRemainingSec] = useState<number>(() =>
    Math.ceil(getLockoutState().remainingMs / 1000)
  );

  // First-run setup state (only when VITE_ADMIN_HASH is unset)
  const [setupPass1, setSetupPass1] = useState('');
  const [setupPass2, setSetupPass2] = useState('');
  const [setupError, setSetupError] = useState<string | null>(null);
  const [generatedHashCopy, setGeneratedHashCopy] = useState<string | null>(null);
  const [copiedHash, setCopiedHash] = useState(false);

  // Studio editor state
  const [builderMode, setBuilderMode] = useState<'form' | 'import'>('form');
  const [entryType, setEntryType] = useState<'agent' | 'prompt'>('agent');
  const [formLang, setFormLang] = useState<Language>(lang);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4>(1);
  const [baseLang, setBaseLang] = useState<Language>(lang);
  const [optionalTranslationsOpen, setOptionalTranslationsOpen] = useState(false);
  const [managerSearch, setManagerSearch] = useState('');
  const [selectedExistingAgentId, setSelectedExistingAgentId] = useState<string>('__new__');
  const [selectedExistingPromptId, setSelectedExistingPromptId] = useState<string>('__new__');
  const [agentDraft, setAgentDraft] = useState<AgentDraftState>(() =>
    createInitialAgentDraft(currentCatalog)
  );
  const [promptDraft, setPromptDraft] = useState<PromptDraftState>(() =>
    createInitialPromptDraft(currentCatalog)
  );
  const [importMode, setImportMode] = useState<'paste' | 'upload'>('paste');
  const [rawInput, setRawInput] = useState('');
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Collapsible Direct GitHub Publish state (PAT held strictly in React state memory!)
  const [githubPanelOpen, setGithubPanelOpen] = useState(false);
  const [githubOwner, setGithubOwner] = useState('');
  const [githubRepo, setGithubRepo] = useState('');
  const [githubBranch, setGithubBranch] = useState('main');
  const [githubCommitMsg, setGithubCommitMsg] = useState('');
  const [githubToken, setGithubToken] = useState('');
  const [isPublishingGitHub, setIsPublishingGitHub] = useState(false);
  const [githubResult, setGithubResult] = useState<{
    type: 'success' | 'error';
    message: string;
    commitUrl?: string;
  } | null>(null);

  // Tick cooldown timer if locked out
  useEffect(() => {
    if (lockoutRemainingSec <= 0) return;
    const timer = window.setInterval(() => {
      const state = getLockoutState();
      const nextSec = Math.ceil(state.remainingMs / 1000);
      setLockoutRemainingSec(nextSec);
      if (nextSec <= 0) {
        window.clearInterval(timer);
      }
    }, 500);
    return () => window.clearInterval(timer);
  }, [lockoutRemainingSec]);

  // Clear in-memory GitHub PAT on unmount for safety
  useEffect(() => {
    return () => {
      setGithubToken('');
    };
  }, []);

  const handleUnlockSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const lockState = getLockoutState();
    if (lockState.isLocked) {
      setLockoutRemainingSec(Math.ceil(lockState.remainingMs / 1000));
      return;
    }

    const ok = await verifyAdminPassword(passwordInput, hashInfo.spec);
    if (ok) {
      clearFailedAttempts();
      setStudioSessionUnlocked(hashInfo.spec);
      setPasswordInput('');
      setLockoutRemainingSec(0);
      setIsUnlocked(true);
    } else {
      const nextLock = recordFailedAttempt();
      setPasswordInput('');
      if (nextLock.isLocked) {
        setLockoutRemainingSec(Math.ceil(nextLock.remainingMs / 1000));
      }
      setAuthError(t.studioInvalidPasswordError);
    }
  };

  const handleFirstRunSetup = async (e: FormEvent) => {
    e.preventDefault();
    setSetupError(null);
    if (setupPass1.length < 8) {
      setSetupError(t.studioSetupMinLengthError);
      return;
    }
    if (setupPass1 !== setupPass2) {
      setSetupError(t.studioSetupMismatchError);
      return;
    }

    const saltedRecord = await createSaltedHashRecord(setupPass1);
    saveLocalSessionHashSpec(saltedRecord);
    const updatedHash = getActiveHashSpec(envAdminHash);
    setHashInfo(updatedHash);
    setStudioSessionUnlocked(updatedHash.spec);
    setGeneratedHashCopy(saltedRecord);
    setSetupPass1('');
    setSetupPass2('');
    setIsUnlocked(true);
  };

  const handleLockSession = () => {
    lockStudioSession();
    setGithubToken('');
    setGithubResult(null);
    setPasswordInput('');
    setIsUnlocked(false);
  };

  const handleCopyGeneratedHash = async () => {
    if (!generatedHashCopy) return;
    const ok = await copyTextToClipboard(`VITE_ADMIN_HASH="${generatedHashCopy}"`);
    if (ok) {
      setCopiedHash(true);
      onNotifyToast?.(t.copiedBtn);
      setTimeout(() => setCopiedHash(false), 2000);
    }
  };

  const handleSelectExistingAgent = (targetId: string) => {
    setSelectedExistingAgentId(targetId);
    setFeedback(null);
    setOptionalTranslationsOpen(false);
    if (targetId === '__new__') {
      setWizardStep(1);
      setAgentDraft(createInitialAgentDraft(currentCatalog));
      return;
    }
    const existing = currentCatalog.agents.find((a) => a.id === targetId);
    if (!existing) return;
    setAgentDraft({
      id: existing.id,
      code: existing.code,
      titleEs: existing.title.es,
      titleEn: existing.title.en,
      titleDe: existing.title.de,
      shortEs: existing.shortDescription.es,
      shortEn: existing.shortDescription.en,
      shortDe: existing.shortDescription.de,
      fullEs: existing.fullDescription.es,
      fullEn: existing.fullDescription.en,
      fullDe: existing.fullDescription.de,
      useCasesEs: existing.useCases.es.join('\n'),
      useCasesEn: existing.useCases.en.join('\n'),
      useCasesDe: existing.useCases.de.join('\n'),
      domainKey: existing.domainKey,
      categoryKey: existing.categoryKey,
      license: existing.license,
      launcherType: inferLauncherType(existing.url, existing.launcherType),
      contact: existing.contact,
      url: existing.url,
      imageUrl: existing.imageUrl,
      keywords: existing.keywords.join(', '),
      promptEs: existing.samplePrompts.es[0] ?? '',
      promptEn: existing.samplePrompts.en[0] ?? '',
      promptDe: existing.samplePrompts.de[0] ?? '',
      extraPrompts: {
        es: existing.samplePrompts.es.slice(1),
        en: existing.samplePrompts.en.slice(1),
        de: existing.samplePrompts.de.slice(1),
      },
      artworkTheme: existing.artworkTheme,
      accentColor: existing.accentColor,
      isFeatured: existing.isFeatured,
    });
  };

  const handleSelectExistingPrompt = (targetId: string) => {
    setSelectedExistingPromptId(targetId);
    setFeedback(null);
    if (targetId === '__new__') {
      setPromptDraft(createInitialPromptDraft(currentCatalog));
      return;
    }
    const existing = currentCatalog.prompts.find((p) => p.id === targetId);
    if (!existing) return;
    setPromptDraft({
      id: existing.id,
      code: existing.code || '',
      titleEs: existing.title.es,
      titleEn: existing.title.en,
      titleDe: existing.title.de,
      domainKey: existing.domainKey,
      recommendedTool: existing.recommendedTool,
      complexity: existing.complexity ?? 'basic',
      author: existing.author,
      bodyEs: existing.promptText.es,
      bodyEn: existing.promptText.en,
      bodyDe: existing.promptText.de,
      tipEs: existing.contextTip.es,
      tipEn: existing.contextTip.en,
      tipDe: existing.contextTip.de,
      category: existing.category,
      categoryRaw: existing.categoryRaw,
      visualHint: existing.visualHint,
      artworkTheme: existing.artworkTheme ?? 'data-grid',
      accentColor: existing.accentColor ?? 'teal',
    });
  };

  const updateAgentUrl = (nextUrl: string) => {
    const inferred = inferLauncherType(nextUrl, agentDraft.launcherType);
    setAgentDraft((prev) => ({
      ...prev,
      url: nextUrl,
      launcherType: inferred,
    }));
  };

  const urlInspection = useMemo(
    () => inspectAgentUrl(agentDraft.url),
    [agentDraft.url]
  );

  const draftAgentItem = useMemo<AgentItem>(() => {
    const safeUrl = sanitizeCorporateAgentUrl(agentDraft.url);
    const derivedLauncher = inferLauncherType(safeUrl, agentDraft.launcherType);
    const domainLabels = {
      es: TRANSLATIONS.es.domains[agentDraft.domainKey],
      en: TRANSLATIONS.en.domains[agentDraft.domainKey],
      de: TRANSLATIONS.de.domains[agentDraft.domainKey],
    };
    const categoryLabels = {
      es: TRANSLATIONS.es.categories[agentDraft.categoryKey],
      en: TRANSLATIONS.en.categories[agentDraft.categoryKey],
      de: TRANSLATIONS.de.categories[agentDraft.categoryKey],
    };
    const safeImg = isSafeImageUrl(agentDraft.imageUrl)
      ? agentDraft.imageUrl.trim()
      : undefined;
    const keywords = agentDraft.keywords
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);

    if (selectedExistingAgentId === '__new__') {
      const titleMap = {
        es: agentDraft.titleEs,
        en: agentDraft.titleEn,
        de: agentDraft.titleDe,
      };
      const shortMap = {
        es: agentDraft.shortEs,
        en: agentDraft.shortEn,
        de: agentDraft.shortDe,
      };
      const fullMap = {
        es: agentDraft.fullEs,
        en: agentDraft.fullEn,
        de: agentDraft.fullDe,
      };
      const promptMap = {
        es: agentDraft.promptEs,
        en: agentDraft.promptEn,
        de: agentDraft.promptDe,
      };
      const useCasesMap = {
        es: agentDraft.useCasesEs,
        en: agentDraft.useCasesEn,
        de: agentDraft.useCasesDe,
      };

      const built = buildSingleLanguageAgentPayload({
        baseLang,
        id: agentDraft.id,
        code: agentDraft.code,
        title: titleMap[baseLang],
        shortDescription: shortMap[baseLang],
        fullDescription: fullMap[baseLang],
        samplePrompt: promptMap[baseLang],
        useCasesText: useCasesMap[baseLang],
        domainKey: agentDraft.domainKey,
        domainLabels,
        categoryKey: agentDraft.categoryKey,
        categoryLabels,
        license: agentDraft.license,
        launcherType: derivedLauncher,
        contact: agentDraft.contact,
        url: safeUrl,
        imageUrl: safeImg,
        keywords,
        artworkTheme: agentDraft.artworkTheme,
        accentColor: agentDraft.accentColor,
        translations: {
          es: {
            title: agentDraft.titleEs,
            shortDescription: agentDraft.shortEs,
            fullDescription: agentDraft.fullEs,
            samplePrompt: agentDraft.promptEs,
            useCasesText: agentDraft.useCasesEs,
          },
          en: {
            title: agentDraft.titleEn,
            shortDescription: agentDraft.shortEn,
            fullDescription: agentDraft.fullEn,
            samplePrompt: agentDraft.promptEn,
            useCasesText: agentDraft.useCasesEn,
          },
          de: {
            title: agentDraft.titleDe,
            shortDescription: agentDraft.shortDe,
            fullDescription: agentDraft.fullDe,
            samplePrompt: agentDraft.promptDe,
            useCasesText: agentDraft.useCasesDe,
          },
        },
      });
      return {
        ...built,
        isFeatured: agentDraft.isFeatured,
      };
    }

    const cleanId =
      agentDraft.id
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'custom-agent';
    const titleEs = agentDraft.titleEs.trim() || 'Agente Compras';
    const titleEn = agentDraft.titleEn.trim() || titleEs;
    const titleDe = agentDraft.titleDe.trim() || titleEn;
    const shortEs = agentDraft.shortEs.trim() || titleEs;
    const shortEn = agentDraft.shortEn.trim() || shortEs;
    const shortDe = agentDraft.shortDe.trim() || shortEn;
    const fullEs = agentDraft.fullEs.trim() || shortEs;
    const fullEn = agentDraft.fullEn.trim() || shortEn;
    const fullDe = agentDraft.fullDe.trim() || shortDe;
    const pEs = agentDraft.promptEs.trim() || shortEs;
    const pEn = agentDraft.promptEn.trim() || shortEn;
    const pDe = agentDraft.promptDe.trim() || shortDe;

    return {
      id: cleanId,
      code: agentDraft.code.trim() || 'AG-13',
      title: { es: titleEs, en: titleEn, de: titleDe },
      shortDescription: { es: shortEs, en: shortEn, de: shortDe },
      fullDescription: { es: fullEs, en: fullEn, de: fullDe },
      domain: domainLabels,
      category: categoryLabels,
      domainKey: agentDraft.domainKey,
      categoryKey: agentDraft.categoryKey,
      samplePrompts: {
        es: [pEs, ...(agentDraft.extraPrompts?.es ?? [])],
        en: [pEn, ...(agentDraft.extraPrompts?.en ?? [])],
        de: [pDe, ...(agentDraft.extraPrompts?.de ?? [])],
      },
      useCases: {
        es: parseLines(agentDraft.useCasesEs, shortEs),
        en: parseLines(agentDraft.useCasesEn, shortEn),
        de: parseLines(agentDraft.useCasesDe, shortDe),
      },
      keywords,
      license: agentDraft.license,
      contact: agentDraft.contact.trim() || 'Equipo M-BZ',
      url: safeUrl,
      launcherType: derivedLauncher,
      imageUrl: safeImg ?? `/agents/${cleanId}.png`,
      artworkTheme: agentDraft.artworkTheme,
      accentColor: agentDraft.accentColor,
      isFeatured: agentDraft.isFeatured,
    };
  }, [agentDraft, baseLang, selectedExistingAgentId]);

  const githubIssueUrl = useMemo(
    () =>
      buildGitHubIssueUrl({
        owner: githubOwner,
        repo: githubRepo,
        agent: draftAgentItem,
      }),
    [githubOwner, githubRepo, draftAgentItem]
  );

  const draftPromptItem = useMemo<PromptItem>(() => {
    const cleanId =
      promptDraft.id
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'custom-prompt';
    const titleEs = promptDraft.titleEs.trim() || 'Prompt Compras';
    const titleEn = promptDraft.titleEn.trim() || titleEs;
    const titleDe = promptDraft.titleDe.trim() || titleEn;
    const bodyEs = promptDraft.bodyEs.trim() || titleEs;
    const bodyEn = promptDraft.bodyEn.trim() || bodyEs;
    const bodyDe = promptDraft.bodyDe.trim() || bodyEn;

    return {
      id: cleanId,
      code: promptDraft.code.trim() || `PR-${String(currentCatalog.prompts.length + 1).padStart(3, '0')}`,
      title: { es: titleEs, en: titleEn, de: titleDe },
      category: promptDraft.category ?? {
        es: t.domains[promptDraft.domainKey],
        en: t.domains[promptDraft.domainKey],
        de: t.domains[promptDraft.domainKey],
      },
      categoryRaw: promptDraft.categoryRaw,
      domainKey: promptDraft.domainKey,
      recommendedTool: promptDraft.recommendedTool,
      complexity: promptDraft.complexity,
      promptText: { es: bodyEs, en: bodyEn, de: bodyDe },
      contextTip: {
        es: promptDraft.tipEs.trim() || 'Reemplaza las variables entre corchetes.',
        en: promptDraft.tipEn.trim() || 'Replace bracketed variables before running.',
        de: promptDraft.tipDe.trim() || 'Platzhalter vor der Ausführung ausfüllen.',
      },
      visualHint: promptDraft.visualHint,
      artworkTheme: promptDraft.artworkTheme,
      accentColor: promptDraft.accentColor,
      author: promptDraft.author.trim() || 'Equipo M-BZ',
    };
  }, [promptDraft, currentCatalog.prompts.length, t]);

  const snippetJson = useMemo(() => {
    const entry = entryType === 'agent' ? draftAgentItem : draftPromptItem;
    return JSON.stringify(entry, null, 2);
  }, [entryType, draftAgentItem, draftPromptItem]);

  const filteredManagerList = useMemo(() => {
    const q = normalizeSearch(managerSearch);
    if (entryType === 'agent') {
      return currentCatalog.agents.filter((a) => {
        if (!q) return true;
        return (
          normalizeSearch(a.code).includes(q) ||
          normalizeSearch(a.title[lang]).includes(q) ||
          normalizeSearch(a.contact).includes(q)
        );
      });
    }
    return currentCatalog.prompts
      .filter((p) => {
        if (!q) return true;
        return (
          normalizeSearch(p.code ?? p.id).includes(q) ||
          normalizeSearch(p.title[lang]).includes(q)
        );
      })
      .slice(0, 40);
  }, [entryType, currentCatalog.agents, currentCatalog.prompts, managerSearch, lang]);

  const handleCopySnippet = async () => {
    const ok = await copyTextToClipboard(snippetJson);
    if (ok) {
      setCopiedSnippet(true);
      onNotifyToast?.(t.copiedBtn);
      setTimeout(() => setCopiedSnippet(false), 2000);
    }
  };

  const handleAddDraftToPreview = () => {
    if (entryType === 'agent') {
      const urlCheck = validateAgentLaunchUrl(agentDraft.url);
      if (!urlCheck.valid) {
        setFeedback({ type: 'error', message: t.builderErrorInvalidUrl });
        return;
      }
      if (!urlCheck.approved) {
        setFeedback({ type: 'error', message: t.builderErrorUnapprovedHost });
        return;
      }
      const existingIdx = currentCatalog.agents.findIndex(
        (a) => a.id === draftAgentItem.id
      );
      const nextAgents =
        existingIdx >= 0
          ? currentCatalog.agents.map((a, i) => (i === existingIdx ? draftAgentItem : a))
          : [...currentCatalog.agents, draftAgentItem];
      onApplyCatalog({
        ...currentCatalog,
        updatedAt: new Date().toISOString().slice(0, 10),
        agents: nextAgents,
      });
      setSelectedExistingAgentId(draftAgentItem.id);
    } else {
      const existingIdx = currentCatalog.prompts.findIndex(
        (p) => p.id === draftPromptItem.id
      );
      const nextPrompts =
        existingIdx >= 0
          ? currentCatalog.prompts.map((p, i) => (i === existingIdx ? draftPromptItem : p))
          : [...currentCatalog.prompts, draftPromptItem];
      onApplyCatalog({
        ...currentCatalog,
        updatedAt: new Date().toISOString().slice(0, 10),
        prompts: nextPrompts,
      });
      setSelectedExistingPromptId(draftPromptItem.id);
    }
    setFeedback({ type: 'success', message: t.builderSuccessApply });
  };

  const handleDownloadCatalogJson = () => {
    const jsonString = `${JSON.stringify(currentCatalog, null, 2)}\n`;
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'catalog.json';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const handleApplyImport = (textOverride?: string) => {
    const sourceText = typeof textOverride === 'string' ? textOverride : rawInput;
    const result = parseCatalogImport(sourceText, currentCatalog);
    if (!result.ok) {
      setFeedback({ type: 'error', message: `${t.builderErrorParse} (${result.error})` });
      return;
    }
    onApplyCatalog(result.catalog);
    setFeedback({
      type: 'success',
      message: `${t.builderSuccessApply} (${result.count})`,
    });
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setRawInput(text);
      handleApplyImport(text);
    };
    reader.readAsText(file);
  };

  const handlePublishToGitHub = async (e: FormEvent) => {
    e.preventDefault();
    setGithubResult(null);
    setIsPublishingGitHub(true);
    try {
      const res = await publishCatalogToGitHub({
        token: githubToken,
        owner: githubOwner,
        repo: githubRepo,
        branch: githubBranch || 'main',
        commitMessage: githubCommitMsg,
        catalog: currentCatalog,
      });
      if (res.ok) {
        setGithubResult({
          type: 'success',
          message: t.githubPublishSuccess,
          commitUrl: res.commitUrl,
        });
      } else {
        setGithubResult({
          type: 'error',
          message: t.githubPublishErrors[res.code],
        });
      }
    } finally {
      setIsPublishingGitHub(false);
    }
  };

  const promptPreviewSegments = splitPromptVariables(draftPromptItem.promptText[formLang]);

  return (
    <section
      aria-labelledby="studio-page-heading"
      data-testid="admin-studio-page"
      className="view-settle space-y-6"
    >
      {/* Top Studio Utility Bar (3-Tier Button Hierarchy) */}
      <div className="neu-panel organic-panel px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackToHub}
            data-testid="studio-back-btn"
            className="neu-btn px-3.5 py-2 rounded-full text-xs font-semibold text-[#002733] dark:text-[#F0F6F6] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
            <span>{t.studioBackToHubBtn}</span>
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="catalog-live-dot inline-flex rounded-full h-2 w-2 bg-[#008C82] dark:bg-[#C2FE06] shrink-0"
              />
              <h1
                id="studio-page-heading"
                className="text-lg sm:text-xl font-bold text-[#002733] dark:text-white tracking-tight truncate"
              >
                {t.studioTitle}
              </h1>
            </div>
            <p className="text-xs text-[#002733]/68 dark:text-[#F0F6F6]/68 truncate">
              {t.studioSubtitle}
            </p>
          </div>
        </div>

        {isUnlocked && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isPreviewActive && (
              <button
                type="button"
                onClick={() => {
                  onResetCatalog();
                  setFeedback({ type: 'success', message: t.builderSuccessReset });
                }}
                className="px-3 py-1.5 rounded-full text-xs font-semibold text-[#FF3CAC] hover:bg-[#FF3CAC]/10 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.builderResetOfficialBtn}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleLockSession}
              data-testid="studio-lock-btn"
              className="neu-btn px-3.5 py-2 rounded-full text-xs font-semibold text-[#002733] dark:text-[#F0F6F6] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
              <span>{t.studioLockBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadCatalogJson}
              data-testid="studio-download-json-btn"
              className="neu-btn-primary px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#C2FE06]" aria-hidden="true" />
              <span>{t.builderDownloadCatalogBtn}</span>
            </button>
          </div>
        )}
      </div>

      {/* Unauthenticated Gate: Login Screen or First-Run Session Hash Setup */}
      {!isUnlocked ? (
        <div className="max-w-lg mx-auto py-4 sm:py-8">
          {hashInfo.source === 'unconfigured' ? (
            <form
              onSubmit={handleFirstRunSetup}
              data-testid="studio-setup-form"
              className="neu-card organic-card p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#008C82]/14 dark:bg-[#C2FE06]/14 flex items-center justify-center shrink-0">
                  <KeyRound className="w-5 h-5 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-[#002733] dark:text-white">
                    {t.studioSetupTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#002733]/74 dark:text-[#F0F6F6]/74 leading-relaxed">
                    {t.studioSetupBody}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[#002733]/80 dark:text-[#F0F6F6]/80">
                    {t.studioSetupPasswordLabel}
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={setupPass1}
                    onChange={(e) => setSetupPass1(e.target.value)}
                    autoComplete="new-password"
                    data-testid="studio-setup-pass1"
                    className="neu-inset w-full rounded-xl px-3.5 py-2.5 text-sm text-[#002733] dark:text-white focus:outline-none"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[#002733]/80 dark:text-[#F0F6F6]/80">
                    {t.studioSetupConfirmLabel}
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={setupPass2}
                    onChange={(e) => setSetupPass2(e.target.value)}
                    autoComplete="new-password"
                    data-testid="studio-setup-pass2"
                    className="neu-inset w-full rounded-xl px-3.5 py-2.5 text-sm text-[#002733] dark:text-white focus:outline-none"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-xs font-semibold text-[#008C82] dark:text-[#C2FE06] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showPassword ? t.promptFillVarsHideBtn : t.studioPasswordLabel}</span>
                </button>
              </div>

              {setupError && (
                <div
                  role="alert"
                  className="rounded-xl px-3.5 py-2.5 text-xs font-medium bg-[#FF3CAC]/12 border border-[#FF3CAC]/40 flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-[#FF3CAC] shrink-0" aria-hidden="true" />
                  <span>{setupError}</span>
                </div>
              )}

              <button
                type="submit"
                data-testid="studio-setup-submit"
                className="neu-btn-primary w-full py-2.5 rounded-full text-xs sm:text-sm font-semibold cursor-pointer"
              >
                {t.studioSetupCreateBtn}
              </button>
            </form>
          ) : (
            <form
              onSubmit={handleUnlockSubmit}
              data-testid="studio-login-form"
              className="neu-card organic-card p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#002733]/10 dark:bg-[#C2FE06]/14 flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-[#002733] dark:text-white">
                    {t.studioLoginTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#002733]/74 dark:text-[#F0F6F6]/74 leading-relaxed">
                    {t.studioLoginSubtitle}
                  </p>
                </div>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#002733]/80 dark:text-[#F0F6F6]/80">
                  {t.studioPasswordLabel}
                </span>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder={t.studioPasswordPlaceholder}
                    disabled={lockoutRemainingSec > 0}
                    autoComplete="current-password"
                    data-testid="studio-password-input"
                    className="neu-inset w-full rounded-xl pl-3.5 pr-10 py-2.5 text-sm text-[#002733] dark:text-white focus:outline-none disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Toggle password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#002733]/55 dark:text-[#F0F6F6]/55 hover:text-[#002733] dark:hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </label>

              {lockoutRemainingSec > 0 && (
                <div
                  role="alert"
                  data-testid="studio-rate-limit-alert"
                  className="rounded-xl px-3.5 py-2.5 text-xs font-semibold bg-[#FF3CAC]/14 border border-[#FF3CAC]/45 flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-[#FF3CAC] shrink-0" aria-hidden="true" />
                  <span>
                    {t.studioRateLimitNotice.replace('{seconds}', String(lockoutRemainingSec))}
                  </span>
                </div>
              )}

              {authError && lockoutRemainingSec === 0 && (
                <div
                  role="alert"
                  data-testid="studio-login-error"
                  className="rounded-xl px-3.5 py-2.5 text-xs font-medium bg-[#FF3CAC]/12 border border-[#FF3CAC]/40 flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-[#FF3CAC] shrink-0" aria-hidden="true" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={lockoutRemainingSec > 0 || !passwordInput}
                data-testid="studio-unlock-submit"
                className="neu-btn-primary w-full py-2.5 rounded-full text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t.studioUnlockBtn}
              </button>
            </form>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Generated VITE_ADMIN_HASH export notice (shown right after first-run setup) */}
          {generatedHashCopy && (
            <div className="neu-panel organic-panel p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-[#008C82]/35 dark:border-[#C2FE06]/35">
              <div className="space-y-1 min-w-0">
                <p className="text-xs font-semibold text-[#008C82] dark:text-[#C2FE06]">
                  {t.studioGeneratedHashLabel}
                </p>
                <code className="block font-mono-tabular text-[11px] text-[#002733] dark:text-white break-all">
                  VITE_ADMIN_HASH=&quot;{generatedHashCopy}&quot;
                </code>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyGeneratedHash()}
                className="neu-btn px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <AnimatedCopyIcon
                  copied={copiedHash}
                  className="w-3.5 h-3.5"
                  copyClassName="text-[#008C82] dark:text-[#C2FE06]"
                />
                <span>{copiedHash ? t.copiedBtn : t.builderCopySnippetBtn}</span>
              </button>
            </div>
          )}

          {/* Mode & Type Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <LayoutGroup id="studio-builder-mode">
                <div className="neu-inset p-1 rounded-full inline-flex gap-1">
                  {(
                    [
                      { value: 'form', label: t.builderModeForm },
                      { value: 'import', label: t.builderModeImport },
                    ] as const
                  ).map((opt) => {
                    const active = builderMode === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setBuilderMode(opt.value)}
                        aria-pressed={active}
                        className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                          active
                            ? 'text-white'
                            : 'text-[#002733]/75 dark:text-[#F0F6F6]/75 hover:text-[#002733] dark:hover:text-white'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layout="position"
                            layoutId="studio-builder-mode-pill"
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

              {builderMode === 'form' && (
                <LayoutGroup id="studio-entry-type">
                  <div className="neu-inset p-1 rounded-full inline-flex gap-1">
                    {(
                      [
                        {
                          value: 'agent',
                          label: `${t.builderEntryAgent} (${currentCatalog.agents.length})`,
                        },
                        {
                          value: 'prompt',
                          label: `${t.builderEntryPrompt} (${currentCatalog.prompts.length})`,
                        },
                      ] as const
                    ).map((opt) => {
                      const active = entryType === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setEntryType(opt.value)}
                          aria-pressed={active}
                          className={`relative px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                            active
                              ? 'text-white'
                              : 'text-[#002733]/75 dark:text-[#F0F6F6]/75 hover:text-[#002733] dark:hover:text-white'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layout="position"
                              layoutId="studio-entry-type-pill"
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
              )}
            </div>

            <span className="text-xs font-medium text-[#008C82] dark:text-[#C2FE06] inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.studioSessionActiveNote}</span>
            </span>
          </div>

          {builderMode === 'form' ? (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Column 1 (3 cols): Context-Adapted Neomorphic Catalog Entry List */}
              <aside className="xl:col-span-3 neu-panel organic-panel p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#008C82] dark:text-[#C2FE06]">
                    {t.studioCatalogListTitle}
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      entryType === 'agent'
                        ? handleSelectExistingAgent('__new__')
                        : handleSelectExistingPrompt('__new__')
                    }
                    className="text-xs font-semibold text-[#008C82] dark:text-[#C2FE06] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {entryType === 'agent'
                        ? t.builderCreateNewAgentOption
                        : t.builderCreateNewPromptOption}
                    </span>
                  </button>
                </div>

                <div className="relative">
                  <Search
                    className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={managerSearch}
                    onChange={(e) => setManagerSearch(e.target.value)}
                    placeholder={t.studioCatalogSearchPlaceholder}
                    className="neu-inset w-full rounded-full pl-8 pr-3 py-1.5 text-xs text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                  />
                </div>

                <ul
                  data-testid="studio-catalog-manager-list"
                  className="max-h-[540px] overflow-y-auto space-y-1.5 pr-1"
                >
                  {filteredManagerList.map((entry) => {
                    const isSelected =
                      entryType === 'agent'
                        ? selectedExistingAgentId === entry.id
                        : selectedExistingPromptId === entry.id;
                    const code =
                      entryType === 'agent'
                        ? (entry as AgentItem).code
                        : (entry as PromptItem).code || entry.id;
                    return (
                      <li key={entry.id}>
                        <button
                          type="button"
                          onClick={() =>
                            entryType === 'agent'
                              ? handleSelectExistingAgent(entry.id)
                              : handleSelectExistingPrompt(entry.id)
                          }
                          className={`neu-list-row w-full text-left px-3 py-2 rounded-xl flex items-center justify-between gap-2 cursor-pointer ${
                            isSelected
                              ? '!border-[#008C82] dark:!border-[#C2FE06] bg-[#008C82]/10 dark:bg-[#C2FE06]/10'
                              : ''
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <span className="block font-mono-tabular text-[11px] font-bold text-[#008C82] dark:text-[#C2FE06]">
                              {code}
                            </span>
                            <span className="block text-xs font-semibold text-[#002733] dark:text-white truncate">
                              {entry.title[lang]}
                            </span>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </aside>

              {/* Column 2 (5 cols): URL-First 4-Step Wizard for Agents or Prompt Form */}
              <div className="xl:col-span-5 neu-panel organic-panel p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#008C82] dark:text-[#C2FE06]">
                    {entryType === 'agent' ? t.builderEntryAgent : t.builderEntryPrompt}
                  </span>

                  {(entryType === 'prompt' || selectedExistingAgentId !== '__new__') && (
                    <LayoutGroup id="studio-form-lang">
                      <div className="neu-inset p-0.5 rounded-full inline-flex gap-0.5">
                        {(['es', 'en', 'de'] as Language[]).map((code) => {
                          const active = formLang === code;
                          return (
                            <button
                              key={code}
                              type="button"
                              onClick={() => setFormLang(code)}
                              aria-pressed={active}
                              className={`relative px-2.5 py-1 rounded-full text-[11px] font-bold uppercase cursor-pointer transition-colors ${
                                active
                                  ? 'text-white'
                                  : 'text-[#002733]/70 dark:text-[#F0F6F6]/70 hover:text-[#002733] dark:hover:text-white'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layout="position"
                                  layoutId="studio-form-lang-pill"
                                  style={{ borderRadius: 9999 }}
                                  transition={PILL_SPRING}
                                  aria-hidden="true"
                                  className="neu-btn-active absolute inset-0 rounded-full"
                                />
                              )}
                              <span className="relative z-10">{code}</span>
                            </button>
                          );
                        })}
                      </div>
                    </LayoutGroup>
                  )}
                </div>

                {entryType === 'agent' ? (
                  <div className="space-y-4">
                    {/* 4-Step Wizard Stepper */}
                    <LayoutGroup id="studio-wizard-steps">
                      <div
                        role="tablist"
                        aria-label="Agent wizard steps"
                        className="neu-inset p-1 rounded-2xl grid grid-cols-2 sm:grid-cols-4 gap-1"
                      >
                        {(
                          [
                            { step: 1, label: t.studioWizardStep1 },
                            { step: 2, label: t.studioWizardStep2 },
                            { step: 3, label: t.studioWizardStep3 },
                            { step: 4, label: t.studioWizardStep4 },
                          ] as const
                        ).map((item) => {
                          const isActive = wizardStep === item.step;
                          return (
                            <button
                              key={item.step}
                              type="button"
                              role="tab"
                              aria-selected={isActive}
                              data-testid={`studio-wizard-step-${item.step}`}
                              onClick={() => setWizardStep(item.step)}
                              className={`relative px-2 py-1.5 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                                isActive
                                  ? 'text-white'
                                  : 'text-[#002733]/70 dark:text-[#F0F6F6]/70 hover:text-[#002733] dark:hover:text-white'
                              }`}
                            >
                              {isActive && (
                                <motion.span
                                  layout="position"
                                  layoutId="studio-wizard-pill"
                                  style={{ borderRadius: 12 }}
                                  transition={PILL_SPRING}
                                  aria-hidden="true"
                                  className="neu-btn-active absolute inset-0 rounded-xl"
                                />
                              )}
                              <span className="relative z-10 inline-flex items-center gap-1 min-w-0">
                                <span className="font-mono-tabular opacity-80">{item.step}.</span>
                                <span className="truncate">{item.label}</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </LayoutGroup>

                    {/* Step 1: URL Inspection & Code/Slug */}
                    {wizardStep === 1 && (
                      <div className="space-y-3.5" data-testid="studio-wizard-panel-1">
                        <label className="block space-y-1">
                          <span className="text-[11px] font-semibold opacity-80">
                            {t.builderFieldUrl}
                          </span>
                          <input
                            type="url"
                            value={agentDraft.url}
                            onChange={(e) => updateAgentUrl(e.target.value)}
                            data-testid="studio-agent-url-input"
                            placeholder="https://teams.microsoft.com/l/app/... o https://m365.cloud.microsoft/..."
                            className="neu-inset w-full rounded-xl px-3 py-2.5 text-xs font-mono text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                          />
                          <p className="text-[11px] text-[#002733]/65 dark:text-[#F0F6F6]/65">
                            {t.studioPasteUrlHint} {t.builderApprovedHostsHint}
                          </p>
                        </label>

                        {/* Live URL Inspection Readout */}
                        <div
                          data-testid="studio-url-inspection"
                          className={`rounded-xl p-3 text-xs space-y-1.5 border ${
                            urlInspection.valid && urlInspection.approved
                              ? 'bg-[#008C82]/10 dark:bg-[#C2FE06]/10 border-[#008C82]/30 dark:border-[#C2FE06]/30'
                              : 'bg-[#FF3CAC]/10 border-[#FF3CAC]/35'
                          }`}
                        >
                          {!urlInspection.valid ? (
                            <p className="font-semibold text-[#FF3CAC]">
                              {t.builderErrorInvalidUrl}
                            </p>
                          ) : !urlInspection.approved ? (
                            <p className="font-semibold text-[#FF3CAC]">
                              {t.builderErrorUnapprovedHost} ({urlInspection.host})
                            </p>
                          ) : (
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-[#008C82] dark:text-[#C2FE06]">
                                {t.studioUrlDetectedLabel}:
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-[#002733]/10 dark:bg-white/15 font-semibold">
                                {t.launcherBadges[urlInspection.launcherType]}
                              </span>
                              <span className="font-mono-tabular text-[11px] opacity-80">
                                {urlInspection.host}
                              </span>
                              {urlInspection.titleId && (
                                <span className="font-mono-tabular text-[11px] px-2 py-0.5 rounded-full bg-[#008C82]/15 dark:bg-[#C2FE06]/15">
                                  titleId: {urlInspection.titleId}
                                </span>
                              )}
                              {urlInspection.sharedAppResource && (
                                <span className="font-mono-tabular text-[11px] px-2 py-0.5 rounded-full bg-[#8B2EFF]/15 text-[#5E17B8] dark:text-[#DFB5FF]">
                                  {urlInspection.sharedAppResource}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <label className="space-y-1">
                            <span className="text-[11px] font-semibold opacity-75">
                              {t.builderFieldCode}
                            </span>
                            <input
                              type="text"
                              value={agentDraft.code}
                              onChange={(e) =>
                                setAgentDraft((prev) => ({ ...prev, code: e.target.value }))
                              }
                              data-testid="studio-agent-code-input"
                              className="neu-inset w-full rounded-xl px-3 py-2 text-xs font-mono text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                            />
                          </label>
                          <label className="space-y-1">
                            <span className="text-[11px] font-semibold opacity-75">
                              {t.builderFieldId}
                            </span>
                            <input
                              type="text"
                              value={agentDraft.id}
                              onChange={(e) =>
                                setAgentDraft((prev) => ({ ...prev, id: e.target.value }))
                              }
                              data-testid="studio-agent-id-input"
                              className="neu-inset w-full rounded-xl px-3 py-2 text-xs font-mono text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                            />
                          </label>
                        </div>

                        <div className="flex justify-end pt-1">
                          <button
                            type="button"
                            onClick={() => setWizardStep(2)}
                            data-testid="studio-wizard-next-1"
                            className="neu-btn-primary px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>{t.studioNextStepBtn}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#C2FE06]" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Step 2: 1-Language Content + Optional Translations */}
                    {wizardStep === 2 && (
                      <div className="space-y-3" data-testid="studio-wizard-panel-2">
                        {selectedExistingAgentId === '__new__' && (
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                            <span className="text-[11px] font-semibold text-[#002733]/75 dark:text-[#F0F6F6]/75">
                              {t.studioBaseLangLabel}
                            </span>
                            <LayoutGroup id="studio-base-lang">
                              <div className="neu-inset p-0.5 rounded-full inline-flex gap-0.5">
                                {(['es', 'en', 'de'] as Language[]).map((code) => {
                                  const active = baseLang === code;
                                  return (
                                    <button
                                      key={code}
                                      type="button"
                                      onClick={() => {
                                        setBaseLang(code);
                                        setFormLang(code);
                                      }}
                                      aria-pressed={active}
                                      className={`relative px-2.5 py-1 rounded-full text-[11px] font-bold uppercase cursor-pointer transition-colors ${
                                        active
                                          ? 'text-white'
                                          : 'text-[#002733]/70 dark:text-[#F0F6F6]/70 hover:text-[#002733] dark:hover:text-white'
                                      }`}
                                    >
                                      {active && (
                                        <motion.span
                                          layout="position"
                                          layoutId="studio-base-lang-pill"
                                          style={{ borderRadius: 9999 }}
                                          transition={PILL_SPRING}
                                          aria-hidden="true"
                                          className="neu-btn-active absolute inset-0 rounded-full"
                                        />
                                      )}
                                      <span className="relative z-10">{code}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </LayoutGroup>
                          </div>
                        )}

                        {(() => {
                          const activeEditLang =
                            selectedExistingAgentId === '__new__' ? baseLang : formLang;
                          return (
                            <>
                              <label className="block space-y-1">
                                <span className="text-[11px] font-semibold opacity-75">
                                  {t.builderFieldTitle} ({activeEditLang.toUpperCase()})
                                </span>
                                <input
                                  type="text"
                                  value={
                                    activeEditLang === 'es'
                                      ? agentDraft.titleEs
                                      : activeEditLang === 'en'
                                        ? agentDraft.titleEn
                                        : agentDraft.titleDe
                                  }
                                  onChange={(e) => {
                                    const v = e.target.value;
                                    setAgentDraft((prev) =>
                                      activeEditLang === 'es'
                                        ? { ...prev, titleEs: v }
                                        : activeEditLang === 'en'
                                          ? { ...prev, titleEn: v }
                                          : { ...prev, titleDe: v }
                                    );
                                  }}
                                  data-testid="studio-agent-title-input"
                                  placeholder="Asistente de Contratos Marco"
                                  className="neu-inset w-full rounded-xl px-3 py-2 text-xs text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                                />
                              </label>

                              <label className="block space-y-1">
                                <span className="text-[11px] font-semibold opacity-75">
                                  {t.builderFieldShortDesc} ({activeEditLang.toUpperCase()})
                                </span>
                                <textarea
                                  rows={2}
                                  value={
                                    activeEditLang === 'es'
                                      ? agentDraft.shortEs
                                      : activeEditLang === 'en'
                                        ? agentDraft.shortEn
                                        : agentDraft.shortDe
                                  }
                                  onChange={(e) => {
                                    const v = e.target.value;
                                    setAgentDraft((prev) =>
                                      activeEditLang === 'es'
                                        ? { ...prev, shortEs: v }
                                        : activeEditLang === 'en'
                                          ? { ...prev, shortEn: v }
                                          : { ...prev, shortDe: v }
                                    );
                                  }}
                                  placeholder="Resume qué resuelve este agente en 1 línea..."
                                  className="neu-inset w-full rounded-xl px-3 py-2 text-xs text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                                />
                              </label>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <label className="space-y-1">
                                  <span className="text-[11px] font-semibold opacity-75">
                                    {t.builderFieldContact}
                                  </span>
                                  <input
                                    type="text"
                                    value={agentDraft.contact}
                                    onChange={(e) =>
                                      setAgentDraft((prev) => ({
                                        ...prev,
                                        contact: e.target.value,
                                      }))
                                    }
                                    className="neu-inset w-full rounded-xl px-3 py-2 text-xs text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                                  />
                                </label>

                                <label className="space-y-1">
                                  <span className="text-[11px] font-semibold opacity-75">
                                    {t.builderFieldSamplePrompt} ({activeEditLang.toUpperCase()})
                                  </span>
                                  <input
                                    type="text"
                                    value={
                                      activeEditLang === 'es'
                                        ? agentDraft.promptEs
                                        : activeEditLang === 'en'
                                          ? agentDraft.promptEn
                                          : agentDraft.promptDe
                                    }
                                    onChange={(e) => {
                                      const v = e.target.value;
                                      setAgentDraft((prev) =>
                                        activeEditLang === 'es'
                                          ? { ...prev, promptEs: v }
                                          : activeEditLang === 'en'
                                            ? { ...prev, promptEn: v }
                                            : { ...prev, promptDe: v }
                                      );
                                    }}
                                    className="neu-inset w-full rounded-xl px-3 py-2 text-xs text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                                  />
                                </label>
                              </div>

                              <label className="block space-y-1">
                                <span className="text-[11px] font-semibold opacity-75">
                                  {t.builderFieldFullDesc} ({activeEditLang.toUpperCase()})
                                </span>
                                <textarea
                                  rows={2}
                                  value={
                                    activeEditLang === 'es'
                                      ? agentDraft.fullEs
                                      : activeEditLang === 'en'
                                        ? agentDraft.fullEn
                                        : agentDraft.fullDe
                                  }
                                  onChange={(e) => {
                                    const v = e.target.value;
                                    setAgentDraft((prev) =>
                                      activeEditLang === 'es'
                                        ? { ...prev, fullEs: v }
                                        : activeEditLang === 'en'
                                          ? { ...prev, fullEn: v }
                                          : { ...prev, fullDe: v }
                                    );
                                  }}
                                  className="neu-inset w-full rounded-xl px-3 py-2 text-xs text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                                />
                              </label>
                            </>
                          );
                        })()}

                        {selectedExistingAgentId === '__new__' && (
                          <div className="pt-1 space-y-2">
                            <p className="text-[11px] text-[#002733]/65 dark:text-[#F0F6F6]/65">
                              {t.studioSingleLangHint}
                            </p>
                            <button
                              type="button"
                              onClick={() => setOptionalTranslationsOpen((prev) => !prev)}
                              aria-expanded={optionalTranslationsOpen}
                              className="text-xs font-semibold text-[#008C82] dark:text-[#C2FE06] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <span>{t.studioTranslateOptionalBtn}</span>
                              <ChevronDown
                                className={`w-3.5 h-3.5 transition-transform ${
                                  optionalTranslationsOpen ? 'rotate-180' : ''
                                }`}
                                aria-hidden="true"
                              />
                            </button>

                            <AnimatePresence initial={false}>
                              {optionalTranslationsOpen && (
                                <motion.div
                                  key="studio-optional-translations"
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={MICRO_FADE_TRANSITION}
                                  className="overflow-hidden"
                                >
                                  <div className="neu-inset rounded-xl p-3 space-y-2.5">
                                {(['es', 'en', 'de'] as Language[])
                                  .filter((l) => l !== baseLang)
                                  .map((otherLang) => (
                                    <div key={otherLang} className="space-y-1.5">
                                      <span className="text-[10px] font-bold uppercase text-[#008C82] dark:text-[#C2FE06]">
                                        {otherLang.toUpperCase()}
                                      </span>
                                      <input
                                        type="text"
                                        placeholder={`${t.builderFieldTitle} (${otherLang.toUpperCase()})`}
                                        value={
                                          otherLang === 'es'
                                            ? agentDraft.titleEs
                                            : otherLang === 'en'
                                              ? agentDraft.titleEn
                                              : agentDraft.titleDe
                                        }
                                        onChange={(e) => {
                                          const v = e.target.value;
                                          setAgentDraft((prev) =>
                                            otherLang === 'es'
                                              ? { ...prev, titleEs: v }
                                              : otherLang === 'en'
                                                ? { ...prev, titleEn: v }
                                                : { ...prev, titleDe: v }
                                          );
                                        }}
                                        className="w-full rounded-lg px-2.5 py-1.5 text-xs bg-[#F6FAFA] dark:bg-[#0B1920] text-[#002733] dark:text-white border border-[#002733]/12 dark:border-white/12 focus:outline-none"
                                      />
                                      <input
                                        type="text"
                                        placeholder={`${t.builderFieldShortDesc} (${otherLang.toUpperCase()})`}
                                        value={
                                          otherLang === 'es'
                                            ? agentDraft.shortEs
                                            : otherLang === 'en'
                                              ? agentDraft.shortEn
                                              : agentDraft.shortDe
                                        }
                                        onChange={(e) => {
                                          const v = e.target.value;
                                          setAgentDraft((prev) =>
                                            otherLang === 'es'
                                              ? { ...prev, shortEs: v }
                                              : otherLang === 'en'
                                                ? { ...prev, shortEn: v }
                                                : { ...prev, shortDe: v }
                                          );
                                        }}
                                        className="w-full rounded-lg px-2.5 py-1.5 text-xs bg-[#F6FAFA] dark:bg-[#0B1920] text-[#002733] dark:text-white border border-[#002733]/12 dark:border-white/12 focus:outline-none"
                                      />
                                    </div>
                                  ))}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-1">
                          <button
                            type="button"
                            onClick={() => setWizardStep(1)}
                            className="neu-btn px-3.5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.studioPrevStepBtn}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setWizardStep(3)}
                            data-testid="studio-wizard-next-2"
                            className="neu-btn-primary px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>{t.studioNextStepBtn}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#C2FE06]" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Step 3: Domain, Category, License, Theme */}
                    {wizardStep === 3 && (
                      <div className="space-y-3" data-testid="studio-wizard-panel-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <label className="space-y-1">
                            <span className="text-[11px] font-semibold opacity-75">
                              {t.builderFieldDomain}
                            </span>
                            <select
                              value={agentDraft.domainKey}
                              onChange={(e) =>
                                setAgentDraft((prev) => ({
                                  ...prev,
                                  domainKey: e.target.value as DomainKey,
                                }))
                              }
                              className="neu-inset w-full rounded-xl px-3 py-2 text-xs text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                            >
                              {DOMAIN_OPTIONS.map((key) => (
                                <option
                                  key={key}
                                  value={key}
                                  className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                                >
                                  {t.domains[key]}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="space-y-1">
                            <span className="text-[11px] font-semibold opacity-75">
                              {t.builderFieldCategory}
                            </span>
                            <select
                              value={agentDraft.categoryKey}
                              onChange={(e) =>
                                setAgentDraft((prev) => ({
                                  ...prev,
                                  categoryKey: e.target.value as CategoryKey,
                                }))
                              }
                              className="neu-inset w-full rounded-xl px-3 py-2 text-xs text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                            >
                              {CATEGORY_OPTIONS.map((key) => (
                                <option
                                  key={key}
                                  value={key}
                                  className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                                >
                                  {t.categories[key]}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <label className="space-y-1">
                            <span className="text-[11px] font-semibold opacity-75">
                              {t.builderFieldLicense}
                            </span>
                            <select
                              value={agentDraft.license}
                              onChange={(e) =>
                                setAgentDraft((prev) => ({
                                  ...prev,
                                  license: e.target.value as LicenseTier,
                                }))
                              }
                              className="neu-inset w-full rounded-xl px-2.5 py-2 text-xs text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                            >
                              <option
                                value="Copilot 365 (Premium)"
                                className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                              >
                                Copilot 365 (Premium)
                              </option>
                              <option
                                value="Copilot Chat"
                                className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                              >
                                Copilot Chat
                              </option>
                            </select>
                          </label>

                          <label className="space-y-1">
                            <span className="text-[11px] font-semibold opacity-75">
                              {t.builderFieldArtworkTheme}
                            </span>
                            <select
                              value={agentDraft.artworkTheme}
                              onChange={(e) =>
                                setAgentDraft((prev) => ({
                                  ...prev,
                                  artworkTheme: e.target.value as ArtworkTheme,
                                }))
                              }
                              className="neu-inset w-full rounded-xl px-2.5 py-2 text-xs text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                            >
                              {ARTWORK_THEMES.map((themeKey) => (
                                <option
                                  key={themeKey}
                                  value={themeKey}
                                  className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                                >
                                  {themeKey}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="space-y-1">
                            <span className="text-[11px] font-semibold opacity-75">
                              {t.builderFieldAccentColor}
                            </span>
                            <select
                              value={agentDraft.accentColor}
                              onChange={(e) =>
                                setAgentDraft((prev) => ({
                                  ...prev,
                                  accentColor: e.target.value as AccentColor,
                                }))
                              }
                              className="neu-inset w-full rounded-xl px-2.5 py-2 text-xs text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                            >
                              {ACCENT_COLORS.map((color) => (
                                <option
                                  key={color}
                                  value={color}
                                  className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                                >
                                  {color}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <label className="space-y-1">
                            <span className="text-[11px] font-semibold opacity-75">
                              {t.builderFieldKeywords}
                            </span>
                            <input
                              type="text"
                              value={agentDraft.keywords}
                              onChange={(e) =>
                                setAgentDraft((prev) => ({
                                  ...prev,
                                  keywords: e.target.value,
                                }))
                              }
                              className="neu-inset w-full rounded-xl px-3 py-2 text-xs text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                            />
                          </label>

                          <label className="space-y-1">
                            <span className="text-[11px] font-semibold opacity-75">
                              {t.builderFieldImageUrl}
                            </span>
                            <input
                              type="text"
                              value={agentDraft.imageUrl}
                              onChange={(e) =>
                                setAgentDraft((prev) => ({
                                  ...prev,
                                  imageUrl: e.target.value,
                                }))
                              }
                              className="neu-inset w-full rounded-xl px-3 py-2 text-xs font-mono text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                            />
                          </label>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <button
                            type="button"
                            onClick={() => setWizardStep(2)}
                            className="neu-btn px-3.5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.studioPrevStepBtn}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setWizardStep(4)}
                            data-testid="studio-wizard-next-3"
                            className="neu-btn-primary px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>{t.studioNextStepBtn}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#C2FE06]" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Step 4: Preview, Local Save, JSON Copy/Download & Pre-filled GitHub Issue */}
                    {wizardStep === 4 && (
                      <div className="space-y-3.5" data-testid="studio-wizard-panel-4">
                        <div className="neu-inset rounded-xl p-3.5 space-y-2 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono-tabular font-bold text-[#008C82] dark:text-[#C2FE06]">
                              {draftAgentItem.code} · {draftAgentItem.id}
                            </span>
                            <span className="font-semibold">
                              {t.launcherBadges[draftAgentItem.launcherType ?? 'm365']}
                            </span>
                          </div>
                          <p className="font-bold text-sm text-[#002733] dark:text-white">
                            {draftAgentItem.title[lang]}
                          </p>
                          <p className="text-[#002733]/75 dark:text-[#F0F6F6]/75">
                            {draftAgentItem.shortDescription[lang]}
                          </p>
                        </div>

                        {/* Zero-PAT GitHub Issue Submission Helper */}
                        <div className="neu-inset rounded-xl p-3.5 space-y-2.5">
                          <p className="text-[11px] font-medium text-[#002733]/80 dark:text-[#F0F6F6]/80 leading-relaxed">
                            {t.studioGithubIssueHint}
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={githubOwner}
                              onChange={(e) => setGithubOwner(e.target.value)}
                              placeholder={t.githubOwnerLabel}
                              aria-label={t.githubOwnerLabel}
                              data-testid="studio-issue-owner-input"
                              className="w-full rounded-xl px-2.5 py-1.5 text-xs bg-[#F6FAFA] dark:bg-[#0B1920] text-[#002733] dark:text-white border border-[#002733]/12 dark:border-white/12 focus:outline-none"
                            />
                            <input
                              type="text"
                              value={githubRepo}
                              onChange={(e) => setGithubRepo(e.target.value)}
                              placeholder={t.githubRepoLabel}
                              aria-label={t.githubRepoLabel}
                              data-testid="studio-issue-repo-input"
                              className="w-full rounded-xl px-2.5 py-1.5 text-xs bg-[#F6FAFA] dark:bg-[#0B1920] text-[#002733] dark:text-white border border-[#002733]/12 dark:border-white/12 focus:outline-none"
                            />
                          </div>
                          {githubIssueUrl ? (
                            <a
                              href={githubIssueUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              data-testid="studio-github-issue-link"
                              className="neu-btn w-full py-2 rounded-full text-xs font-semibold text-[#002733] dark:text-[#F0F6F6] inline-flex items-center justify-center gap-1.5"
                            >
                              <span>{t.studioOpenGithubIssueBtn}</span>
                              <ExternalLink className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
                            </a>
                          ) : (
                            <p className="text-[11px] text-[#002733]/60 dark:text-[#F0F6F6]/60">
                              {t.studioGithubIssueConfigHint}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <button
                            type="button"
                            onClick={() => setWizardStep(3)}
                            className="neu-btn px-3.5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.studioPrevStepBtn}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="space-y-1">
                        <span className="text-[11px] font-semibold opacity-75">
                          {t.builderFieldId}
                        </span>
                        <input
                          type="text"
                          value={promptDraft.id}
                          onChange={(e) =>
                            setPromptDraft((prev) => ({ ...prev, id: e.target.value }))
                          }
                          className="neu-inset w-full rounded-xl px-3 py-2 text-xs font-mono text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] font-semibold opacity-75">
                          {t.builderFieldCode}
                        </span>
                        <input
                          type="text"
                          value={promptDraft.code}
                          onChange={(e) =>
                            setPromptDraft((prev) => ({ ...prev, code: e.target.value }))
                          }
                          className="neu-inset w-full rounded-xl px-3 py-2 text-xs font-mono text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                        />
                      </label>
                    </div>

                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold opacity-75">
                        {t.builderFieldPromptTitle} ({formLang.toUpperCase()})
                      </span>
                      <input
                        type="text"
                        value={
                          formLang === 'es'
                            ? promptDraft.titleEs
                            : formLang === 'en'
                              ? promptDraft.titleEn
                              : promptDraft.titleDe
                        }
                        onChange={(e) => {
                          const v = e.target.value;
                          setPromptDraft((prev) =>
                            formLang === 'es'
                              ? { ...prev, titleEs: v }
                              : formLang === 'en'
                                ? { ...prev, titleEn: v }
                                : { ...prev, titleDe: v }
                          );
                        }}
                        className="neu-inset w-full rounded-xl px-3 py-2 text-xs text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold opacity-75">
                        {t.builderFieldPromptBody} ({formLang.toUpperCase()})
                      </span>
                      <textarea
                        rows={4}
                        value={
                          formLang === 'es'
                            ? promptDraft.bodyEs
                            : formLang === 'en'
                              ? promptDraft.bodyEn
                              : promptDraft.bodyDe
                        }
                        onChange={(e) => {
                          const v = e.target.value;
                          setPromptDraft((prev) =>
                            formLang === 'es'
                              ? { ...prev, bodyEs: v }
                              : formLang === 'en'
                                ? { ...prev, bodyEn: v }
                                : { ...prev, bodyDe: v }
                          );
                        }}
                        className="neu-inset w-full rounded-xl px-3 py-2 text-xs text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold opacity-75">
                        {t.builderFieldPromptTip} ({formLang.toUpperCase()})
                      </span>
                      <input
                        type="text"
                        value={
                          formLang === 'es'
                            ? promptDraft.tipEs
                            : formLang === 'en'
                              ? promptDraft.tipEn
                              : promptDraft.tipDe
                        }
                        onChange={(e) => {
                          const v = e.target.value;
                          setPromptDraft((prev) =>
                            formLang === 'es'
                              ? { ...prev, tipEs: v }
                              : formLang === 'en'
                                ? { ...prev, tipEn: v }
                                : { ...prev, tipDe: v }
                          );
                        }}
                        className="neu-inset w-full rounded-xl px-3 py-2 text-xs text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                      />
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <label className="space-y-1">
                        <span className="text-[11px] font-semibold opacity-75">
                          {t.builderFieldDomain}
                        </span>
                        <select
                          value={promptDraft.domainKey}
                          onChange={(e) =>
                            setPromptDraft((prev) => ({
                              ...prev,
                              domainKey: e.target.value as DomainKey,
                            }))
                          }
                          className="neu-inset w-full rounded-xl px-2.5 py-2 text-xs text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                        >
                          {DOMAIN_OPTIONS.map((key) => (
                            <option
                              key={key}
                              value={key}
                              className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                            >
                              {t.domains[key]}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="space-y-1">
                        <span className="text-[11px] font-semibold opacity-75">
                          {t.builderFieldLicense}
                        </span>
                        <select
                          value={promptDraft.recommendedTool}
                          onChange={(e) =>
                            setPromptDraft((prev) => ({
                              ...prev,
                              recommendedTool: e.target.value as LicenseTier,
                            }))
                          }
                          className="neu-inset w-full rounded-xl px-2.5 py-2 text-xs text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                        >
                          <option
                            value="Copilot Chat"
                            className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                          >
                            Copilot Chat
                          </option>
                          <option
                            value="Copilot 365 (Premium)"
                            className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                          >
                            Copilot 365 (Premium)
                          </option>
                        </select>
                      </label>

                      <label className="space-y-1">
                        <span className="text-[11px] font-semibold opacity-75">
                          {t.builderFieldPromptComplexity}
                        </span>
                        <select
                          value={promptDraft.complexity}
                          onChange={(e) =>
                            setPromptDraft((prev) => ({
                              ...prev,
                              complexity: e.target.value as PromptComplexity,
                            }))
                          }
                          className="neu-inset w-full rounded-xl px-2.5 py-2 text-xs text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                        >
                          <option
                            value="basic"
                            className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                          >
                            {t.promptComplexities.basic}
                          </option>
                          <option
                            value="intermediate"
                            className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                          >
                            {t.promptComplexities.intermediate}
                          </option>
                          <option
                            value="advanced"
                            className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                          >
                            {t.promptComplexities.advanced}
                          </option>
                        </select>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="space-y-1">
                        <span className="text-[11px] font-semibold opacity-75">
                          {t.builderFieldArtworkTheme}
                        </span>
                        <select
                          value={promptDraft.artworkTheme}
                          onChange={(e) =>
                            setPromptDraft((prev) => ({
                              ...prev,
                              artworkTheme: e.target.value as PromptArtworkTheme,
                            }))
                          }
                          className="neu-inset w-full rounded-xl px-2.5 py-2 text-xs text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                        >
                          {PROMPT_THEMES.map((themeKey) => (
                            <option
                              key={themeKey}
                              value={themeKey}
                              className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                            >
                              {themeKey}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="space-y-1">
                        <span className="text-[11px] font-semibold opacity-75">
                          {t.builderFieldAccentColor}
                        </span>
                        <select
                          value={promptDraft.accentColor}
                          onChange={(e) =>
                            setPromptDraft((prev) => ({
                              ...prev,
                              accentColor: e.target.value as AccentColor,
                            }))
                          }
                          className="neu-inset w-full rounded-xl px-2.5 py-2 text-xs text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                        >
                          {ACCENT_COLORS.map((color) => (
                            <option
                              key={color}
                              value={color}
                              className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                            >
                              {color}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </div>
                )}
              </div>

              {/* Column 3 (4 cols): Live Preview, JSON Export & Optional Direct GitHub Publish */}
              <div className="xl:col-span-4 space-y-4">
                <div className="space-y-2">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#008C82] dark:text-[#C2FE06]">
                    {t.builderLivePreview}
                  </h2>

                  {entryType === 'agent' ? (
                    <AgentCard
                      agent={draftAgentItem}
                      lang={formLang}
                      isPinned={false}
                      onTogglePin={() => {}}
                      onSelect={() => {}}
                      t={t}
                    />
                  ) : (
                    <article className="neu-card organic-card p-4 space-y-3">
                      <PromptBanner prompt={draftPromptItem} lang={formLang} t={t} />
                      <div className="neu-inset rounded-xl p-3 text-xs sm:text-sm font-medium leading-relaxed border border-[#008C82]/25 dark:border-[#C2FE06]/25">
                        {promptPreviewSegments.map((seg, idx) =>
                          seg.isVariable ? (
                            <mark
                              key={idx}
                              className="bg-[#008C82]/16 dark:bg-[#C2FE06]/20 text-[#006861] dark:text-[#C2FE06] font-mono font-semibold px-1 py-0.5 rounded"
                            >
                              {seg.text}
                            </mark>
                          ) : (
                            <span key={idx}>{seg.text}</span>
                          )
                        )}
                      </div>
                      <p className="text-xs text-[#002733]/70 dark:text-[#F0F6F6]/70">
                        {draftPromptItem.contextTip[formLang]}
                      </p>
                    </article>
                  )}
                </div>

                <div className="neu-panel organic-panel p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#008C82] dark:text-[#C2FE06]">
                      {entryType === 'agent'
                        ? t.builderSnippetTitle
                        : t.builderPromptSnippetTitle}
                    </h3>
                    <button
                      type="button"
                      onClick={() => void handleCopySnippet()}
                      className="neu-btn px-2.5 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <AnimatedCopyIcon
                        copied={copiedSnippet}
                        className="w-3 h-3"
                        copyClassName="text-[#008C82] dark:text-[#C2FE06]"
                      />
                      <span>{copiedSnippet ? t.copiedBtn : t.builderCopySnippetBtn}</span>
                    </button>
                  </div>

                  <pre className="neu-inset rounded-xl p-3 text-[11px] font-mono text-[#002733] dark:text-[#F0F6F6] max-h-36 overflow-auto leading-relaxed">
                    {snippetJson}
                  </pre>

                  <button
                    type="button"
                    onClick={handleAddDraftToPreview}
                    data-testid="studio-save-preview-btn"
                    className="neu-btn-primary w-full py-2.5 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-[#C2FE06]" aria-hidden="true" />
                    <span>
                      {(entryType === 'agent'
                        ? currentCatalog.agents.some((a) => a.id === draftAgentItem.id)
                        : currentCatalog.prompts.some((p) => p.id === draftPromptItem.id))
                        ? t.builderUpdatePreviewBtn
                        : t.builderAddToPreviewBtn}
                    </span>
                  </button>
                </div>

                {/* Collapsible Optional Direct-to-GitHub REST Commit Panel */}
                <div className="neu-panel organic-panel overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setGithubPanelOpen((prev) => !prev)}
                    aria-expanded={githubPanelOpen}
                    data-testid="studio-github-toggle"
                    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <GitBranch
                        className="w-4 h-4 text-[#008C82] dark:text-[#C2FE06] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-xs font-bold text-[#002733] dark:text-white truncate">
                        {t.githubPublishToggleTitle}
                      </span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#008C82] dark:text-[#C2FE06] shrink-0 transition-transform duration-200 ${
                        githubPanelOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {githubPanelOpen && (
                      <motion.form
                        key="studio-github-form"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={MICRO_FADE_TRANSITION}
                        onSubmit={handlePublishToGitHub}
                        data-testid="studio-github-form"
                        className="overflow-hidden px-4 pb-4 pt-2 border-t border-[#002733]/8 dark:border-white/8 space-y-3"
                      >
                      <p className="text-[11px] text-[#002733]/72 dark:text-[#F0F6F6]/72 leading-relaxed">
                        {t.githubPublishSubtitle}
                      </p>
                      <p className="text-[11px] font-medium text-[#008C82] dark:text-[#C2FE06] leading-relaxed">
                        {t.githubTokenSecurityNotice}
                      </p>

                      <div className="grid grid-cols-2 gap-2.5">
                        <label className="space-y-1">
                          <span className="text-[11px] font-semibold opacity-75">
                            {t.githubOwnerLabel}
                          </span>
                          <input
                            type="text"
                            value={githubOwner}
                            onChange={(e) => setGithubOwner(e.target.value)}
                            placeholder="vw-procurement"
                            className="neu-inset w-full rounded-xl px-2.5 py-1.5 text-xs text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="text-[11px] font-semibold opacity-75">
                            {t.githubRepoLabel}
                          </span>
                          <input
                            type="text"
                            value={githubRepo}
                            onChange={(e) => setGithubRepo(e.target.value)}
                            placeholder="agent-hub"
                            className="neu-inset w-full rounded-xl px-2.5 py-1.5 text-xs text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <label className="space-y-1">
                          <span className="text-[11px] font-semibold opacity-75">
                            {t.githubBranchLabel}
                          </span>
                          <input
                            type="text"
                            value={githubBranch}
                            onChange={(e) => setGithubBranch(e.target.value)}
                            placeholder="main"
                            className="neu-inset w-full rounded-xl px-2.5 py-1.5 text-xs font-mono text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="text-[11px] font-semibold opacity-75">
                            {t.githubCommitMsgLabel}
                          </span>
                          <input
                            type="text"
                            value={githubCommitMsg}
                            onChange={(e) => setGithubCommitMsg(e.target.value)}
                            placeholder="chore(catalog): update agents"
                            className="neu-inset w-full rounded-xl px-2.5 py-1.5 text-xs text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                          />
                        </label>
                      </div>

                      <label className="block space-y-1">
                        <span className="text-[11px] font-semibold opacity-75">
                          {t.githubTokenLabel}
                        </span>
                        <input
                          type="password"
                          value={githubToken}
                          onChange={(e) => setGithubToken(e.target.value)}
                          placeholder={t.githubTokenPlaceholder}
                          autoComplete="off"
                          className="neu-inset w-full rounded-xl px-3 py-1.5 text-xs font-mono text-[#002733] dark:text-[#F0F6F6] focus:outline-none"
                        />
                      </label>

                      {githubResult && (
                        <div
                          role="status"
                          className={`rounded-xl px-3 py-2.5 text-[11px] font-medium flex items-center justify-between gap-2 ${
                            githubResult.type === 'success'
                              ? 'bg-[#008C82]/14 border border-[#008C82]/35'
                              : 'bg-[#FF3CAC]/12 border border-[#FF3CAC]/40'
                          }`}
                        >
                          <span>{githubResult.message}</span>
                          {githubResult.commitUrl && (
                            <a
                              href={githubResult.commitUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-bold text-[#008C82] dark:text-[#C2FE06] shrink-0"
                            >
                              <span>{t.githubViewCommitBtn}</span>
                              <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={isPublishingGitHub}
                        className="neu-btn w-full py-2 rounded-full text-xs font-semibold text-[#002733] dark:text-[#F0F6F6] cursor-pointer disabled:opacity-50"
                      >
                        {isPublishingGitHub ? t.githubPublishingBtn : t.githubPublishBtn}
                      </button>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          ) : (
            <div className="neu-panel organic-panel p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <LayoutGroup id="studio-import-mode">
                  <div className="neu-inset p-1 rounded-full inline-flex gap-1">
                    <button
                      type="button"
                      onClick={() => setImportMode('paste')}
                      aria-pressed={importMode === 'paste'}
                      className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                        importMode === 'paste'
                          ? 'text-white'
                          : 'text-[#002733]/75 dark:text-[#F0F6F6]/75 hover:text-[#002733] dark:hover:text-white'
                      }`}
                    >
                      {importMode === 'paste' && (
                        <motion.span
                          layout="position"
                          layoutId="studio-import-mode-pill"
                          style={{ borderRadius: 9999 }}
                          transition={PILL_SPRING}
                          aria-hidden="true"
                          className="neu-btn-active absolute inset-0 rounded-full"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        <FileCode2 className="w-3.5 h-3.5" />
                        <span>{t.adminTabPaste}</span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setImportMode('upload')}
                      aria-pressed={importMode === 'upload'}
                      className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                        importMode === 'upload'
                          ? 'text-white'
                          : 'text-[#002733]/75 dark:text-[#F0F6F6]/75 hover:text-[#002733] dark:hover:text-white'
                      }`}
                    >
                      {importMode === 'upload' && (
                        <motion.span
                          layout="position"
                          layoutId="studio-import-mode-pill"
                          style={{ borderRadius: 9999 }}
                          transition={PILL_SPRING}
                          aria-hidden="true"
                          className="neu-btn-active absolute inset-0 rounded-full"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{t.adminTabUpload}</span>
                      </span>
                    </button>
                  </div>
                </LayoutGroup>

                <button
                  type="button"
                  onClick={() => {
                    setRawInput(JSON.stringify(currentCatalog, null, 2));
                    setImportMode('paste');
                  }}
                  className="neu-btn px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer"
                >
                  {t.adminLoadTemplateBtn}
                </button>
              </div>

              {importMode === 'paste' ? (
                <div className="space-y-3">
                  <textarea
                    value={rawInput}
                    onChange={(e) => setRawInput(e.target.value)}
                    rows={10}
                    placeholder={t.adminInputPlaceholder}
                    className="neu-inset w-full rounded-2xl p-4 text-xs font-mono text-[#002733] dark:text-[#F0F6F6] focus:outline-none resize-y"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleApplyImport()}
                      className="neu-btn-primary px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
                    >
                      {t.adminApplyPreviewBtn}
                    </button>
                  </div>
                </div>
              ) : (
                <label className="neu-inset rounded-2xl p-8 flex flex-col items-center justify-center text-center gap-3 cursor-pointer">
                  <Upload className="w-7 h-7 text-[#008C82] dark:text-[#C2FE06]" />
                  <span className="text-sm font-semibold">{t.adminUploadDropLabel}</span>
                  <input
                    type="file"
                    accept=".json,.csv,application/json,text/csv"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              )}
            </div>
          )}

          <AnimatePresence>
            {feedback && (
              <motion.div
                key={`studio-feedback-${feedback.type}-${feedback.message}`}
                role="status"
                data-testid="studio-feedback-banner"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={MICRO_FADE_TRANSITION}
                className={`rounded-xl px-4 py-3 text-xs font-medium flex items-center gap-2 ${
                  feedback.type === 'success'
                    ? 'bg-[#008C82]/14 border border-[#008C82]/35'
                    : 'bg-[#FF3CAC]/12 border border-[#FF3CAC]/40'
                }`}
              >
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-[#008C82] dark:text-[#C2FE06] shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-[#FF3CAC] shrink-0" />
                )}
                <span>{feedback.message}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}
