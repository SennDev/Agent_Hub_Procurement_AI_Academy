import { ChangeEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCode2,
  Lock,
  Plus,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import { Translations } from '../i18n/translations';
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
  inferLauncherType,
  parseCatalogImport,
  sanitizeCorporateAgentUrl,
  splitPromptVariables,
  validateAgentLaunchUrl,
} from '../utils/catalogLogic';
import { AgentCard } from './AgentCard';
import { PromptBanner } from './PromptBanner';

interface StealthCatalogBuilderModalProps {
  isOpen: boolean;
  currentCatalog: CatalogData;
  isPreviewActive: boolean;
  lang: Language;
  t: Translations;
  onClose: () => void;
  onApplyCatalog: (nextCatalog: CatalogData) => void;
  onResetCatalog: () => void;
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

interface AgentDraftState {
  id: string;
  code: string;
  titleEs: string;
  titleEn: string;
  titleDe: string;
  shortEs: string;
  shortEn: string;
  shortDe: string;
  fullEs?: string;
  fullEn?: string;
  fullDe?: string;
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
  useCases?: LocalizedList;
  artworkTheme?: ArtworkTheme;
  accentColor?: AccentColor;
  isFeatured?: boolean;
}

interface PromptDraftState {
  id: string;
  code?: string;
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
  artworkTheme?: PromptArtworkTheme;
  accentColor?: AccentColor;
}

const INITIAL_AGENT_DRAFT: AgentDraftState = {
  id: 'nuevo-agente-compras',
  code: 'AG-13',
  titleEs: 'Asistente de Contratos Marco',
  titleEn: 'Master Contract Assistant',
  titleDe: 'Rahmenvertrags-Assistent',
  shortEs: 'Analiza cláusulas clave, vigencias y riesgos comerciales en contratos de suministro.',
  shortEn: 'Analyzes key clauses, expiration terms, and commercial risks in supply contracts.',
  shortDe: 'Analysiert zentrale Klauseln, Laufzeiten und kommerzielle Risiken in Lieferverträgen.',
  domainKey: 'evaluation-sourcing',
  categoryKey: 'understand',
  license: 'Copilot 365 (Premium)',
  launcherType: 'm365',
  contact: 'Equipo M-BZ',
  url: 'https://m365.cloud.microsoft:443/chat/',
  imageUrl: '/agents/nuevo-agente-compras.png',
  keywords: 'contratos, clausulas, legal, riesgo, proveedores, contracts',
  promptEs: 'Resume las cláusulas de penalización y renovación automática de este contrato.',
  promptEn: 'Summarize the penalty and auto-renewal clauses in this supplier contract.',
  promptDe: 'Fassen Sie die Vertragsstrafen- und Verlängerungsklauseln dieses Lieferantenvertrags zusammen.',
};

const INITIAL_PROMPT_DRAFT: PromptDraftState = {
  id: 'prompt-nuevo-compras',
  titleEs: 'Análisis de Variación de Costo (Cost Breakdown)',
  titleEn: 'Cost Breakdown Variance Analysis',
  titleDe: 'Kostenaufschlüsselungs-Abweichungsanalyse',
  domainKey: 'evaluation-sourcing',
  recommendedTool: 'Copilot 365 (Premium)',
  complexity: 'advanced',
  author: 'Equipo M-BZ',
  bodyEs: 'Analiza el desglose de costos del proveedor [Proveedor] para el componente [Número de Parte] e identifica oportunidades de ahorro en [Materia Prima / Proceso].',
  bodyEn: 'Analyze the cost breakdown from supplier [Supplier] for component [Part Number] and identify savings levers across [Raw Material / Process].',
  bodyDe: 'Analysieren Sie die Kostenaufschlüsselung von [Lieferant] für Komponente [Teilenummer] und identifizieren Sie Einsparpotenziale bei [Rohmaterial / Prozess].',
  tipEs: 'Adjunta la hoja de cotización (CBD) en Microsoft 365 Copilot.',
  tipEn: 'Attach the supplier Cost Breakdown sheet in Microsoft 365 Copilot.',
  tipDe: 'Fügen Sie das Cost-Breakdown-Sheet direkt in M365 Copilot bei.',
};

export function StealthCatalogBuilderModal({
  isOpen,
  currentCatalog,
  isPreviewActive,
  lang,
  t,
  onClose,
  onApplyCatalog,
  onResetCatalog,
}: StealthCatalogBuilderModalProps) {
  const [builderMode, setBuilderMode] = useState<'form' | 'import'>('form');
  const [entryType, setEntryType] = useState<'agent' | 'prompt'>('agent');
  const [formLang, setFormLang] = useState<Language>(lang);
  const [selectedExistingAgentId, setSelectedExistingAgentId] = useState<string>('__new__');
  const [selectedExistingPromptId, setSelectedExistingPromptId] = useState<string>('__new__');
  const [agentDraft, setAgentDraft] = useState<AgentDraftState>(INITIAL_AGENT_DRAFT);
  const [promptDraft, setPromptDraft] = useState<PromptDraftState>(INITIAL_PROMPT_DRAFT);
  const [importMode, setImportMode] = useState<'paste' | 'upload'>('paste');
  const [rawInput, setRawInput] = useState('');
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleSelectExistingAgent = (targetId: string) => {
    setSelectedExistingAgentId(targetId);
    setFeedback(null);
    if (targetId === '__new__') {
      setAgentDraft(INITIAL_AGENT_DRAFT);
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
      useCases: existing.useCases,
      artworkTheme: existing.artworkTheme,
      accentColor: existing.accentColor,
      isFeatured: existing.isFeatured,
    });
  };

  const handleSelectExistingPrompt = (targetId: string) => {
    setSelectedExistingPromptId(targetId);
    setFeedback(null);
    if (targetId === '__new__') {
      setPromptDraft(INITIAL_PROMPT_DRAFT);
      return;
    }
    const existing = currentCatalog.prompts.find((p) => p.id === targetId);
    if (!existing) return;
    setPromptDraft({
      id: existing.id,
      code: existing.code,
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
      artworkTheme: existing.artworkTheme,
      accentColor: existing.accentColor,
    });
  };

  const draftAgentItem: AgentItem = useMemo(() => {
    const cleanId =
      agentDraft.id
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-') || 'custom-agent';

    const safeUrl = sanitizeCorporateAgentUrl(agentDraft.url);
    const shortEs = agentDraft.shortEs.trim();
    const shortEn = agentDraft.shortEn.trim() || shortEs;
    const shortDe = agentDraft.shortDe.trim() || shortEn || shortEs;

    return {
      id: cleanId,
      code: agentDraft.code.trim() || `AG-${currentCatalog.agents.length + 1}`,
      title: {
        es: agentDraft.titleEs.trim() || 'Agente Compras',
        en: agentDraft.titleEn.trim() || agentDraft.titleEs.trim() || 'Procurement Agent',
        de: agentDraft.titleDe.trim() || agentDraft.titleEn.trim() || agentDraft.titleEs.trim() || 'Einkaufs-Agent',
      },
      shortDescription: {
        es: shortEs,
        en: shortEn,
        de: shortDe,
      },
      fullDescription: {
        es: agentDraft.fullEs?.trim() || shortEs,
        en: agentDraft.fullEn?.trim() || shortEn,
        de: agentDraft.fullDe?.trim() || shortDe,
      },
      domainKey: agentDraft.domainKey,
      domain: {
        es: t.domains[agentDraft.domainKey],
        en: t.domains[agentDraft.domainKey],
        de: t.domains[agentDraft.domainKey],
      },
      categoryKey: agentDraft.categoryKey,
      category: {
        es: t.categories[agentDraft.categoryKey],
        en: t.categories[agentDraft.categoryKey],
        de: t.categories[agentDraft.categoryKey],
      },
      samplePrompts: {
        es: [agentDraft.promptEs.trim(), ...(agentDraft.extraPrompts?.es ?? [])].filter(Boolean),
        en: [
          agentDraft.promptEn.trim() || agentDraft.promptEs.trim(),
          ...(agentDraft.extraPrompts?.en ?? []),
        ].filter(Boolean),
        de: [
          agentDraft.promptDe.trim() || agentDraft.promptEn.trim() || agentDraft.promptEs.trim(),
          ...(agentDraft.extraPrompts?.de ?? []),
        ].filter(Boolean),
      },
      useCases: agentDraft.useCases ?? {
        es: [shortEs].filter(Boolean),
        en: [shortEn].filter(Boolean),
        de: [shortDe].filter(Boolean),
      },
      keywords: agentDraft.keywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      license: agentDraft.license,
      contact: agentDraft.contact.trim() || 'Equipo M-BZ',
      url: safeUrl,
      launcherType: inferLauncherType(safeUrl, agentDraft.launcherType),
      imageUrl: agentDraft.imageUrl.trim() || `/agents/${cleanId}.png`,
      artworkTheme: agentDraft.artworkTheme ?? 'deck-audit',
      accentColor: agentDraft.accentColor ?? 'teal',
      ...(agentDraft.isFeatured ? { isFeatured: true } : {}),
    };
  }, [agentDraft, currentCatalog.agents.length, t.categories, t.domains]);

  const draftPromptItem: PromptItem = useMemo(() => {
    const cleanId =
      promptDraft.id
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-') || 'custom-prompt';

    return {
      id: cleanId,
      code:
        promptDraft.code?.trim() ||
        `PR-${String(currentCatalog.prompts.length + 1).padStart(3, '0')}`,
      title: {
        es: promptDraft.titleEs.trim() || 'Nuevo Prompt',
        en: promptDraft.titleEn.trim() || promptDraft.titleEs.trim() || 'New Prompt',
        de: promptDraft.titleDe.trim() || promptDraft.titleEn.trim() || promptDraft.titleEs.trim() || 'Neuer Prompt',
      },
      category: promptDraft.category ?? {
        es: t.domains[promptDraft.domainKey],
        en: t.domains[promptDraft.domainKey],
        de: t.domains[promptDraft.domainKey],
      },
      ...(promptDraft.categoryRaw ? { categoryRaw: promptDraft.categoryRaw } : {}),
      domainKey: promptDraft.domainKey,
      recommendedTool: promptDraft.recommendedTool,
      complexity: promptDraft.complexity,
      promptText: {
        es: promptDraft.bodyEs.trim(),
        en: promptDraft.bodyEn.trim() || promptDraft.bodyEs.trim(),
        de: promptDraft.bodyDe.trim() || promptDraft.bodyEn.trim() || promptDraft.bodyEs.trim(),
      },
      contextTip: {
        es: promptDraft.tipEs.trim(),
        en: promptDraft.tipEn.trim() || promptDraft.tipEs.trim(),
        de: promptDraft.tipDe.trim() || promptDraft.tipEn.trim() || promptDraft.tipEs.trim(),
      },
      ...(promptDraft.visualHint ? { visualHint: promptDraft.visualHint } : {}),
      artworkTheme: promptDraft.artworkTheme ?? 'strategy-compass',
      accentColor: promptDraft.accentColor ?? 'teal',
      author: promptDraft.author.trim() || 'Equipo M-BZ',
    };
  }, [promptDraft, currentCatalog.prompts.length, t.domains]);

  if (!isOpen) return null;

  const snippetJson =
    entryType === 'agent'
      ? JSON.stringify(draftAgentItem, null, 2)
      : JSON.stringify(draftPromptItem, null, 2);

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(snippetJson);
      setCopiedSnippet(true);
      setTimeout(() => setCopiedSnippet(false), 2000);
    } catch {
      setCopiedSnippet(false);
    }
  };

  const handleAddDraftToPreview = () => {
    if (entryType === 'agent') {
      const urlPolicy = validateAgentLaunchUrl(agentDraft.url);
      if (!urlPolicy.valid) {
        setFeedback({
          type: 'error',
          message: t.builderErrorInvalidUrl,
        });
        return;
      }
      if (!urlPolicy.approved) {
        setFeedback({
          type: 'error',
          message: `${t.builderErrorUnapprovedHost} (${urlPolicy.host})`,
        });
        return;
      }

      const exists = currentCatalog.agents.some((a) => a.id === draftAgentItem.id);
      const nextAgents = exists
        ? currentCatalog.agents.map((a) => (a.id === draftAgentItem.id ? draftAgentItem : a))
        : [...currentCatalog.agents, draftAgentItem];

      onApplyCatalog({
        ...currentCatalog,
        updatedAt: new Date().toISOString().slice(0, 10),
        agents: nextAgents,
      });
      setFeedback({
        type: 'success',
        message: `${t.builderSuccessApply} (${draftAgentItem.code})`,
      });
    } else {
      const exists = currentCatalog.prompts.some((p) => p.id === draftPromptItem.id);
      const nextPrompts = exists
        ? currentCatalog.prompts.map((p) => (p.id === draftPromptItem.id ? draftPromptItem : p))
        : [...currentCatalog.prompts, draftPromptItem];

      onApplyCatalog({
        ...currentCatalog,
        updatedAt: new Date().toISOString().slice(0, 10),
        prompts: nextPrompts,
      });
      setFeedback({
        type: 'success',
        message: `${t.builderSuccessApply} (${draftPromptItem.id})`,
      });
    }
  };

  const handleApplyImport = (inputOverride?: string) => {
    const source = typeof inputOverride === 'string' ? inputOverride : rawInput;
    const result = parseCatalogImport(source, currentCatalog);
    if (!result.ok) {
      setFeedback({ type: 'error', message: `${t.builderErrorParse} (${result.error})` });
      return;
    }
    onApplyCatalog(result.catalog);
    setFeedback({
      type: 'success',
      message: `${t.builderSuccessApply} (${result.count} items · ${result.importedType})`,
    });
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setRawInput(text);
    setImportMode('paste');
    handleApplyImport(text);
    e.target.value = '';
  };

  const handleDownloadCatalog = () => {
    const blob = new Blob([JSON.stringify(currentCatalog, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'catalog.json';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    onResetCatalog();
    setRawInput('');
    setFeedback({ type: 'success', message: t.builderSuccessReset });
  };

  const promptPreviewSegments = splitPromptVariables(draftPromptItem.promptText[formLang]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#002733]/60 dark:bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="stealth-builder-title"
        onClick={(e) => e.stopPropagation()}
        className="view-settle w-full max-w-5xl max-h-[92vh] overflow-y-auto organic-hero bg-[#F0F6F6] dark:bg-[#0B1920] text-[#002733] dark:text-[#F0F6F6] p-5 sm:p-7 shadow-2xl border border-white/75 dark:border-white/10 space-y-5"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#008C82] dark:text-[#C2FE06]">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.builderZeroUploadBadge}</span>
            </div>
            <h2
              id="stealth-builder-title"
              className="text-xl font-bold text-[#002733] dark:text-white"
            >
              {t.builderTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#002733]/75 dark:text-[#F0F6F6]/75">
              {t.builderSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.modalCloseLabel}
            className="neu-btn w-10 h-10 rounded-full flex items-center justify-center text-[#002733] dark:text-[#F0F6F6] shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode & Export Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="neu-inset p-1 rounded-full inline-flex gap-1">
              <button
                type="button"
                onClick={() => setBuilderMode('form')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                  builderMode === 'form'
                    ? 'neu-btn-active'
                    : 'text-[#002733]/75 dark:text-[#F0F6F6]/75'
                }`}
              >
                {t.builderModeForm}
              </button>
              <button
                type="button"
                onClick={() => setBuilderMode('import')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                  builderMode === 'import'
                    ? 'neu-btn-active'
                    : 'text-[#002733]/75 dark:text-[#F0F6F6]/75'
                }`}
              >
                {t.builderModeImport}
              </button>
            </div>

            {builderMode === 'form' && (
              <div className="neu-inset p-1 rounded-full inline-flex gap-1">
                <button
                  type="button"
                  onClick={() => setEntryType('agent')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                    entryType === 'agent'
                      ? 'neu-btn-active'
                      : 'text-[#002733]/75 dark:text-[#F0F6F6]/75'
                  }`}
                >
                  {t.builderEntryAgent}
                </button>
                <button
                  type="button"
                  onClick={() => setEntryType('prompt')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                    entryType === 'prompt'
                      ? 'neu-btn-active'
                      : 'text-[#002733]/75 dark:text-[#F0F6F6]/75'
                  }`}
                >
                  {t.builderEntryPrompt}
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isPreviewActive && (
              <button
                type="button"
                onClick={handleReset}
                className="neu-btn px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#FF3CAC]" aria-hidden="true" />
                {t.builderResetOfficialBtn}
              </button>
            )}
            <button
              type="button"
              onClick={handleDownloadCatalog}
              className="neu-btn px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
              {t.builderDownloadCatalogBtn}
            </button>
          </div>
        </div>

        {builderMode === 'form' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Trilingual Form */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="neu-inset p-1 rounded-full inline-flex gap-1">
                  {(['es', 'en', 'de'] as Language[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setFormLang(code)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold uppercase cursor-pointer ${
                        formLang === code
                          ? 'neu-btn-active'
                          : 'text-[#002733]/70 dark:text-[#F0F6F6]/70'
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>

                {/* Edit Existing Entry Selector */}
                <label className="flex items-center gap-2 text-xs min-w-0 max-w-full sm:max-w-[300px]">
                  <span className="font-semibold opacity-75 whitespace-nowrap sr-only">
                    {t.builderEditExistingLabel}
                  </span>
                  <select
                    aria-label={t.builderEditExistingLabel}
                    value={
                      entryType === 'agent'
                        ? selectedExistingAgentId
                        : selectedExistingPromptId
                    }
                    onChange={(e) =>
                      entryType === 'agent'
                        ? handleSelectExistingAgent(e.target.value)
                        : handleSelectExistingPrompt(e.target.value)
                    }
                    className="neu-inset rounded-full px-3.5 py-1.5 text-xs font-medium text-[#002733] dark:text-[#F0F6F6] max-w-[260px] truncate cursor-pointer focus:outline-none"
                  >
                    <option
                      value="__new__"
                      className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                    >
                      {entryType === 'agent'
                        ? t.builderCreateNewAgentOption
                        : t.builderCreateNewPromptOption}
                    </option>
                    {entryType === 'agent'
                      ? currentCatalog.agents.map((ag) => (
                          <option
                            key={ag.id}
                            value={ag.id}
                            className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                          >
                            {ag.code} · {ag.title[formLang]}
                          </option>
                        ))
                      : currentCatalog.prompts.map((pr) => (
                          <option
                            key={pr.id}
                            value={pr.id}
                            className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                          >
                            {pr.code ?? pr.id} · {pr.title[formLang]}
                          </option>
                        ))}
                  </select>
                </label>
              </div>

              {entryType === 'agent' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <label className="space-y-1">
                    <span className="font-semibold opacity-75">{t.builderFieldId}</span>
                    <input
                      type="text"
                      value={agentDraft.id}
                      onChange={(e) => setAgentDraft({ ...agentDraft, id: e.target.value })}
                      className="neu-inset w-full rounded-xl px-3 py-2 text-xs focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-semibold opacity-75">{t.builderFieldCode}</span>
                    <input
                      type="text"
                      value={agentDraft.code}
                      onChange={(e) => setAgentDraft({ ...agentDraft, code: e.target.value })}
                      className="neu-inset w-full rounded-xl px-3 py-2 text-xs focus:outline-none"
                    />
                  </label>

                  <label className="sm:col-span-2 space-y-1">
                    <span className="font-semibold opacity-75">
                      {t.builderFieldTitle} ({formLang.toUpperCase()})
                    </span>
                    <input
                      type="text"
                      value={
                        formLang === 'es'
                          ? agentDraft.titleEs
                          : formLang === 'en'
                            ? agentDraft.titleEn
                            : agentDraft.titleDe
                      }
                      onChange={(e) =>
                        setAgentDraft({
                          ...agentDraft,
                          ...(formLang === 'es'
                            ? { titleEs: e.target.value }
                            : formLang === 'en'
                              ? { titleEn: e.target.value }
                              : { titleDe: e.target.value }),
                        })
                      }
                      className="neu-inset w-full rounded-xl px-3 py-2 text-xs focus:outline-none"
                    />
                  </label>

                  <label className="sm:col-span-2 space-y-1">
                    <span className="font-semibold opacity-75">
                      {t.builderFieldShortDesc} ({formLang.toUpperCase()})
                    </span>
                    <textarea
                      rows={2}
                      value={
                        formLang === 'es'
                          ? agentDraft.shortEs
                          : formLang === 'en'
                            ? agentDraft.shortEn
                            : agentDraft.shortDe
                      }
                      onChange={(e) =>
                        setAgentDraft({
                          ...agentDraft,
                          ...(formLang === 'es'
                            ? { shortEs: e.target.value }
                            : formLang === 'en'
                              ? { shortEn: e.target.value }
                              : { shortDe: e.target.value }),
                        })
                      }
                      className="neu-inset w-full rounded-xl px-3 py-2 text-xs focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-semibold opacity-75">{t.builderFieldDomain}</span>
                    <select
                      value={agentDraft.domainKey}
                      onChange={(e) =>
                        setAgentDraft({ ...agentDraft, domainKey: e.target.value as DomainKey })
                      }
                      className="neu-inset w-full rounded-xl px-3 py-2 text-xs focus:outline-none"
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
                    <span className="font-semibold opacity-75">{t.builderFieldCategory}</span>
                    <select
                      value={agentDraft.categoryKey}
                      onChange={(e) =>
                        setAgentDraft({ ...agentDraft, categoryKey: e.target.value as CategoryKey })
                      }
                      className="neu-inset w-full rounded-xl px-3 py-2 text-xs focus:outline-none"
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

                  <label className="space-y-1">
                    <span className="font-semibold opacity-75">{t.builderFieldLicense}</span>
                    <select
                      value={agentDraft.license}
                      onChange={(e) =>
                        setAgentDraft({ ...agentDraft, license: e.target.value as LicenseTier })
                      }
                      className="neu-inset w-full rounded-xl px-3 py-2 text-xs focus:outline-none"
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
                    <span className="font-semibold opacity-75">{t.builderFieldLauncher}</span>
                    <select
                      value={agentDraft.launcherType}
                      onChange={(e) =>
                        setAgentDraft({ ...agentDraft, launcherType: e.target.value as LauncherType })
                      }
                      className="neu-inset w-full rounded-xl px-3 py-2 text-xs focus:outline-none"
                    >
                      <option
                        value="m365"
                        className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                      >
                        M365 Copilot
                      </option>
                      <option
                        value="teams"
                        className="bg-[#F6FAFA] dark:bg-[#10212A] text-[#002733] dark:text-[#F0F6F6]"
                      >
                        Microsoft Teams
                      </option>
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="font-semibold opacity-75">{t.builderFieldContact}</span>
                    <input
                      type="text"
                      value={agentDraft.contact}
                      onChange={(e) => setAgentDraft({ ...agentDraft, contact: e.target.value })}
                      className="neu-inset w-full rounded-xl px-3 py-2 text-xs focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-semibold opacity-75">{t.builderFieldUrl}</span>
                    <input
                      type="url"
                      value={agentDraft.url}
                      aria-invalid={
                        agentDraft.url.trim().length > 0 &&
                        !validateAgentLaunchUrl(agentDraft.url).approved
                      }
                      onChange={(e) => {
                        const nextUrl = e.target.value;
                        setAgentDraft({
                          ...agentDraft,
                          url: nextUrl,
                          launcherType: inferLauncherType(nextUrl, agentDraft.launcherType),
                        });
                        if (feedback?.type === 'error') setFeedback(null);
                      }}
                      className={`neu-inset w-full rounded-xl px-3 py-2 text-xs focus:outline-none ${
                        agentDraft.url.trim().length > 0 &&
                        !validateAgentLaunchUrl(agentDraft.url).approved
                          ? 'ring-1 ring-[#FF3CAC]'
                          : ''
                      }`}
                    />
                    <span className="block text-[10px] text-[#002733]/60 dark:text-[#F0F6F6]/60">
                      {t.builderApprovedHostsHint}
                    </span>
                  </label>

                  <label className="sm:col-span-2 space-y-1">
                    <span className="font-semibold opacity-75">{t.builderFieldKeywords}</span>
                    <input
                      type="text"
                      value={agentDraft.keywords}
                      onChange={(e) => setAgentDraft({ ...agentDraft, keywords: e.target.value })}
                      className="neu-inset w-full rounded-xl px-3 py-2 text-xs focus:outline-none"
                    />
                  </label>

                  <label className="sm:col-span-2 space-y-1">
                    <span className="font-semibold opacity-75">
                      {t.builderFieldSamplePrompt} ({formLang.toUpperCase()})
                    </span>
                    <input
                      type="text"
                      value={
                        formLang === 'es'
                          ? agentDraft.promptEs
                          : formLang === 'en'
                            ? agentDraft.promptEn
                            : agentDraft.promptDe
                      }
                      onChange={(e) =>
                        setAgentDraft({
                          ...agentDraft,
                          ...(formLang === 'es'
                            ? { promptEs: e.target.value }
                            : formLang === 'en'
                              ? { promptEn: e.target.value }
                              : { promptDe: e.target.value }),
                        })
                      }
                      className="neu-inset w-full rounded-xl px-3 py-2 text-xs focus:outline-none"
                    />
                  </label>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <label className="space-y-1">
                    <span className="font-semibold opacity-75">{t.builderFieldId}</span>
                    <input
                      type="text"
                      value={promptDraft.id}
                      onChange={(e) => setPromptDraft({ ...promptDraft, id: e.target.value })}
                      className="neu-inset w-full rounded-xl px-3 py-2 text-xs focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-semibold opacity-75">{t.builderFieldContact}</span>
                    <input
                      type="text"
                      value={promptDraft.author}
                      onChange={(e) => setPromptDraft({ ...promptDraft, author: e.target.value })}
                      className="neu-inset w-full rounded-xl px-3 py-2 text-xs focus:outline-none"
                    />
                  </label>

                  <label className="sm:col-span-2 space-y-1">
                    <span className="font-semibold opacity-75">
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
                      onChange={(e) =>
                        setPromptDraft({
                          ...promptDraft,
                          ...(formLang === 'es'
                            ? { titleEs: e.target.value }
                            : formLang === 'en'
                              ? { titleEn: e.target.value }
                              : { titleDe: e.target.value }),
                        })
                      }
                      className="neu-inset w-full rounded-xl px-3 py-2 text-xs focus:outline-none"
                    />
                  </label>

                  <label className="sm:col-span-2 space-y-1">
                    <span className="font-semibold opacity-75">
                      {t.builderFieldPromptBody} ({formLang.toUpperCase()})
                    </span>
                    <textarea
                      rows={3}
                      value={
                        formLang === 'es'
                          ? promptDraft.bodyEs
                          : formLang === 'en'
                            ? promptDraft.bodyEn
                            : promptDraft.bodyDe
                      }
                      onChange={(e) =>
                        setPromptDraft({
                          ...promptDraft,
                          ...(formLang === 'es'
                            ? { bodyEs: e.target.value }
                            : formLang === 'en'
                              ? { bodyEn: e.target.value }
                              : { bodyDe: e.target.value }),
                        })
                      }
                      className="neu-inset w-full rounded-xl px-3 py-2 text-xs font-mono focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-semibold opacity-75">{t.builderFieldDomain}</span>
                    <select
                      value={promptDraft.domainKey}
                      onChange={(e) =>
                        setPromptDraft({ ...promptDraft, domainKey: e.target.value as DomainKey })
                      }
                      className="neu-inset w-full rounded-xl px-3 py-2 text-xs focus:outline-none"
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
                    <span className="font-semibold opacity-75">{t.builderFieldPromptComplexity}</span>
                    <select
                      value={promptDraft.complexity}
                      onChange={(e) =>
                        setPromptDraft({
                          ...promptDraft,
                          complexity: e.target.value as PromptComplexity,
                        })
                      }
                      className="neu-inset w-full rounded-xl px-3 py-2 text-xs focus:outline-none"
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

                  <label className="space-y-1">
                    <span className="font-semibold opacity-75">{t.builderFieldLicense}</span>
                    <select
                      value={promptDraft.recommendedTool}
                      onChange={(e) =>
                        setPromptDraft({
                          ...promptDraft,
                          recommendedTool: e.target.value as LicenseTier,
                        })
                      }
                      className="neu-inset w-full rounded-xl px-3 py-2 text-xs focus:outline-none"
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
                    <span className="font-semibold opacity-75">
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
                      onChange={(e) =>
                        setPromptDraft({
                          ...promptDraft,
                          ...(formLang === 'es'
                            ? { tipEs: e.target.value }
                            : formLang === 'en'
                              ? { tipEn: e.target.value }
                              : { tipDe: e.target.value }),
                        })
                      }
                      className="neu-inset w-full rounded-xl px-3 py-2 text-xs focus:outline-none"
                    />
                  </label>
                </div>
              )}
            </div>

            {/* Right: Live Preview + Ready JSON Snippet */}
            <div className="lg:col-span-5 space-y-4">
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#008C82] dark:text-[#C2FE06]">
                  {t.builderLivePreview}
                </h3>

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

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#008C82] dark:text-[#C2FE06]">
                    {entryType === 'agent'
                      ? t.builderSnippetTitle
                      : t.builderPromptSnippetTitle}
                  </h3>
                  <button
                    type="button"
                    onClick={handleCopySnippet}
                    className="neu-btn px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    {copiedSnippet ? (
                      <>
                        <Check className="w-3 h-3 text-[#008C82] dark:text-[#C2FE06]" />
                        <span>{t.copiedBtn}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-[#008C82] dark:text-[#C2FE06]" />
                        <span>{t.builderCopySnippetBtn}</span>
                      </>
                    )}
                  </button>
                </div>

                <pre className="neu-inset rounded-xl p-3 text-[11px] font-mono max-h-40 overflow-auto leading-relaxed">
                  {snippetJson}
                </pre>

                <button
                  type="button"
                  onClick={handleAddDraftToPreview}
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
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="neu-inset p-1 rounded-full inline-flex gap-1">
                <button
                  type="button"
                  onClick={() => setImportMode('paste')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                    importMode === 'paste'
                      ? 'neu-btn-active'
                      : 'text-[#002733]/75 dark:text-[#F0F6F6]/75'
                  }`}
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  {t.adminTabPaste}
                </button>
                <button
                  type="button"
                  onClick={() => setImportMode('upload')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                    importMode === 'upload'
                      ? 'neu-btn-active'
                      : 'text-[#002733]/75 dark:text-[#F0F6F6]/75'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  {t.adminTabUpload}
                </button>
              </div>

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
                  rows={8}
                  placeholder={t.adminInputPlaceholder}
                  className="neu-inset w-full rounded-2xl p-4 text-xs font-mono focus:outline-none resize-y"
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

        {feedback && (
          <div
            role="status"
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
          </div>
        )}
      </div>
    </div>
  );
}
