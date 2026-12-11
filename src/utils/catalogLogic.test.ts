import test from 'node:test';
import assert from 'node:assert/strict';
import catalogJson from '../data/catalog.json' with { type: 'json' };
import agentsJson from '../data/agents.json' with { type: 'json' };
import promptsJson from '../data/prompts.json' with { type: 'json' };
import { AgentsCatalogFile, CatalogData, PromptsCatalogFile } from '../types/catalog';
import {
  buildKitShareUrl,
  buildPromptShareUrl,
  buildUrlSearch,
  computeCatalogMetrics,
  deepFreeze,
  DEFAULT_FILTERS,
  DEFAULT_M365_CHAT_URL,
  deriveDynamicFacets,
  deriveOwnerDirectory,
  derivePromptFacets,
  extractPromptVariables,
  extractTitleId,
  filterAgents,
  filterPrompts,
  getCopilotChatAlternativeForAgent,
  getRelatedPromptsForAgent,
  hasSharedTeamsAppContext,
  hasUntrimmedWhitespace,
  inferLauncherType,
  inspectAgentUrl,
  isApprovedCorporateHost,
  isApprovedCorporateUrl,
  isSafeImageUrl,
  isValidHttpsUrl,
  kitHasPromptReferences,
  matchesPurchasingTrack,
  normalizePromptComplexity,
  parseCatalogImport,
  parseCsvRows,
  parseKitParam,
  parseUrlState,
  populatePromptVariables,
  recommendAgentForPrompt,
  recommendForGuidedHelper,
  resolveKitTokens,
  resolvePublicAssetUrl,
  sanitizeCatalogData,
  sanitizeCorporateAgentUrl,
  sanitizeHttpsUrl,
  sanitizeLicenseProfile,
  sanitizeRecentItems,
  sanitizeSessionVariablesMap,
  sanitizeStoredStringArray,
  searchCatalogGlobally,
  splitPromptVariables,
  upsertRecentItem,
  validateAgentLaunchUrl,
} from './catalogLogic';
import {
  boundedDamerauDistance,
  expandSearchTerms,
} from './searchEngine';
import { sanitizeSearchQuery } from './safeBrowser';

const officialCatalog = catalogJson as CatalogData;

test('official catalog ships with 12 agents and dynamic metrics', () => {
  const metrics = computeCatalogMetrics(officialCatalog);
  assert.equal(metrics.totalAgents, 12);
  assert.equal(metrics.premiumCount, 10);
  assert.equal(metrics.copilotChatCount, 2);
  assert.equal(metrics.totalPrompts, 139);
  assert.equal(metrics.licenseTierCount, 2);
  assert.equal(metrics.languageCount, 3);

  const titleIds = new Set<string>();
  let teamsCount = 0;
  let m365Count = 0;

  for (const agent of officialCatalog.agents) {
    assert.ok(agent.samplePrompts.es.length >= 2, `${agent.id} needs ES samplePrompts`);
    assert.ok(agent.samplePrompts.en.length >= 2, `${agent.id} needs EN samplePrompts`);
    assert.ok(agent.samplePrompts.de.length >= 2, `${agent.id} needs DE samplePrompts`);
    assert.ok(agent.keywords.length >= 4, `${agent.id} needs search keywords`);
    assert.equal(hasUntrimmedWhitespace(agent.url), false, `${agent.id} URL must not have leading/trailing whitespace`);
    assert.equal(isValidHttpsUrl(agent.url), true, `${agent.id} URL must be https://`);
    assert.equal(isApprovedCorporateUrl(agent.url), true, `${agent.id} URL must be on approved corporate host`);
    const expectedLauncher = inferLauncherType(agent.url);
    assert.equal(agent.launcherType, expectedLauncher, `${agent.id} launcherType must match URL hostname`);
    if (expectedLauncher === 'teams') teamsCount += 1;
    else m365Count += 1;
    const titleId = extractTitleId(agent.url);
    assert.ok(titleId, `${agent.id} must include titleId query param`);
    assert.equal(titleIds.has(titleId), false, `${agent.id} titleId must be unique`);
    titleIds.add(titleId);
  }

  assert.equal(teamsCount, 8);
  assert.equal(m365Count, 4);
  assert.equal(titleIds.size, 12);
});

test('official catalog contains all 139 trilingual prompts with themes and complexities', () => {
  assert.equal(officialCatalog.prompts.length, 139);
  const complexities = new Set<string>();

  for (const prompt of officialCatalog.prompts) {
    assert.ok(prompt.title.es && prompt.title.en && prompt.title.de, `${prompt.id} needs ES/EN/DE titles`);
    assert.ok(prompt.promptText.es && prompt.promptText.en && prompt.promptText.de, `${prompt.id} needs ES/EN/DE promptText`);
    assert.ok(prompt.contextTip.es && prompt.contextTip.en && prompt.contextTip.de, `${prompt.id} needs ES/EN/DE contextTip`);
    assert.ok(prompt.artworkTheme, `${prompt.id} needs artworkTheme`);
    complexities.add(prompt.complexity ?? 'basic');
  }

  assert.equal(complexities.has('basic'), true);
  assert.equal(complexities.has('intermediate'), true);
  assert.equal(complexities.has('advanced'), true);
});

test('deriveDynamicFacets and derivePromptFacets derive exact counts', () => {
  const agentFacets = deriveDynamicFacets(officialCatalog.agents);
  assert.equal(agentFacets.domains.length, 6);
  assert.equal(agentFacets.licenses.length, 2);
  assert.equal(
    agentFacets.domains.reduce((sum, item) => sum + item.count, 0),
    12
  );

  const promptFacets = derivePromptFacets(officialCatalog.prompts);
  assert.equal(promptFacets.domains.length, 7);
  assert.equal(promptFacets.categories.length, 16);
  assert.equal(
    promptFacets.domains.reduce((sum, item) => sum + item.count, 0),
    139
  );
  assert.equal(
    promptFacets.categories.reduce((sum, item) => sum + item.count, 0),
    139
  );
});

test('filterAgents supports intent keyword search and pinned-first sorting', () => {
  const outlookSearch = filterAgents(
    officialCatalog.agents,
    { ...DEFAULT_FILTERS, query: 'outlook' },
    'es'
  );
  assert.equal(outlookSearch.length, 1);
  assert.equal(outlookSearch[0].id, 'monitor-correos-urgentes');

  const sortedWithPin = filterAgents(
    officialCatalog.agents,
    DEFAULT_FILTERS,
    'es',
    ['popeye']
  );
  assert.equal(sortedWithPin[0].id, 'popeye');

  const onlyPinned = filterAgents(
    officialCatalog.agents,
    { ...DEFAULT_FILTERS, onlyPinned: true },
    'es',
    ['popeye', 'grammar']
  );
  assert.equal(onlyPinned.length, 2);
});

test('URL deep-linking parses and serializes agent, governance tab, filters, and stealth admin flag', () => {
  const parsed = parseUrlState('?agent=popeye&domain=knowledge-management&admin=true');
  assert.equal(parsed.agentId, 'popeye');
  assert.equal(parsed.filters.domain, 'knowledge-management');
  assert.equal(parsed.openAdmin, true);

  const studioParsed = parseUrlState('?page=studio');
  assert.equal(studioParsed.openAdmin, true);

  const govParsed = parseUrlState('?tab=governance');
  assert.equal(govParsed.tab, 'governance');

  const built = buildUrlSearch({
    agentId: 'analista-fx-compras',
    tab: 'agents',
    filters: { ...DEFAULT_FILTERS, query: 'FX' },
  });
  assert.equal(built, '?agent=analista-fx-compras&q=FX');

  assert.equal(
    buildUrlSearch({ agentId: null, tab: 'governance', filters: DEFAULT_FILTERS }),
    '?tab=governance'
  );

  assert.equal(
    buildUrlSearch({
      agentId: null,
      tab: 'agents',
      filters: DEFAULT_FILTERS,
      studioOpen: true,
    }),
    '?page=studio'
  );
});

test('inferLauncherType distinguishes Microsoft Teams vs M365 Copilot links', () => {
  assert.equal(
    inferLauncherType('https://teams.microsoft.com/l/app/123'),
    'teams'
  );
  assert.equal(
    inferLauncherType('https://m365.cloud.microsoft:443/chat/?titleId=T_123'),
    'm365'
  );
});

test('filterPrompts filters by query, domain, complexity, license, and category', () => {
  const costPrompts = filterPrompts(
    officialCatalog.prompts,
    'Aluminum',
    'cost-analysis',
    'en',
    'advanced',
    'Copilot Chat'
  );
  assert.equal(costPrompts.length, 1);
  assert.equal(costPrompts[0].code, 'PR-106');

  const governancePrompts = filterPrompts(
    officialCatalog.prompts,
    '',
    'all',
    'es',
    'all',
    'all',
    'Órganos de Gobierno'
  );
  assert.equal(governancePrompts.length, 1);
  assert.equal(governancePrompts[0].code, 'PR-035');

  const chatPrompts = filterPrompts(
    officialCatalog.prompts,
    '',
    'all',
    'es',
    'all',
    'Copilot Chat'
  );
  assert.equal(chatPrompts.length, 69);

  const premiumPrompts = filterPrompts(
    officialCatalog.prompts,
    '',
    'all',
    'es',
    'all',
    'Copilot 365 (Premium)'
  );
  assert.equal(premiumPrompts.length, 70);
});

test('splitPromptVariables highlights both square brackets and angle bracket placeholders', () => {
  const bracketSegs = splitPromptVariables('Analiza [Proveedor] para [Pieza].');
  assert.equal(bracketSegs.filter((s) => s.isVariable).length, 2);

  const angleSegs = splitPromptVariables('Analiza <nombre_de_archivo.pdf> para [Proveedor].');
  const vars = angleSegs.filter((s) => s.isVariable).map((s) => s.text);
  assert.deepEqual(vars, ['<nombre_de_archivo.pdf>', '[Proveedor]']);
});

test('security hardening blocks javascript:, data:, and http: URLs across imports and localStorage', () => {
  assert.equal(isValidHttpsUrl('https://m365.cloud.microsoft:443/chat/'), true);
  assert.equal(isValidHttpsUrl('http://insecure.example.com'), false);
  assert.equal(isValidHttpsUrl('javascript:alert(1)'), false);
  assert.equal(isValidHttpsUrl('data:text/html,<script>alert(1)</script>'), false);

  assert.equal(sanitizeHttpsUrl('javascript:alert(1)'), DEFAULT_M365_CHAT_URL);
  assert.equal(sanitizeHttpsUrl('http://evil.com'), DEFAULT_M365_CHAT_URL);

  assert.equal(isSafeImageUrl('/agents/popeye.png'), true);
  assert.equal(isSafeImageUrl('https://vw.com.mx/banner.png'), true);
  assert.equal(isSafeImageUrl('data:image/svg+xml,<svg/>'), false);
  assert.equal(isSafeImageUrl('/agents/../etc/passwd'), false);

  const importedMalicious = parseCatalogImport(
    JSON.stringify({
      id: 'malicious-test',
      title: { es: 'Test Bot', en: 'Test Bot', de: 'Test Bot' },
      shortDescription: 'Desc',
      url: 'javascript:alert(document.cookie)',
      imageUrl: 'data:text/html,<script>alert(1)</script>',
      license: 'Copilot Chat',
    }),
    officialCatalog
  );
  assert.equal(importedMalicious.ok, true);
  if (importedMalicious.ok) {
    const added = importedMalicious.catalog.agents.find((a) => a.id === 'malicious-test');
    assert.equal(added?.url, DEFAULT_M365_CHAT_URL);
    assert.equal(added?.imageUrl, '/agents/malicious-test.png');
  }

  const sanitizedStorage = sanitizeCatalogData(
    {
      version: '2026.99',
      updatedAt: '2026-12-09',
      agents: [
        {
          id: 'craft-bot',
          title: 'Craft Bot',
          shortDescription: 'Crafted localStorage entry',
          url: 'http://phishing.example.com',
          imageUrl: 'javascript:alert(1)',
        },
      ],
    },
    officialCatalog
  );
  assert.ok(sanitizedStorage);
  assert.equal(sanitizedStorage?.agents[0].url, DEFAULT_M365_CHAT_URL);
  assert.equal(sanitizedStorage?.agents[0].imageUrl, '/agents/craft-bot.png');
});

test('deriveOwnerDirectory and parseCsvRows handle owners and multiline CSV safely', () => {
  const owners = deriveOwnerDirectory(officialCatalog.agents);
  assert.ok(owners.length >= 2);

  const rows = parseCsvRows(`Title,Prompt\n"Test, 1","Line 1,\nLine 2"`);
  assert.equal(rows[1][0], 'Test, 1');
});

test('normalizePromptComplexity and CSV prompt import support ES/EN/DE complexity tiers', () => {
  assert.equal(normalizePromptComplexity('Básico'), 'basic');
  assert.equal(normalizePromptComplexity('Intermedio'), 'intermediate');
  assert.equal(normalizePromptComplexity('Avanzado'), 'advanced');
  assert.equal(normalizePromptComplexity('Fortgeschritten'), 'intermediate');
  assert.equal(normalizePromptComplexity('Experte'), 'advanced');

  const csvImport = parseCatalogImport(
    `Title,Prompt,Complexity,License\n"RFP Audit","Audit [Supplier] quote",Avanzado,Copilot 365 (Premium)`,
    officialCatalog
  );
  assert.equal(csvImport.ok, true);
  if (csvImport.ok) {
    const importedPrompt = csvImport.catalog.prompts[csvImport.catalog.prompts.length - 1];
    assert.equal(importedPrompt.complexity, 'advanced');
    assert.equal(importedPrompt.recommendedTool, 'Copilot 365 (Premium)');
  }
});

test('resolvePublicAssetUrl adapts asset paths for GitHub Pages relative and subpath bases', () => {
  assert.equal(
    resolvePublicAssetUrl('/assets/aistudio/Icono_App_512_8c3cfe68.png', './'),
    './assets/aistudio/Icono_App_512_8c3cfe68.png'
  );
  assert.equal(
    resolvePublicAssetUrl('/agents/popeye.png', '/procurement-agent-hub/'),
    '/procurement-agent-hub/agents/popeye.png'
  );
  assert.equal(
    resolvePublicAssetUrl('https://cdn.example.com/banner.png', './'),
    'https://cdn.example.com/banner.png'
  );
});

test('corporate host allowlist blocks unapproved HTTPS domains while permitting M365, Teams, Copilot, and *.vw.com.mx', () => {
  assert.equal(isApprovedCorporateHost('m365.cloud.microsoft'), true);
  assert.equal(isApprovedCorporateHost('teams.microsoft.com'), true);
  assert.equal(isApprovedCorporateHost('copilot.microsoft.com'), true);
  assert.equal(isApprovedCorporateHost('portal.vw.com.mx'), true);
  assert.equal(isApprovedCorporateHost('vw.com.mx'), true);
  assert.equal(isApprovedCorporateHost('evil.example.com'), false);
  assert.equal(isApprovedCorporateHost('vw.com.mx.attacker.tld'), false);

  assert.equal(isApprovedCorporateUrl('https://m365.cloud.microsoft:443/chat/?titleId=T_1'), true);
  assert.equal(isApprovedCorporateUrl('https://untrusted.example.com/agent'), false);

  const rejected = validateAgentLaunchUrl('https://untrusted.example.com/agent');
  assert.equal(rejected.valid, true);
  assert.equal(rejected.approved, false);
  assert.equal(rejected.reason, 'unapproved-host');
  assert.equal(rejected.normalizedUrl, DEFAULT_M365_CHAT_URL);

  assert.equal(
    sanitizeCorporateAgentUrl('https://untrusted.example.com/agent'),
    DEFAULT_M365_CHAT_URL
  );
  assert.equal(
    sanitizeCorporateAgentUrl('https://teams.microsoft.com/l/app/123'),
    'https://teams.microsoft.com/l/app/123'
  );
});

test('extractPromptVariables and populatePromptVariables replace placeholders cleanly without losing unmatched ones', () => {
  const template = 'Compara [Proveedor] y [Proveedor] para <archivo.pdf> con monto [Monto].';
  assert.deepEqual(extractPromptVariables(template), [
    '[Proveedor]',
    '<archivo.pdf>',
    '[Monto]',
  ]);

  const populated = populatePromptVariables(template, {
    '[Proveedor]': 'Bosch México',
    '<archivo.pdf>': 'RFQ_2026.pdf',
  });
  assert.equal(
    populated,
    'Compara Bosch México y Bosch México para RFQ_2026.pdf con monto [Monto].'
  );
});

test('purchasing role tracks filter both agents and prompts and roundtrip through URL query state', () => {
  const costAgents = filterAgents(
    officialCatalog.agents,
    { ...DEFAULT_FILTERS, track: 'cost-fx' },
    'es'
  );
  assert.ok(costAgents.some((a) => a.id === 'analista-fx-compras'));
  assert.equal(
    matchesPurchasingTrack(
      officialCatalog.agents.find((a) => a.id === 'popeye')!,
      'series-sourcing'
    ),
    true
  );

  const fxPrompts = filterPrompts(
    officialCatalog.prompts,
    '',
    'all',
    'es',
    'all',
    'all',
    'all',
    'cost-fx'
  );
  assert.ok(fxPrompts.length > 0 && fxPrompts.length < officialCatalog.prompts.length);

  const parsedTrack = parseUrlState('?track=cost-fx&domain=cost-analysis');
  assert.equal(parsedTrack.filters.track, 'cost-fx');
  assert.equal(
    buildUrlSearch({
      agentId: null,
      tab: 'agents',
      filters: { ...DEFAULT_FILTERS, track: 'spare-parts-aftersales' },
    }),
    '?track=spare-parts-aftersales'
  );
});

test('URL policy rejects vbscript:, protocol-relative //, control chars, and enforces host precedence', () => {
  assert.equal(isValidHttpsUrl('vbscript:msgbox(1)'), false);
  assert.equal(isValidHttpsUrl('//evil.com/phish'), false);
  assert.equal(isValidHttpsUrl('https://m365.cloud.microsoft/chat/\n'), true);
  assert.equal(isValidHttpsUrl('https://m365.cloud.microsoft/chat/\u0007'), false);

  assert.equal(
    inferLauncherType('https://teams.microsoft.com/l/app/123', 'm365'),
    'teams'
  );
  assert.equal(
    inferLauncherType('https://m365.cloud.microsoft/chat/?titleId=T_1', 'teams'),
    'm365'
  );

  const popeye = officialCatalog.agents.find((a) => a.id === 'popeye')!;
  const grammar = officialCatalog.agents.find((a) => a.id === 'grammar')!;
  const monitor = officialCatalog.agents.find((a) => a.id === 'monitor-correos-urgentes')!;
  assert.equal(hasSharedTeamsAppContext(popeye.url), true);
  assert.equal(hasSharedTeamsAppContext(grammar.url), true);
  assert.equal(hasSharedTeamsAppContext(monitor.url), false);
});

test('launcher filter, facets, and prompt deep-links work end-to-end', () => {
  const facets = deriveDynamicFacets(officialCatalog.agents);
  assert.deepEqual(
    facets.launchers.sort((a, b) => a.key.localeCompare(b.key)),
    [
      { key: 'm365', count: 4 },
      { key: 'teams', count: 8 },
    ]
  );

  const teamsAgents = filterAgents(
    officialCatalog.agents,
    { ...DEFAULT_FILTERS, launcher: 'teams' },
    'es'
  );
  assert.equal(teamsAgents.length, 8);

  const m365Agents = filterAgents(
    officialCatalog.agents,
    { ...DEFAULT_FILTERS, launcher: 'm365' },
    'es'
  );
  assert.equal(m365Agents.length, 4);

  const parsedLauncher = parseUrlState('?launcher=teams');
  assert.equal(parsedLauncher.filters.launcher, 'teams');
  assert.equal(
    buildUrlSearch({
      agentId: null,
      tab: 'agents',
      filters: { ...DEFAULT_FILTERS, launcher: 'teams' },
    }),
    '?launcher=teams'
  );

  const parsedPromptDeepLink = parseUrlState('?tab=prompts&prompt=PR-001');
  assert.equal(parsedPromptDeepLink.tab, 'prompts');
  assert.equal(parsedPromptDeepLink.promptId, 'PR-001');

  const barePromptDeepLink = parseUrlState('?prompt=prompt-001');
  assert.equal(barePromptDeepLink.tab, 'prompts');
  assert.equal(barePromptDeepLink.promptId, 'prompt-001');

  assert.equal(
    buildUrlSearch({
      agentId: null,
      promptId: 'PR-001',
      tab: 'prompts',
      filters: DEFAULT_FILTERS,
    }),
    '?tab=prompts&prompt=PR-001'
  );
});

test('filterPrompts supports pinned-first ordering and onlyPinned filtering', () => {
  const pinnedIds = ['prompt-005', 'prompt-001'];
  const ordered = filterPrompts(
    officialCatalog.prompts,
    '',
    'all',
    'es',
    'all',
    'all',
    'all',
    'all',
    false,
    pinnedIds
  );
  assert.equal(ordered.length, 139);
  assert.ok(pinnedIds.includes(ordered[0].id));
  assert.ok(pinnedIds.includes(ordered[1].id));

  const onlyPinned = filterPrompts(
    officialCatalog.prompts,
    '',
    'all',
    'es',
    'all',
    'all',
    'all',
    'all',
    true,
    pinnedIds
  );
  assert.equal(onlyPinned.length, 2);
});

test('recommendAgentForPrompt routes FX, minutes, Excel, and governance prompts to official agents', () => {
  const makePrompt = (titleEs: string, promptEs: string, domainKey: typeof officialCatalog.prompts[0]['domainKey']) => ({
    ...officialCatalog.prompts[0],
    title: { es: titleEs, en: titleEs, de: titleEs },
    promptText: { es: promptEs, en: promptEs, de: promptEs },
    categoryRaw: 'General',
    category: { es: 'General', en: 'General', de: 'Allgemein' },
    contextTip: { es: '', en: '', de: '' },
    domainKey,
  });

  assert.equal(
    recommendAgentForPrompt(
      makePrompt('Análisis de tipo de cambio', 'Evalúa impacto FX USD/MXN', 'cost-analysis'),
      officialCatalog.agents
    )?.id,
    'analista-fx-compras'
  );
  assert.equal(
    recommendAgentForPrompt(
      makePrompt('Minuta de reunión', 'Resume la transcripción de Teams', 'productivity-collaboration'),
      officialCatalog.agents
    )?.id,
    'transcripciones'
  );
  assert.equal(
    recommendAgentForPrompt(
      makePrompt('Tabla dinámica Excel', 'Genera fórmula XLOOKUP y pivot en Excel', 'data-infrastructure'),
      officialCatalog.agents
    )?.id,
    'constructor-tablas-excel'
  );
  assert.equal(
    recommendAgentForPrompt(
      makePrompt('Lineamiento POP', 'Consulta política de órganos de gobierno', 'knowledge-management'),
      officialCatalog.agents
    )?.id,
    'popeye'
  );
});

test('storage sanitization helpers strip invalid, non-string, and oversized entries', () => {
  const cleanedIds = sanitizeStoredStringArray([
    ' popeye ',
    'popeye',
    '',
    123,
    null,
    'x'.repeat(200),
    'grammar',
  ]);
  assert.deepEqual(cleanedIds, ['popeye', 'grammar']);
  assert.deepEqual(sanitizeStoredStringArray({ bad: true }), []);

  const cleanedVars = sanitizeSessionVariablesMap({
    '[Proveedor]': 'Bosch',
    '': 'empty-key',
    badNum: 42,
    '[Long]': 'a'.repeat(700),
  });
  assert.equal(cleanedVars['[Proveedor]'], 'Bosch');
  assert.equal(cleanedVars[''], undefined);
  assert.equal(cleanedVars['badNum'], undefined);
  assert.equal(cleanedVars['[Long]'].length, 500);
});

test('sanitizeRecentItems and upsertRecentItem deduplicate, cap at 4, and reject malformed storage payloads', () => {
  const sanitized = sanitizeRecentItems([
    { type: 'agent', id: 'popeye', timestamp: 100 },
    { type: 'agent', id: 'popeye', timestamp: 200 },
    { type: 'evil', id: 'bad', timestamp: 300 },
    { type: 'prompt', id: 'prompt-001', timestamp: 400 },
    { type: 'prompt', id: '', timestamp: 500 },
    { type: 'agent', id: 'grammar', timestamp: -5 },
    'invalid',
  ]);
  assert.equal(sanitized.length, 2);
  assert.equal(sanitized[0].id, 'prompt-001');
  assert.equal(sanitized[1].id, 'popeye');

  let list = upsertRecentItem(sanitized, { type: 'agent', id: 'grammar', timestamp: 500 });
  list = upsertRecentItem(list, { type: 'agent', id: 'transcripciones', timestamp: 600 });
  list = upsertRecentItem(list, { type: 'prompt', id: 'prompt-002', timestamp: 700 });
  assert.equal(list.length, 4);
  assert.equal(list[0].id, 'prompt-002');
});

test('searchCatalogGlobally searches both agents and prompts and ranks exact codes first', () => {
  const byPromptCode = searchCatalogGlobally(
    'PR-001',
    officialCatalog.agents,
    officialCatalog.prompts,
    'es'
  );
  assert.equal(byPromptCode.prompts[0]?.code, 'PR-001');

  const byFx = searchCatalogGlobally(
    'FX',
    officialCatalog.agents,
    officialCatalog.prompts,
    'es'
  );
  assert.ok(byFx.agents.some((a) => a.id === 'analista-fx-compras'));

  const byExcel = searchCatalogGlobally(
    'Excel',
    officialCatalog.agents,
    officialCatalog.prompts,
    'es'
  );
  assert.ok(byExcel.agents.some((a) => a.id === 'constructor-tablas-excel'));
  assert.ok(byExcel.prompts.length > 0);
});

test('getRelatedPromptsForAgent and buildPromptShareUrl provide bidirectional prompt links', () => {
  for (const agent of officialCatalog.agents) {
    const related = getRelatedPromptsForAgent(
      agent,
      officialCatalog.prompts,
      officialCatalog.agents,
      4
    );
    assert.ok(related.length >= 1, `${agent.id} should map to related official prompts`);
  }

  const shareUrl = buildPromptShareUrl(
    officialCatalog.prompts[0],
    'https://vw.github.io/hub/'
  );
  assert.equal(
    shareUrl,
    `https://vw.github.io/hub/?tab=prompts&prompt=${encodeURIComponent(officialCatalog.prompts[0].code || officialCatalog.prompts[0].id)}`
  );
});

test('recommendForGuidedHelper enforces strict Copilot Chat license compatibility', () => {
  const chatFx = recommendForGuidedHelper(
    'fx-cost',
    'Copilot Chat',
    officialCatalog.agents,
    officialCatalog.prompts
  );
  assert.equal(chatFx.compatibleAgents.length, 0);
  assert.ok(chatFx.premiumOnlyAgents.length > 0);
  assert.ok(chatFx.starterPrompts.length > 0);
  assert.ok(
    chatFx.starterPrompts.every((p) => p.recommendedTool === 'Copilot Chat'),
    'Copilot Chat mode must only return Copilot Chat starter prompts'
  );

  const chatMeetings = recommendForGuidedHelper(
    'meetings-decks',
    'Copilot Chat',
    officialCatalog.agents,
    officialCatalog.prompts
  );
  assert.ok(chatMeetings.compatibleAgents.some((a) => a.id === 'transcripciones'));
  assert.ok(
    chatMeetings.compatibleAgents.every((a) => a.license === 'Copilot Chat')
  );

  const premiumFx = recommendForGuidedHelper(
    'fx-cost',
    'Copilot 365 (Premium)',
    officialCatalog.agents,
    officialCatalog.prompts
  );
  assert.ok(premiumFx.compatibleAgents.some((a) => a.id === 'analista-fx-compras'));
  assert.equal(premiumFx.premiumOnlyAgents.length, 0);
});

test('modular agents.json and lazy prompts.json stay strictly in sync with catalog.json', () => {
  const agentsFile = agentsJson as AgentsCatalogFile;
  const promptsFile = promptsJson as PromptsCatalogFile;

  assert.equal(agentsFile.agents.length, 12);
  assert.equal(agentsFile.promptCount, 139);
  assert.equal(promptsFile.prompts.length, 139);
  assert.deepEqual(agentsFile.agents, officialCatalog.agents);
  assert.deepEqual(promptsFile.prompts, officialCatalog.prompts);

  const preLazyMetrics = computeCatalogMetrics(
    {
      version: agentsFile.version,
      updatedAt: agentsFile.updatedAt,
      agents: agentsFile.agents,
      prompts: [],
    },
    agentsFile.promptCount
  );
  assert.equal(preLazyMetrics.totalAgents, 12);
  assert.equal(preLazyMetrics.totalPrompts, 139);
});

test('inspectAgentUrl extracts Teams/M365 context and rejects unsafe or unapproved URLs', () => {
  const teamsUrl =
    'https://teams.microsoft.com/l/app/?source=app-details-dialog&sharedAppResource=TaosSharedApp&titleId=T_a2969d09-18d7-ba0b-aeba-9b2b54f31d6c&threadId=19%3Aabc%40unq.gbl.spaces';
  const teamsInfo = inspectAgentUrl(teamsUrl);
  assert.equal(teamsInfo.valid, true);
  assert.equal(teamsInfo.approved, true);
  assert.equal(teamsInfo.launcherType, 'teams');
  assert.equal(teamsInfo.host, 'teams.microsoft.com');
  assert.equal(teamsInfo.titleId, 'T_a2969d09-18d7-ba0b-aeba-9b2b54f31d6c');
  assert.equal(teamsInfo.sharedAppResource, 'TaosSharedApp');
  assert.equal(teamsInfo.hasThreadId, true);

  const m365Info = inspectAgentUrl(
    'https://m365.cloud.microsoft/chat/?titleId=T_5ace9ba2-3954-402d-0554-6ace1e164793&source=embedded-builder'
  );
  assert.equal(m365Info.valid, true);
  assert.equal(m365Info.approved, true);
  assert.equal(m365Info.launcherType, 'm365');
  assert.equal(m365Info.titleId, 'T_5ace9ba2-3954-402d-0554-6ace1e164793');
  assert.equal(m365Info.sharedAppResource, null);
  assert.equal(m365Info.hasThreadId, false);

  const insecureInfo = inspectAgentUrl('http://teams.microsoft.com/l/app/123');
  assert.equal(insecureInfo.valid, false);
  assert.equal(insecureInfo.approved, false);

  const jsInfo = inspectAgentUrl('javascript:alert(1)');
  assert.equal(jsInfo.valid, false);
  assert.equal(jsInfo.approved, false);

  const unapprovedHost = inspectAgentUrl('https://evil.example.com/chat/?titleId=T_999');
  assert.equal(unapprovedHost.valid, true);
  assert.equal(unapprovedHost.approved, false);
  assert.equal(unapprovedHost.reason, 'unapproved-host');
});

test('VW Procurement synonym expansion and bounded typo search match agents and prompts across ES/EN/DE', () => {
  const expandedFx = expandSearchTerms('tipo de cambio');
  assert.ok(expandedFx.includes('fx'));
  assert.ok(expandedFx.includes('wechselkurs'));

  assert.equal(boundedDamerauDistance('factura', 'factrua', 1), 1);
  assert.equal(boundedDamerauDistance('fx', 'completelydifferent', 1), 2);

  // Synonym: "factura bloqueada" -> Ejecutivos CxP
  const blockedInvoiceAgents = filterAgents(
    officialCatalog.agents,
    { ...DEFAULT_FILTERS, query: 'factura bloqueada' },
    'es'
  );
  assert.ok(blockedInvoiceAgents.some((a) => a.id === 'ejecutivos-cxp'));

  // German synonym: "Wechselkurs" -> Analista FX Compras
  const germanFxAgents = filterAgents(
    officialCatalog.agents,
    { ...DEFAULT_FILTERS, query: 'Wechselkurs' },
    'de'
  );
  assert.ok(germanFxAgents.some((a) => a.id === 'analista-fx-compras'));

  // Bounded typo: "excle" -> Constructor de Tablas Excel
  const typoExcel = filterAgents(
    officialCatalog.agents,
    { ...DEFAULT_FILTERS, query: 'excle' },
    'es'
  );
  assert.ok(typoExcel.some((a) => a.id === 'constructor-tablas-excel'));

  // Global search synonym: "incoterms" & typo "cotisacion"
  const globalIncoterms = searchCatalogGlobally(
    'incoterms',
    officialCatalog.agents,
    officialCatalog.prompts,
    'es'
  );
  assert.ok(globalIncoterms.prompts.length > 0);

  const globalTypo = searchCatalogGlobally(
    'ausschreibung',
    officialCatalog.agents,
    officialCatalog.prompts,
    'de'
  );
  assert.ok(globalTypo.prompts.length > 0);
});

test('sanitizeSearchQuery strips control characters and caps excessive length', () => {
  const dirty = '  RFQ\u0000\u0007 proveedor \n\t' + 'x'.repeat(200);
  const cleaned = sanitizeSearchQuery(dirty);
  assert.equal(cleaned.includes('\u0000'), false);
  assert.equal(cleaned.includes('\u0007'), false);
  assert.equal(cleaned.includes('\n'), false);
  assert.ok(cleaned.startsWith('  RFQ proveedor'));
  assert.ok(cleaned.length <= 140);
});

test('shareable URL kit parses safely, rejects invalid tokens, resolves agents and prompts, and roundtrips', () => {
  const parsedTokens = parseKitParam('AG-09, PR-035, <script>, javascript:alert(1), ag-09, bad!!');
  assert.deepEqual(parsedTokens, ['AG-09', 'PR-035']);

  assert.equal(kitHasPromptReferences(['AG-09'], officialCatalog.agents), false);
  assert.equal(kitHasPromptReferences(['AG-09', 'PR-035'], officialCatalog.agents), true);

  const resolved = resolveKitTokens(
    ['AG-09', 'PR-035', 'UNKNOWN-999'],
    officialCatalog.agents,
    officialCatalog.prompts
  );
  assert.equal(resolved.agents.length, 1);
  assert.equal(resolved.agents[0].code, 'AG-09');
  assert.equal(resolved.prompts.length, 1);
  assert.equal(resolved.prompts[0].code, 'PR-035');
  assert.equal(resolved.missingCount, 1);

  const kitUrl = buildKitShareUrl(
    ['analista-fx-compras'],
    ['prompt-035'],
    officialCatalog.agents,
    officialCatalog.prompts,
    'https://vw.github.io/hub/'
  );
  assert.equal(kitUrl, 'https://vw.github.io/hub/?kit=AG-09,PR-035');

  const urlParsed = parseUrlState('?kit=AG-09,PR-035&q=fx');
  assert.deepEqual(urlParsed.kit, ['AG-09', 'PR-035']);
  assert.equal(urlParsed.filters.query, 'fx');
  assert.equal(
    buildUrlSearch({
      agentId: null,
      tab: 'agents',
      filters: urlParsed.filters,
      kit: urlParsed.kit,
    }),
    '?q=fx&kit=AG-09%2CPR-035'
  );

  // Kit ID filtering in filterAgents and filterPrompts
  const kitAgents = filterAgents(
    officialCatalog.agents,
    DEFAULT_FILTERS,
    'es',
    [],
    'all',
    ['analista-fx-compras']
  );
  assert.equal(kitAgents.length, 1);
  assert.equal(kitAgents[0].id, 'analista-fx-compras');
});

test('My License mode prioritizes Copilot Chat assets and provides ready-to-copy Copilot Chat alternatives for Premium agents', () => {
  assert.equal(sanitizeLicenseProfile('Copilot Chat'), 'Copilot Chat');
  assert.equal(sanitizeLicenseProfile('Copilot 365 (Premium)'), 'Copilot 365 (Premium)');
  assert.equal(sanitizeLicenseProfile('invalid-value'), 'all');

  const prioritized = filterAgents(
    officialCatalog.agents,
    DEFAULT_FILTERS,
    'es',
    [],
    'Copilot Chat'
  );
  assert.equal(prioritized[0].license, 'Copilot Chat');
  assert.equal(prioritized[1].license, 'Copilot Chat');
  assert.equal(prioritized.length, 12);

  for (const agent of officialCatalog.agents) {
    // Fallback mode (before prompts.json lazy-loads)
    const fallbackAlt = getCopilotChatAlternativeForAgent(agent, [], officialCatalog.agents, 'es');
    assert.ok(fallbackAlt.promptText.trim().length > 15, `${agent.id} needs fallback Chat prompt`);

    // Full catalog mode (with 139 prompts)
    const catalogAlt = getCopilotChatAlternativeForAgent(
      agent,
      officialCatalog.prompts,
      officialCatalog.agents,
      'es'
    );
    assert.ok(catalogAlt.promptText.trim().length > 15, `${agent.id} needs catalog Chat prompt`);
    if (catalogAlt.sourcePrompt) {
      assert.equal(catalogAlt.sourcePrompt.recommendedTool, 'Copilot Chat');
    }
  }
});

test('deepFreeze locks catalog structures recursively against runtime mutation', () => {
  const sample = deepFreeze({
    version: '1.0',
    agents: [{ id: 'a1', tags: ['fx', 'bom'] }],
  });
  assert.equal(Object.isFrozen(sample), true);
  assert.equal(Object.isFrozen(sample.agents), true);
  assert.equal(Object.isFrozen(sample.agents[0]), true);
  assert.equal(Object.isFrozen(sample.agents[0].tags), true);
});






