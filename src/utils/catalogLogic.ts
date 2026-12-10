import {
  AccentColor,
  AgentFilters,
  AgentItem,
  ArtworkTheme,
  CatalogData,
  CatalogMetrics,
  CategoryKey,
  DomainKey,
  DynamicFacets,
  Language,
  LauncherType,
  LicenseTier,
  LocalizedText,
  PromptArtworkTheme,
  PromptComplexity,
  PromptFacets,
  PromptItem,
  PurchasingTrackKey,
  WorkspaceTab,
} from '../types/catalog';
import {
  DEFAULT_M365_CHAT_URL,
  extractTitleId,
  hasSharedTeamsAppContext,
  hasUntrimmedWhitespace,
  inferLauncherType,
  isApprovedCorporateHost,
  isApprovedCorporateUrl,
  isValidHttpsUrl,
  sanitizeCorporateAgentUrl,
  sanitizeHttpsUrl,
  validateAgentLaunchUrl,
} from './urlPolicy';

export {
  DEFAULT_M365_CHAT_URL,
  extractTitleId,
  hasSharedTeamsAppContext,
  hasUntrimmedWhitespace,
  inferLauncherType,
  isApprovedCorporateHost,
  isApprovedCorporateUrl,
  isValidHttpsUrl,
  sanitizeCorporateAgentUrl,
  sanitizeHttpsUrl,
  validateAgentLaunchUrl,
};

export const DEFAULT_FILTERS: AgentFilters = {
  query: '',
  domain: 'all',
  license: 'all',
  category: 'all',
  launcher: 'all',
  track: 'all',
  onlyPinned: false,
};

export function sanitizeStoredStringArray(
  raw: unknown,
  maxItems = 250
): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed || trimmed.length > 120 || seen.has(trimmed)) continue;
    seen.add(trimmed);
    result.push(trimmed);
    if (result.length >= maxItems) break;
  }
  return result;
}

export function sanitizeSessionVariablesMap(
  raw: unknown,
  maxEntries = 100
): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, string> = {};
  let count = 0;
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof key !== 'string' || typeof value !== 'string') continue;
    const cleanKey = key.trim();
    if (!cleanKey || cleanKey.length > 120) continue;
    result[cleanKey] = value.slice(0, 500);
    count += 1;
    if (count >= maxEntries) break;
  }
  return result;
}

export function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function isSafeImageUrl(rawUrl: unknown): boolean {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (
    (trimmed.startsWith('/agents/') || trimmed.startsWith('/assets/')) &&
    !trimmed.includes('..') &&
    !trimmed.startsWith('//')
  ) {
    return true;
  }
  return isValidHttpsUrl(trimmed);
}

export function resolvePublicAssetUrl(
  assetPath: string,
  baseUrl: string = import.meta.env?.BASE_URL ?? './'
): string {
  const trimmed = assetPath.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const cleanPath = trimmed.replace(/^\/+/, '');
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return `${normalizedBase}${cleanPath}`;
}

export function normalizePromptComplexity(value?: unknown): PromptComplexity {
  if (value === 'basic' || value === 'intermediate' || value === 'advanced') {
    return value;
  }
  if (typeof value === 'string') {
    const norm = normalizeSearch(value);
    if (norm === 'quick' || norm === 'basico' || norm === 'basic' || norm === 'basis') {
      return 'basic';
    }
    if (norm === 'intermedio' || norm === 'intermediate' || norm === 'fortgeschritten') {
      return 'intermediate';
    }
    if (norm === 'strategic' || norm === 'avanzado' || norm === 'advanced' || norm === 'experte') {
      return 'advanced';
    }
  }
  return 'basic';
}

export const PURCHASING_TRACKS: PurchasingTrackKey[] = [
  'all',
  'series-sourcing',
  'spare-parts-aftersales',
  'cost-fx',
  'governance-productivity',
];

const AGENT_TRACK_MAP: Record<string, Exclude<PurchasingTrackKey, 'all'>[]> = {
  'constructor-tablas-excel': ['spare-parts-aftersales', 'cost-fx', 'governance-productivity'],
  'monitor-correos-urgentes': ['governance-productivity'],
  'asistente-ejecutivo-correos': ['governance-productivity'],
  transcripciones: ['governance-productivity'],
  grammar: ['governance-productivity'],
  'limpieza-analisis-piezas': ['series-sourcing', 'spare-parts-aftersales'],
  'reclutador-experto': ['series-sourcing', 'governance-productivity'],
  'ejecutivos-cxp': ['spare-parts-aftersales', 'cost-fx'],
  'analista-fx-compras': ['cost-fx', 'series-sourcing'],
  'descarga-enas': ['spare-parts-aftersales', 'series-sourcing'],
  popeye: ['series-sourcing', 'governance-productivity'],
  'verificador-presentaciones': ['governance-productivity'],
};

export function matchesPurchasingTrack(
  agent: AgentItem,
  track: PurchasingTrackKey = 'all'
): boolean {
  if (track === 'all') return true;
  const mapped = AGENT_TRACK_MAP[agent.id];
  if (mapped) {
    return mapped.includes(track);
  }
  const combined = normalizeSearch(
    [agent.title.es, agent.title.en, ...(agent.keywords ?? [])].join(' ')
  );
  if (track === 'series-sourcing') {
    return (
      agent.domainKey === 'evaluation-sourcing' ||
      agent.domainKey === 'negotiation-contracts' ||
      /sourcing|rfq|supplier|proveedor|contrat|negoci/.test(combined)
    );
  }
  if (track === 'spare-parts-aftersales') {
    return (
      agent.domainKey === 'document-systems' ||
      /pieza|part|enas|postventa|aftersales|reclam|cxp/.test(combined)
    );
  }
  if (track === 'cost-fx') {
    return (
      agent.domainKey === 'cost-analysis' ||
      agent.domainKey === 'market-intelligence' ||
      /fx|divisa|costo|cost|excel|precio|price|cxp/.test(combined)
    );
  }
  return (
    agent.domainKey === 'productivity-collaboration' ||
    agent.domainKey === 'knowledge-management'
  );
}

export function matchesPromptPurchasingTrack(
  prompt: PromptItem,
  track: PurchasingTrackKey = 'all'
): boolean {
  if (track === 'all') return true;
  const text = normalizeSearch(
    `${prompt.title.es} ${prompt.title.en} ${prompt.categoryRaw ?? ''} ${prompt.promptText.es}`
  );
  if (track === 'series-sourcing') {
    return (
      prompt.domainKey === 'evaluation-sourcing' ||
      prompt.domainKey === 'negotiation-contracts' ||
      prompt.domainKey === 'market-intelligence' ||
      /proveedor|supplier|negoci|rfq|sourcing|licit/.test(text)
    );
  }
  if (track === 'spare-parts-aftersales') {
    return (
      prompt.domainKey === 'document-systems' ||
      prompt.domainKey === 'data-infrastructure' ||
      /pieza|part|reclam|claim|calidad|quality|csv|excel|duplicad/.test(text)
    );
  }
  if (track === 'cost-fx') {
    return (
      prompt.domainKey === 'cost-analysis' ||
      prompt.domainKey === 'market-intelligence' ||
      prompt.domainKey === 'data-infrastructure' ||
      /costo|cost|precio|price|fx|divisa|excel|pivot|dato|financ/.test(text)
    );
  }
  return (
    prompt.domainKey === 'productivity-collaboration' ||
    prompt.domainKey === 'knowledge-management' ||
    /gobierno|governance|pop|reunion|correo|presentacion/.test(text)
  );
}

export function filterAgents(
  agents: AgentItem[],
  filters: AgentFilters,
  lang: Language,
  pinnedIds: string[] = []
): AgentItem[] {
  const q = normalizeSearch(filters.query);
  const pinnedSet = new Set(pinnedIds);
  const track = filters.track ?? 'all';

  const launcher = filters.launcher ?? 'all';

  const matched = agents.filter((agent) => {
    if (filters.onlyPinned && !pinnedSet.has(agent.id)) {
      return false;
    }
    if (!matchesPurchasingTrack(agent, track)) {
      return false;
    }
    if (launcher !== 'all' && inferLauncherType(agent.url, agent.launcherType) !== launcher) {
      return false;
    }
    if (filters.domain !== 'all' && agent.domainKey !== filters.domain) {
      return false;
    }
    if (filters.license !== 'all' && agent.license !== filters.license) {
      return false;
    }
    if (filters.category !== 'all' && agent.categoryKey !== filters.category) {
      return false;
    }

    if (!q) {
      return true;
    }

    const searchableFields = [
      agent.code,
      agent.title[lang],
      agent.title.es,
      agent.title.en,
      agent.title.de,
      agent.shortDescription[lang],
      agent.fullDescription[lang],
      agent.domain[lang],
      agent.category[lang],
      agent.license,
      agent.contact,
      ...(agent.keywords ?? []),
      ...(agent.useCases[lang] ?? []),
      ...(agent.samplePrompts?.[lang] ?? []),
    ];

    return searchableFields.some((field) => normalizeSearch(field).includes(q));
  });

  if (pinnedIds.length === 0) {
    return matched;
  }

  return [...matched].sort((a, b) => {
    const aPinned = pinnedSet.has(a.id) ? 0 : 1;
    const bPinned = pinnedSet.has(b.id) ? 0 : 1;
    return aPinned - bPinned;
  });
}

export function deriveDynamicFacets(agents: AgentItem[]): DynamicFacets {
  const domainMap = new Map<DomainKey, { label: LocalizedText; count: number }>();
  const licenseMap = new Map<LicenseTier, number>();
  const categoryMap = new Map<CategoryKey, { label: LocalizedText; count: number }>();
  const launcherMap = new Map<LauncherType, number>();

  for (const agent of agents) {
    const dEntry = domainMap.get(agent.domainKey);
    if (dEntry) {
      dEntry.count += 1;
    } else {
      domainMap.set(agent.domainKey, { label: agent.domain, count: 1 });
    }

    licenseMap.set(agent.license, (licenseMap.get(agent.license) ?? 0) + 1);

    const cEntry = categoryMap.get(agent.categoryKey);
    if (cEntry) {
      cEntry.count += 1;
    } else {
      categoryMap.set(agent.categoryKey, { label: agent.category, count: 1 });
    }

    const effectiveLauncher = inferLauncherType(agent.url, agent.launcherType);
    launcherMap.set(effectiveLauncher, (launcherMap.get(effectiveLauncher) ?? 0) + 1);
  }

  return {
    domains: Array.from(domainMap.entries()).map(([key, val]) => ({
      key,
      label: val.label,
      count: val.count,
    })),
    licenses: Array.from(licenseMap.entries()).map(([key, count]) => ({
      key,
      count,
    })),
    categories: Array.from(categoryMap.entries()).map(([key, val]) => ({
      key,
      label: val.label,
      count: val.count,
    })),
    launchers: Array.from(launcherMap.entries()).map(([key, count]) => ({
      key,
      count,
    })),
  };
}

export function derivePromptFacets(prompts: PromptItem[]): PromptFacets {
  const domainMap = new Map<DomainKey, number>();
  const categoryMap = new Map<string, { label: LocalizedText; count: number }>();
  const licenseMap = new Map<LicenseTier, number>();

  for (const item of prompts) {
    domainMap.set(item.domainKey, (domainMap.get(item.domainKey) ?? 0) + 1);

    const catKey = item.categoryRaw || item.category.es;
    const catEntry = categoryMap.get(catKey);
    if (catEntry) {
      catEntry.count += 1;
    } else {
      categoryMap.set(catKey, { label: item.category, count: 1 });
    }

    licenseMap.set(
      item.recommendedTool,
      (licenseMap.get(item.recommendedTool) ?? 0) + 1
    );
  }

  return {
    domains: Array.from(domainMap.entries())
      .map(([key, count]) => ({ key, count }))
      .sort((a, b) => b.count - a.count),
    categories: Array.from(categoryMap.entries())
      .map(([raw, val]) => ({ raw, label: val.label, count: val.count }))
      .sort((a, b) => b.count - a.count),
    licenses: Array.from(licenseMap.entries()).map(([key, count]) => ({
      key,
      count,
    })),
  };
}

export function filterPrompts(
  prompts: PromptItem[],
  query: string,
  domain: DomainKey | 'all',
  lang: Language,
  complexity: PromptComplexity | 'all' = 'all',
  license: LicenseTier | 'all' = 'all',
  category: string = 'all',
  track: PurchasingTrackKey = 'all',
  onlyPinned: boolean = false,
  pinnedPromptIds: string[] = []
): PromptItem[] {
  const q = normalizeSearch(query);
  const pinnedSet = new Set(pinnedPromptIds);

  const matched = prompts.filter((item) => {
    if (onlyPinned && !pinnedSet.has(item.id)) {
      return false;
    }
    if (!matchesPromptPurchasingTrack(item, track)) {
      return false;
    }
    if (domain !== 'all' && item.domainKey !== domain) {
      return false;
    }
    if (
      complexity !== 'all' &&
      normalizePromptComplexity(item.complexity) !== complexity
    ) {
      return false;
    }
    if (license !== 'all' && item.recommendedTool !== license) {
      return false;
    }
    if (
      category !== 'all' &&
      (item.categoryRaw || item.category.es) !== category
    ) {
      return false;
    }
    if (!q) {
      return true;
    }
    const haystack = [
      item.code ?? '',
      item.title[lang],
      item.title.es,
      item.title.en,
      item.title.de,
      item.category[lang],
      item.category.es,
      item.promptText[lang],
      item.promptText.es,
      item.contextTip[lang],
      item.recommendedTool,
      item.author,
    ];
    return haystack.some((field) => normalizeSearch(field).includes(q));
  });

  if (pinnedPromptIds.length === 0) {
    return matched;
  }

  return [...matched].sort((a, b) => {
    const aPinned = pinnedSet.has(a.id) ? 0 : 1;
    const bPinned = pinnedSet.has(b.id) ? 0 : 1;
    return aPinned - bPinned;
  });
}

export function recommendAgentForPrompt(
  prompt: PromptItem,
  agents: AgentItem[]
): AgentItem | null {
  if (!agents || agents.length === 0) return null;
  const byId = new Map(agents.map((a) => [a.id, a]));
  const combined = normalizeSearch(
    `${prompt.title.es} ${prompt.title.en} ${prompt.categoryRaw ?? ''} ${prompt.category.es} ${prompt.promptText.es} ${prompt.contextTip.es}`
  );

  const pick = (id: string): AgentItem | null => byId.get(id) ?? null;

  if (/\bfx\b|tipo de cambio|divisa|currency|exchange|usd|eur|mxn|inflacion|macroeconom/.test(combined)) {
    return pick('analista-fx-compras');
  }
  if (/transcrip|minuta|reunion|teams|meeting|acta|minute/.test(combined)) {
    return pick('transcripciones');
  }
  if (/excel|tabla|table|pivot|vlookup|xlookup|csv|spreadsheet|matriz comparativa/.test(combined)) {
    return pick('constructor-tablas-excel');
  }
  if (/pieza|numero de parte|part number|bom|duplicad|limpieza|homolog/.test(combined)) {
    return pick('limpieza-analisis-piezas');
  }
  if (/cxp|factura|invoice|cuenta por pagar|pago|blocked|retencion/.test(combined)) {
    return pick('ejecutivos-cxp');
  }
  if (/urgente|escalamiento|critical|paro de linea|bandeja|alerta/.test(combined)) {
    return pick('monitor-correos-urgentes');
  }
  if (/correo|email|mail|mensaje al proveedor|comunicado|diploma|redacta un correo/.test(combined)) {
    return pick('asistente-ejecutivo-correos');
  }
  if (/ortograf|gramatica|grammar|traduc|traduccion|translate|estilo editorial|tono/.test(combined)) {
    return pick('grammar');
  }
  if (/presentacion|powerpoint|deck|slide|diapositiva|lamina|comite/.test(combined)) {
    return pick('verificador-presentaciones');
  }
  if (/enas|plano|carpeta tecnica|descarga tecnica|dibujo/.test(combined)) {
    return pick('descarga-enas');
  }
  if (/pop|sop|procedimiento|normativa|gobierno|organos de gobierno|politica|compliance|lineamiento/.test(combined)) {
    return pick('popeye');
  }
  if (/vacante|entrevista|candidato|recluta|cv|talento|perfil/.test(combined)) {
    return pick('reclutador-experto');
  }

  if (prompt.domainKey === 'market-intelligence' || prompt.domainKey === 'cost-analysis') {
    return pick('analista-fx-compras') ?? agents[0];
  }
  if (prompt.domainKey === 'data-infrastructure') {
    return pick('constructor-tablas-excel') ?? agents[0];
  }
  if (prompt.domainKey === 'document-systems') {
    return pick('descarga-enas') ?? agents[0];
  }
  if (prompt.domainKey === 'evaluation-sourcing' || prompt.domainKey === 'negotiation-contracts') {
    return pick('limpieza-analisis-piezas') ?? pick('popeye') ?? agents[0];
  }
  if (prompt.domainKey === 'knowledge-management') {
    return pick('popeye') ?? agents[0];
  }
  if (prompt.domainKey === 'productivity-collaboration') {
    return pick('asistente-ejecutivo-correos') ?? agents[0];
  }

  return agents[0];
}

export interface PromptSegment {
  text: string;
  isVariable: boolean;
}

export function splitPromptVariables(text: string): PromptSegment[] {
  const parts = text.split(/(\[[^[\]]+\]|<[^<>]+>)/g);
  return parts
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      isVariable:
        (part.startsWith('[') && part.endsWith(']')) ||
        (part.startsWith('<') && part.endsWith('>')),
    }));
}

export function extractPromptVariables(text: string): string[] {
  const seen = new Set<string>();
  const variables: string[] = [];
  for (const seg of splitPromptVariables(text)) {
    if (seg.isVariable && !seen.has(seg.text)) {
      seen.add(seg.text);
      variables.push(seg.text);
    }
  }
  return variables;
}

export function populatePromptVariables(
  text: string,
  values: Record<string, string>
): string {
  return splitPromptVariables(text)
    .map((seg) => {
      if (!seg.isVariable) return seg.text;
      const replacement = values[seg.text]?.trim();
      return replacement ? replacement : seg.text;
    })
    .join('');
}

export interface OwnerDirectoryEntry {
  contact: string;
  agentIds: string[];
  agentTitles: LocalizedText[];
  licenses: LicenseTier[];
}

export function deriveOwnerDirectory(agents: AgentItem[]): OwnerDirectoryEntry[] {
  const map = new Map<
    string,
    { agentIds: string[]; agentTitles: LocalizedText[]; licenses: Set<LicenseTier> }
  >();

  for (const agent of agents) {
    const existing = map.get(agent.contact);
    if (existing) {
      existing.agentIds.push(agent.id);
      existing.agentTitles.push(agent.title);
      existing.licenses.add(agent.license);
    } else {
      map.set(agent.contact, {
        agentIds: [agent.id],
        agentTitles: [agent.title],
        licenses: new Set([agent.license]),
      });
    }
  }

  return Array.from(map.entries())
    .map(([contact, val]) => ({
      contact,
      agentIds: val.agentIds,
      agentTitles: val.agentTitles,
      licenses: Array.from(val.licenses),
    }))
    .sort((a, b) => b.agentIds.length - a.agentIds.length);
}

export function computeCatalogMetrics(catalog: CatalogData): CatalogMetrics {
  const uniqueDomains = new Set(catalog.agents.map((a) => a.domainKey));
  const uniqueLicenses = new Set(catalog.agents.map((a) => a.license));
  const premiumCount = catalog.agents.filter(
    (a) => a.license === 'Copilot 365 (Premium)'
  ).length;
  const copilotChatCount = catalog.agents.filter(
    (a) => a.license === 'Copilot Chat'
  ).length;

  return {
    totalAgents: catalog.agents.length,
    premiumCount,
    copilotChatCount,
    totalPrompts: catalog.prompts.length,
    domainCount: uniqueDomains.size,
    licenseTierCount: uniqueLicenses.size,
    languageCount: 3,
  };
}

export interface ParsedUrlState {
  agentId: string | null;
  promptId: string | null;
  tab: WorkspaceTab;
  filters: AgentFilters;
  openAdmin: boolean;
}

const VALID_DOMAIN_KEYS = new Set<DomainKey>([
  'productivity-collaboration',
  'evaluation-sourcing',
  'knowledge-management',
  'market-intelligence',
  'data-infrastructure',
  'document-systems',
  'negotiation-contracts',
  'cost-analysis',
]);

const VALID_CATEGORY_KEYS = new Set<CategoryKey>([
  'create',
  'edit',
  'understand',
  'ask',
  'research-verification',
  'negotiation-research',
  'general',
]);

export function parseUrlState(search: string): ParsedUrlState {
  const params = new URLSearchParams(search);
  const rawDomain = params.get('domain');
  const rawLicense = params.get('license');
  const rawCategory = params.get('category');
  const rawLauncher = params.get('launcher');
  const rawTrack = params.get('track');
  const rawQuery = params.get('q') ?? '';
  const rawTab = params.get('tab');
  const rawAgent = params.get('agent');
  const rawPrompt = params.get('prompt');
  const openAdmin = params.get('admin') === 'true' || params.get('admin') === '1';

  const domain: DomainKey | 'all' =
    rawDomain && VALID_DOMAIN_KEYS.has(rawDomain as DomainKey)
      ? (rawDomain as DomainKey)
      : 'all';

  const license: LicenseTier | 'all' =
    rawLicense === 'Copilot 365 (Premium)' || rawLicense === 'Copilot Chat'
      ? rawLicense
      : 'all';

  const category: CategoryKey | 'all' =
    rawCategory && VALID_CATEGORY_KEYS.has(rawCategory as CategoryKey)
      ? (rawCategory as CategoryKey)
      : 'all';

  const launcher: LauncherType | 'all' =
    rawLauncher === 'teams' || rawLauncher === 'm365' ? rawLauncher : 'all';

  const track: PurchasingTrackKey =
    rawTrack && PURCHASING_TRACKS.includes(rawTrack as PurchasingTrackKey)
      ? (rawTrack as PurchasingTrackKey)
      : 'all';

  const cleanPrompt =
    rawPrompt && /^[a-zA-Z0-9_-]{1,64}$/.test(rawPrompt.trim())
      ? rawPrompt.trim()
      : null;

  const cleanAgent =
    rawAgent && /^[a-zA-Z0-9_-]{1,80}$/.test(rawAgent.trim())
      ? rawAgent.trim()
      : null;

  const tab: WorkspaceTab =
    rawTab === 'prompts' || (rawTab === null && cleanPrompt !== null)
      ? 'prompts'
      : rawTab === 'governance'
        ? 'governance'
        : 'agents';

  return {
    agentId: cleanAgent,
    promptId: cleanPrompt,
    tab,
    filters: {
      query: rawQuery.slice(0, 140),
      domain,
      license,
      category,
      launcher,
      track,
      onlyPinned: params.get('pinned') === '1',
    },
    openAdmin,
  };
}

export function buildUrlSearch(state: {
  agentId: string | null;
  promptId?: string | null;
  tab: WorkspaceTab;
  filters: AgentFilters;
}): string {
  const params = new URLSearchParams();
  if (state.tab !== 'agents') params.set('tab', state.tab);
  if (state.agentId) params.set('agent', state.agentId);
  if (state.tab === 'prompts' && state.promptId) params.set('prompt', state.promptId);
  if (state.filters.domain !== 'all') params.set('domain', state.filters.domain);
  if (state.filters.license !== 'all') params.set('license', state.filters.license);
  if (state.filters.category !== 'all') params.set('category', state.filters.category);
  if (state.filters.launcher && state.filters.launcher !== 'all') {
    params.set('launcher', state.filters.launcher);
  }
  if (state.filters.track && state.filters.track !== 'all') params.set('track', state.filters.track);
  if (state.filters.query.trim()) params.set('q', state.filters.query.trim());
  if (state.filters.onlyPinned) params.set('pinned', '1');
  const str = params.toString();
  return str ? `?${str}` : '';
}

export function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let inQuotes = false;

  const cleanText = csvText.replace(/^\uFEFF/, '');

  for (let i = 0; i < cleanText.length; i += 1) {
    const char = cleanText[i];
    const nextChar = cleanText[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        currentCell += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentCell += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      currentRow.push(currentCell.trim());
      currentCell = '';
    } else if (char === '\r' && nextChar === '\n') {
      currentRow.push(currentCell.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentCell = '';
      i += 1;
    } else if (char === '\n' || char === '\r') {
      currentRow.push(currentCell.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentCell = '';
    } else {
      currentCell += char;
    }
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell.trim());
    if (currentRow.some((cell) => cell.length > 0)) {
      rows.push(currentRow);
    }
  }

  return rows;
}

function toLocalized(val: unknown, fallback = ''): LocalizedText {
  if (typeof val === 'string') {
    const v = val.trim() || fallback;
    return { es: v, en: v, de: v };
  }
  if (val && typeof val === 'object') {
    const obj = val as Partial<LocalizedText>;
    const base =
      (typeof obj.es === 'string' && obj.es) ||
      (typeof obj.en === 'string' && obj.en) ||
      (typeof obj.de === 'string' && obj.de) ||
      fallback;
    return {
      es: (typeof obj.es === 'string' ? obj.es : base).trim(),
      en: (typeof obj.en === 'string' ? obj.en : base).trim(),
      de: (typeof obj.de === 'string' ? obj.de : base).trim(),
    };
  }
  return { es: fallback, en: fallback, de: fallback };
}

function inferDomainKey(rawDomain: string): DomainKey {
  const d = normalizeSearch(rawDomain);
  if (d.includes('productiv') || d.includes('colabor') || d.includes('zusammenarbeit')) {
    return 'productivity-collaboration';
  }
  if (d.includes('evalua') || d.includes('sourcing') || d.includes('bewertung')) {
    return 'evaluation-sourcing';
  }
  if (d.includes('negoci') || d.includes('negotiation') || d.includes('contrat') || d.includes('verhandl')) {
    return 'negotiation-contracts';
  }
  if (d.includes('costo') || d.includes('cost') || d.includes('kosten')) {
    return 'cost-analysis';
  }
  if (d.includes('mercado') || d.includes('market') || d.includes('markt')) {
    return 'market-intelligence';
  }
  if (d.includes('datos') || d.includes('data') || d.includes('daten') || d.includes('infra')) {
    return 'data-infrastructure';
  }
  if (d.includes('document') || d.includes('sistema') || d.includes('system')) {
    return 'document-systems';
  }
  return 'knowledge-management';
}

function inferCategoryKey(rawCategory: string): CategoryKey {
  const c = normalizeSearch(rawCategory);
  if (c.includes('crear') || c.includes('create') || c.includes('erstellen')) return 'create';
  if (c.includes('editar') || c.includes('edit') || c.includes('bearbeiten')) return 'edit';
  if (c.includes('entender') || c.includes('understand') || c.includes('verstehen')) return 'understand';
  if (c.includes('preguntar') || c.includes('ask') || c.includes('fragen')) return 'ask';
  if (c.includes('negoci') || c.includes('negotiation') || c.includes('verhandlung')) {
    return 'negotiation-research';
  }
  if (c.includes('verific') || c.includes('inv.') || c.includes('research') || c.includes('prufung')) {
    return 'research-verification';
  }
  return 'general';
}

function inferLicense(rawLicense: string): LicenseTier {
  const l = normalizeSearch(rawLicense);
  if (l.includes('chat') && !l.includes('premium') && !l.includes('365')) {
    return 'Copilot Chat';
  }
  return 'Copilot 365 (Premium)';
}

function slugifyId(text: string, fallbackIndex: number): string {
  const slug = normalizeSearch(text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || `custom-item-${fallbackIndex}`;
}

const VALID_THEMES: ArtworkTheme[] = [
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

const VALID_PROMPT_THEMES: PromptArtworkTheme[] = [
  'data-grid',
  'mail-dispatch',
  'calendar-timeline',
  'deck-slides',
  'market-pulse',
  'strategy-compass',
  'knowledge-brief',
];

function sanitizeAccent(raw: unknown): AccentColor {
  if (raw === 'teal' || raw === 'neon' || raw === 'lime' || raw === 'orchid') {
    return raw;
  }
  return 'teal';
}

export function normalizeAgentObject(
  raw: Record<string, unknown>,
  index: number
): AgentItem | null {
  const titleObj = toLocalized(raw.title ?? raw.name ?? raw.nombre);
  if (!titleObj.es) return null;

  const id =
    typeof raw.id === 'string' && raw.id.trim()
      ? raw.id.trim()
      : slugifyId(titleObj.es, index);
  const shortDesc = toLocalized(
    raw.shortDescription ?? raw.description ?? raw.descripcion,
    titleObj.es
  );
  const fullDesc = toLocalized(
    raw.fullDescription ?? raw.shortDescription ?? raw.description,
    shortDesc.es
  );

  const rawDomain =
    typeof raw.domainKey === 'string'
      ? raw.domainKey
      : typeof raw.domain === 'string'
        ? raw.domain
        : 'knowledge-management';
  const domainKey = inferDomainKey(rawDomain);

  const rawCat =
    typeof raw.categoryKey === 'string'
      ? raw.categoryKey
      : typeof raw.category === 'string'
        ? raw.category
        : 'general';
  const categoryKey = inferCategoryKey(rawCat);

  const rawUseCases = raw.useCases as Partial<Record<Language, string[]>> | undefined;
  const fallbackCases = [shortDesc.es];
  const useCases = {
    es:
      Array.isArray(rawUseCases?.es) && rawUseCases.es.length > 0
        ? rawUseCases.es.map(String)
        : fallbackCases,
    en:
      Array.isArray(rawUseCases?.en) && rawUseCases.en.length > 0
        ? rawUseCases.en.map(String)
        : [shortDesc.en],
    de:
      Array.isArray(rawUseCases?.de) && rawUseCases.de.length > 0
        ? rawUseCases.de.map(String)
        : [shortDesc.de],
  };

  const rawSamplePrompts = raw.samplePrompts as
    | Partial<Record<Language, string[]>>
    | undefined;
  const samplePrompts = {
    es:
      Array.isArray(rawSamplePrompts?.es) && rawSamplePrompts.es.length > 0
        ? rawSamplePrompts.es.map(String)
        : [shortDesc.es],
    en:
      Array.isArray(rawSamplePrompts?.en) && rawSamplePrompts.en.length > 0
        ? rawSamplePrompts.en.map(String)
        : [shortDesc.en],
    de:
      Array.isArray(rawSamplePrompts?.de) && rawSamplePrompts.de.length > 0
        ? rawSamplePrompts.de.map(String)
        : [shortDesc.de],
  };

  const theme =
    typeof raw.artworkTheme === 'string' &&
    VALID_THEMES.includes(raw.artworkTheme as ArtworkTheme)
      ? (raw.artworkTheme as ArtworkTheme)
      : VALID_THEMES[index % VALID_THEMES.length];

  const safeUrl = sanitizeCorporateAgentUrl(raw.url, DEFAULT_M365_CHAT_URL);
  const safeImageUrl = isSafeImageUrl(raw.imageUrl)
    ? String(raw.imageUrl).trim()
    : `/agents/${id}.png`;

  const keywords = Array.isArray(raw.keywords)
    ? raw.keywords.map((k) => String(k).trim()).filter(Boolean)
    : [];

  return {
    id,
    code:
      typeof raw.code === 'string' && raw.code.trim()
        ? raw.code.trim()
        : `AG-${String(index + 1).padStart(2, '0')}`,
    title: titleObj,
    shortDescription: shortDesc,
    fullDescription: fullDesc,
    domain: toLocalized(raw.domain ?? raw.domainLabel, domainKey),
    category: toLocalized(raw.category ?? raw.categoryLabel, categoryKey),
    domainKey,
    categoryKey,
    samplePrompts,
    useCases,
    keywords,
    license: inferLicense(String(raw.license ?? 'Copilot 365 (Premium)')),
    contact:
      typeof raw.contact === 'string' && raw.contact.trim()
        ? raw.contact.trim()
        : 'Equipo M-BZ',
    url: safeUrl,
    launcherType: inferLauncherType(
      safeUrl,
      raw.launcherType === 'teams' || raw.launcherType === 'm365'
        ? raw.launcherType
        : undefined
    ),
    imageUrl: safeImageUrl,
    artworkTheme: theme,
    accentColor: sanitizeAccent(raw.accentColor),
    isFeatured: Boolean(raw.isFeatured),
  };
}

export function sanitizePromptObject(
  raw: Record<string, unknown>,
  index: number
): PromptItem | null {
  const titleObj = toLocalized(raw.title ?? raw.nombre);
  if (!titleObj.es) return null;

  const id =
    typeof raw.id === 'string' && raw.id.trim()
      ? raw.id.trim()
      : slugifyId(titleObj.es, index);

  const rawDomain =
    typeof raw.domainKey === 'string'
      ? raw.domainKey
      : typeof raw.domain === 'string'
        ? raw.domain
        : 'knowledge-management';
  const domainKey = inferDomainKey(rawDomain);

  const categoryObj = toLocalized(raw.category, 'General');
  const artworkTheme =
    typeof raw.artworkTheme === 'string' &&
    VALID_PROMPT_THEMES.includes(raw.artworkTheme as PromptArtworkTheme)
      ? (raw.artworkTheme as PromptArtworkTheme)
      : VALID_PROMPT_THEMES[index % VALID_PROMPT_THEMES.length];

  return {
    id,
    code:
      typeof raw.code === 'string' && raw.code.trim()
        ? raw.code.trim()
        : `PR-${String(index + 1).padStart(3, '0')}`,
    title: titleObj,
    category: categoryObj,
    categoryRaw:
      typeof raw.categoryRaw === 'string' && raw.categoryRaw.trim()
        ? raw.categoryRaw.trim()
        : categoryObj.es,
    domainKey,
    recommendedTool: inferLicense(String(raw.recommendedTool ?? raw.license ?? 'Copilot Chat')),
    complexity: normalizePromptComplexity(raw.complexity),
    promptText: toLocalized(raw.promptText ?? raw.prompt, titleObj.es),
    contextTip: toLocalized(raw.contextTip ?? raw.description, titleObj.es),
    visualHint: raw.visualHint ? toLocalized(raw.visualHint) : undefined,
    artworkTheme,
    accentColor: sanitizeAccent(raw.accentColor),
    author:
      typeof raw.author === 'string' && raw.author.trim()
        ? raw.author.trim()
        : 'Equipo M-BZ',
  };
}

export function sanitizeCatalogData(
  rawCatalog: unknown,
  fallbackCatalog: CatalogData
): CatalogData | null {
  if (!rawCatalog || typeof rawCatalog !== 'object' || Array.isArray(rawCatalog)) {
    return null;
  }
  const obj = rawCatalog as Record<string, unknown>;
  if (!Array.isArray(obj.agents) || obj.agents.length === 0) {
    return null;
  }

  const sanitizedAgents = obj.agents
    .map((item, idx) =>
      item && typeof item === 'object'
        ? normalizeAgentObject(item as Record<string, unknown>, idx)
        : null
    )
    .filter((item): item is AgentItem => item !== null);

  if (sanitizedAgents.length === 0) {
    return null;
  }

  const sanitizedPrompts = Array.isArray(obj.prompts)
    ? obj.prompts
        .map((item, idx) =>
          item && typeof item === 'object'
            ? sanitizePromptObject(item as Record<string, unknown>, idx)
            : null
        )
        .filter((item): item is PromptItem => item !== null)
    : fallbackCatalog.prompts;

  return {
    version:
      typeof obj.version === 'string' && obj.version.trim()
        ? obj.version.trim()
        : fallbackCatalog.version,
    updatedAt:
      typeof obj.updatedAt === 'string' && obj.updatedAt.trim()
        ? obj.updatedAt.trim()
        : fallbackCatalog.updatedAt,
    agents: sanitizedAgents,
    prompts: sanitizedPrompts.length > 0 ? sanitizedPrompts : fallbackCatalog.prompts,
  };
}

export type ParseImportResult =
  | {
      ok: true;
      catalog: CatalogData;
      importedType: 'json-full' | 'json-agents' | 'csv-agents' | 'csv-prompts';
      count: number;
    }
  | { ok: false; error: string };

export function parseCatalogImport(
  rawInput: string,
  baseCatalog: CatalogData
): ParseImportResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, error: 'Empty input' };
  }

  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed) as unknown;

      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const obj = parsed as Record<string, unknown>;
        if (Array.isArray(obj.agents)) {
          const normalizedAgents = obj.agents
            .map((item, idx) =>
              item && typeof item === 'object'
                ? normalizeAgentObject(item as Record<string, unknown>, idx)
                : null
            )
            .filter((item): item is AgentItem => item !== null);

          if (normalizedAgents.length === 0) {
            return { ok: false, error: 'No valid agents found in catalog JSON.' };
          }

          const normalizedPrompts = Array.isArray(obj.prompts)
            ? obj.prompts
                .map((item, idx) =>
                  item && typeof item === 'object'
                    ? sanitizePromptObject(item as Record<string, unknown>, idx)
                    : null
                )
                .filter((item): item is PromptItem => item !== null)
            : baseCatalog.prompts;

          return {
            ok: true,
            importedType: 'json-full',
            count: normalizedAgents.length,
            catalog: {
              version: typeof obj.version === 'string' ? obj.version : baseCatalog.version,
              updatedAt: new Date().toISOString().slice(0, 10),
              agents: normalizedAgents,
              prompts: normalizedPrompts,
            },
          };
        }

        const single = normalizeAgentObject(obj, baseCatalog.agents.length);
        if (!single) {
          return { ok: false, error: 'Invalid agent JSON object.' };
        }
        const existingIdx = baseCatalog.agents.findIndex((a) => a.id === single.id);
        const mergedAgents =
          existingIdx >= 0
            ? baseCatalog.agents.map((a, i) => (i === existingIdx ? single : a))
            : [...baseCatalog.agents, single];

        return {
          ok: true,
          importedType: 'json-agents',
          count: 1,
          catalog: {
            ...baseCatalog,
            updatedAt: new Date().toISOString().slice(0, 10),
            agents: mergedAgents,
          },
        };
      }

      if (Array.isArray(parsed)) {
        const normalizedAgents = parsed
          .map((item, idx) =>
            item && typeof item === 'object'
              ? normalizeAgentObject(item as Record<string, unknown>, idx)
              : null
          )
          .filter((item): item is AgentItem => item !== null);

        if (normalizedAgents.length === 0) {
          return { ok: false, error: 'No valid agents found in JSON array.' };
        }

        const mergedMap = new Map(baseCatalog.agents.map((a) => [a.id, a]));
        for (const agent of normalizedAgents) {
          mergedMap.set(agent.id, agent);
        }

        return {
          ok: true,
          importedType: 'json-agents',
          count: normalizedAgents.length,
          catalog: {
            ...baseCatalog,
            updatedAt: new Date().toISOString().slice(0, 10),
            agents:
              normalizedAgents.length >= baseCatalog.agents.length
                ? normalizedAgents
                : Array.from(mergedMap.values()),
          },
        };
      }
    } catch {
      return { ok: false, error: 'Malformed JSON syntax.' };
    }
  }

  const rows = parseCsvRows(trimmed);
  if (rows.length < 2) {
    return { ok: false, error: 'CSV requires a header row and at least one data row.' };
  }

  const headers = rows[0].map((h) => normalizeSearch(h));
  const findCol = (candidates: string[]): number =>
    headers.findIndex((h) => candidates.some((c) => h.includes(c)));

  const titleCol = findCol(['title', 'nombre', 'agente', 'agent', 'name']);
  const descCol = findCol(['description', 'descripcion', 'resumen', 'summary']);
  const promptCol = findCol(['prompt', 'instruction', 'plantilla']);
  const urlCol = findCol(['url', 'enlace', 'link']);
  const domainCol = findCol(['domain', 'dominio', 'area']);
  const categoryCol = findCol(['category', 'categoria', 'accion', 'tipo']);
  const licenseCol = findCol(['license', 'licencia', 'tier']);
  const complexityCol = findCol(['complexity', 'complejidad', 'nivel', 'level']);
  const contactCol = findCol(['contact', 'contacto', 'owner', 'responsable', 'autor', 'author']);

  if (titleCol === -1 && promptCol === -1) {
    return { ok: false, error: 'Unrecognized CSV headers.' };
  }

  const isPromptCsv = promptCol !== -1 && urlCol === -1;

  if (isPromptCsv) {
    const parsedPrompts: PromptItem[] = [];
    for (let i = 1; i < rows.length; i += 1) {
      const row = rows[i];
      const titleText = titleCol >= 0 ? row[titleCol] : `Prompt ${i}`;
      const promptBody = promptCol >= 0 ? row[promptCol] : '';
      if (!promptBody && !titleText) continue;

      const domainRaw = domainCol >= 0 ? row[domainCol] : 'evaluation-sourcing';
      const catRaw = categoryCol >= 0 ? row[categoryCol] : 'General';
      const licRaw = licenseCol >= 0 ? row[licenseCol] : 'Copilot Chat';
      const compRaw = complexityCol >= 0 ? row[complexityCol] : 'basic';
      const authorRaw = contactCol >= 0 && row[contactCol] ? row[contactCol] : 'Equipo M-BZ';
      const tipRaw =
        descCol >= 0 && row[descCol]
          ? row[descCol]
          : 'Copia y personaliza las variables resaltadas en Microsoft 365 Copilot.';

      parsedPrompts.push({
        id: `csv-prompt-${slugifyId(titleText, i)}`,
        code: `PR-${String(baseCatalog.prompts.length + parsedPrompts.length + 1).padStart(3, '0')}`,
        title: toLocalized(titleText),
        category: toLocalized(catRaw || 'General'),
        categoryRaw: catRaw || 'General',
        domainKey: inferDomainKey(domainRaw),
        recommendedTool: inferLicense(licRaw),
        complexity: normalizePromptComplexity(compRaw),
        promptText: toLocalized(promptBody || titleText),
        contextTip: toLocalized(tipRaw),
        artworkTheme: VALID_PROMPT_THEMES[parsedPrompts.length % VALID_PROMPT_THEMES.length],
        accentColor: 'teal',
        author: authorRaw,
      });
    }

    if (parsedPrompts.length === 0) {
      return { ok: false, error: 'No valid prompt rows found in CSV.' };
    }

    return {
      ok: true,
      importedType: 'csv-prompts',
      count: parsedPrompts.length,
      catalog: {
        ...baseCatalog,
        updatedAt: new Date().toISOString().slice(0, 10),
        prompts: [...baseCatalog.prompts, ...parsedPrompts],
      },
    };
  }

  const parsedAgents: AgentItem[] = [];
  for (let i = 1; i < rows.length; i += 1) {
    const row = rows[i];
    const titleVal = titleCol >= 0 ? row[titleCol] : '';
    if (!titleVal) continue;

    const agent = normalizeAgentObject(
      {
        title: titleVal,
        shortDescription: descCol >= 0 ? row[descCol] : titleVal,
        url: urlCol >= 0 ? row[urlCol] : '',
        domain: domainCol >= 0 ? row[domainCol] : 'Gestión del Conocimiento',
        category: categoryCol >= 0 ? row[categoryCol] : 'General',
        license: licenseCol >= 0 ? row[licenseCol] : 'Copilot 365 (Premium)',
        contact: contactCol >= 0 ? row[contactCol] : 'Equipo M-BZ',
      },
      baseCatalog.agents.length + parsedAgents.length
    );
    if (agent) {
      parsedAgents.push(agent);
    }
  }

  if (parsedAgents.length === 0) {
    return { ok: false, error: 'No valid agent rows found in CSV.' };
  }

  const mergedMap = new Map(baseCatalog.agents.map((a) => [a.id, a]));
  for (const ag of parsedAgents) {
    mergedMap.set(ag.id, ag);
  }

  return {
    ok: true,
    importedType: 'csv-agents',
    count: parsedAgents.length,
    catalog: {
      ...baseCatalog,
      updatedAt: new Date().toISOString().slice(0, 10),
      agents: Array.from(mergedMap.values()),
    },
  };
}
