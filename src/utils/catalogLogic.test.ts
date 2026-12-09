import test from 'node:test';
import assert from 'node:assert/strict';
import catalogJson from '../data/catalog.json' with { type: 'json' };
import { CatalogData } from '../types/catalog';
import {
  buildUrlSearch,
  computeCatalogMetrics,
  DEFAULT_FILTERS,
  DEFAULT_M365_CHAT_URL,
  deriveDynamicFacets,
  deriveOwnerDirectory,
  derivePromptFacets,
  extractPromptVariables,
  filterAgents,
  filterPrompts,
  inferLauncherType,
  isApprovedCorporateHost,
  isApprovedCorporateUrl,
  isSafeImageUrl,
  isValidHttpsUrl,
  matchesPurchasingTrack,
  normalizePromptComplexity,
  parseCatalogImport,
  parseCsvRows,
  parseUrlState,
  populatePromptVariables,
  resolvePublicAssetUrl,
  sanitizeCatalogData,
  sanitizeCorporateAgentUrl,
  sanitizeHttpsUrl,
  splitPromptVariables,
  validateAgentLaunchUrl,
} from './catalogLogic';

const officialCatalog = catalogJson as CatalogData;

test('official catalog ships with 12 agents and dynamic metrics', () => {
  const metrics = computeCatalogMetrics(officialCatalog);
  assert.equal(metrics.totalAgents, 12);
  assert.equal(metrics.premiumCount, 10);
  assert.equal(metrics.copilotChatCount, 2);
  assert.equal(metrics.totalPrompts, 139);
  assert.equal(metrics.licenseTierCount, 2);
  assert.equal(metrics.languageCount, 3);

  for (const agent of officialCatalog.agents) {
    assert.ok(agent.samplePrompts.es.length >= 2, `${agent.id} needs ES samplePrompts`);
    assert.ok(agent.samplePrompts.en.length >= 2, `${agent.id} needs EN samplePrompts`);
    assert.ok(agent.samplePrompts.de.length >= 2, `${agent.id} needs DE samplePrompts`);
    assert.ok(agent.keywords.length >= 4, `${agent.id} needs search keywords`);
    assert.equal(isValidHttpsUrl(agent.url), true, `${agent.id} URL must be https://`);
    assert.equal(agent.launcherType, 'm365');
  }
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


