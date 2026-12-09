import {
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
  PromptComplexity,
  PromptItem,
  WorkspaceTab,
} from '../types/catalog';

export const DEFAULT_FILTERS: AgentFilters = {
  query: '',
  domain: 'all',
  license: 'all',
  category: 'all',
  onlyPinned: false,
};

export function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function inferLauncherType(
  url: string,
  explicit?: LauncherType
): LauncherType {
  if (explicit === 'teams' || explicit === 'm365') {
    return explicit;
  }
  return url.toLowerCase().includes('teams.microsoft.com') ? 'teams' : 'm365';
}

export function filterAgents(
  agents: AgentItem[],
  filters: AgentFilters,
  lang: Language,
  pinnedIds: string[] = []
): AgentItem[] {
  const q = normalizeSearch(filters.query);
  const pinnedSet = new Set(pinnedIds);

  const matched = agents.filter((agent) => {
    if (filters.onlyPinned && !pinnedSet.has(agent.id)) {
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
  };
}

export function filterPrompts(
  prompts: PromptItem[],
  query: string,
  domain: DomainKey | 'all',
  lang: Language,
  complexity: PromptComplexity | 'all' = 'all'
): PromptItem[] {
  const q = normalizeSearch(query);

  return prompts.filter((item) => {
    if (domain !== 'all' && item.domainKey !== domain) {
      return false;
    }
    if (complexity !== 'all' && (item.complexity ?? 'quick') !== complexity) {
      return false;
    }
    if (!q) {
      return true;
    }
    const haystack = [
      item.title[lang],
      item.title.es,
      item.title.en,
      item.title.de,
      item.category[lang],
      item.promptText[lang],
      item.contextTip[lang],
      item.author,
    ];
    return haystack.some((field) => normalizeSearch(field).includes(q));
  });
}

export interface PromptSegment {
  text: string;
  isVariable: boolean;
}

export function splitPromptVariables(text: string): PromptSegment[] {
  const parts = text.split(/(\[[^[\]]+\])/g);
  return parts
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      isVariable: part.startsWith('[') && part.endsWith(']'),
    }));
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
  };
}

export interface ParsedUrlState {
  agentId: string | null;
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
  const rawQuery = params.get('q') ?? '';
  const rawTab = params.get('tab');
  const rawAgent = params.get('agent');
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

  const tab: WorkspaceTab =
    rawTab === 'prompts'
      ? 'prompts'
      : rawTab === 'governance'
        ? 'governance'
        : 'agents';

  return {
    agentId: rawAgent ? rawAgent.trim() : null,
    tab,
    filters: {
      query: rawQuery,
      domain,
      license,
      category,
      onlyPinned: params.get('pinned') === '1',
    },
    openAdmin,
  };
}

export function buildUrlSearch(state: {
  agentId: string | null;
  tab: WorkspaceTab;
  filters: AgentFilters;
}): string {
  const params = new URLSearchParams();
  if (state.tab !== 'agents') params.set('tab', state.tab);
  if (state.agentId) params.set('agent', state.agentId);
  if (state.filters.domain !== 'all') params.set('domain', state.filters.domain);
  if (state.filters.license !== 'all') params.set('license', state.filters.license);
  if (state.filters.category !== 'all') params.set('category', state.filters.category);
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
    const base = obj.es || obj.en || obj.de || fallback;
    return {
      es: (obj.es ?? base).trim(),
      en: (obj.en ?? base).trim(),
      de: (obj.de ?? base).trim(),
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

function normalizeAgentObject(raw: Record<string, unknown>, index: number): AgentItem | null {
  const titleObj = toLocalized(raw.title ?? raw.name ?? raw.nombre);
  if (!titleObj.es) return null;

  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : slugifyId(titleObj.es, index);
  const shortDesc = toLocalized(
    raw.shortDescription ?? raw.description ?? raw.descripcion,
    titleObj.es
  );
  const fullDesc = toLocalized(
    raw.fullDescription ?? raw.shortDescription ?? raw.description,
    shortDesc.es
  );

  const rawDomain = typeof raw.domainKey === 'string'
    ? raw.domainKey
    : typeof raw.domain === 'string'
      ? raw.domain
      : 'knowledge-management';
  const domainKey = inferDomainKey(rawDomain);

  const rawCat = typeof raw.categoryKey === 'string'
    ? raw.categoryKey
    : typeof raw.category === 'string'
      ? raw.category
      : 'general';
  const categoryKey = inferCategoryKey(rawCat);

  const rawUseCases = raw.useCases as Partial<Record<Language, string[]>> | undefined;
  const fallbackCases = [shortDesc.es];
  const useCases = {
    es: Array.isArray(rawUseCases?.es) && rawUseCases.es.length > 0 ? rawUseCases.es : fallbackCases,
    en: Array.isArray(rawUseCases?.en) && rawUseCases.en.length > 0 ? rawUseCases.en : [shortDesc.en],
    de: Array.isArray(rawUseCases?.de) && rawUseCases.de.length > 0 ? rawUseCases.de : [shortDesc.de],
  };

  const rawSamplePrompts = raw.samplePrompts as Partial<Record<Language, string[]>> | undefined;
  const samplePrompts = {
    es: Array.isArray(rawSamplePrompts?.es) && rawSamplePrompts.es.length > 0 ? rawSamplePrompts.es : [shortDesc.es],
    en: Array.isArray(rawSamplePrompts?.en) && rawSamplePrompts.en.length > 0 ? rawSamplePrompts.en : [shortDesc.en],
    de: Array.isArray(rawSamplePrompts?.de) && rawSamplePrompts.de.length > 0 ? rawSamplePrompts.de : [shortDesc.de],
  };

  const theme =
    typeof raw.artworkTheme === 'string' && VALID_THEMES.includes(raw.artworkTheme as ArtworkTheme)
      ? (raw.artworkTheme as ArtworkTheme)
      : VALID_THEMES[index % VALID_THEMES.length];

  const accent =
    raw.accentColor === 'teal' ||
    raw.accentColor === 'neon' ||
    raw.accentColor === 'lime' ||
    raw.accentColor === 'orchid'
      ? raw.accentColor
      : 'teal';

  const url =
    typeof raw.url === 'string' && raw.url.trim()
      ? raw.url.trim()
      : 'https://m365.cloud.microsoft:443/chat/';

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
    url,
    launcherType: inferLauncherType(
      url,
      raw.launcherType === 'teams' || raw.launcherType === 'm365'
        ? raw.launcherType
        : undefined
    ),
    imageUrl:
      typeof raw.imageUrl === 'string' && raw.imageUrl.trim()
        ? raw.imageUrl.trim()
        : `/agents/${id}.png`,
    artworkTheme: theme,
    accentColor: accent,
    isFeatured: Boolean(raw.isFeatured),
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

          const prompts = Array.isArray(obj.prompts)
            ? (obj.prompts as PromptItem[])
            : baseCatalog.prompts;

          return {
            ok: true,
            importedType: 'json-full',
            count: normalizedAgents.length,
            catalog: {
              version: typeof obj.version === 'string' ? obj.version : baseCatalog.version,
              updatedAt: new Date().toISOString().slice(0, 10),
              agents: normalizedAgents,
              prompts,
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
      const catRaw = categoryCol >= 0 ? row[categoryCol] : domainRaw;
      const licRaw = licenseCol >= 0 ? row[licenseCol] : 'Copilot Chat';
      const authorRaw = contactCol >= 0 && row[contactCol] ? row[contactCol] : 'Equipo M-BZ';
      const tipRaw = descCol >= 0 && row[descCol] ? row[descCol] : 'Copia y personaliza los corchetes en Microsoft 365 Copilot.';

      parsedPrompts.push({
        id: `csv-prompt-${slugifyId(titleText, i)}`,
        title: toLocalized(titleText),
        category: toLocalized(catRaw || 'Compras'),
        domainKey: inferDomainKey(domainRaw),
        recommendedTool: inferLicense(licRaw),
        promptText: toLocalized(promptBody || titleText),
        contextTip: toLocalized(tipRaw),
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
