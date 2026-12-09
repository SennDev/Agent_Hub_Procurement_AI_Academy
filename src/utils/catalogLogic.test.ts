import test from 'node:test';
import assert from 'node:assert/strict';
import catalogJson from '../data/catalog.json' with { type: 'json' };
import { CatalogData } from '../types/catalog';
import {
  buildUrlSearch,
  computeCatalogMetrics,
  DEFAULT_FILTERS,
  deriveDynamicFacets,
  deriveOwnerDirectory,
  filterAgents,
  filterPrompts,
  inferLauncherType,
  parseCatalogImport,
  parseCsvRows,
  parseUrlState,
  splitPromptVariables,
} from './catalogLogic';

const officialCatalog = catalogJson as CatalogData;

test('official catalog ships with 12 agents, samplePrompts, launcherType, and keywords', () => {
  const metrics = computeCatalogMetrics(officialCatalog);
  assert.equal(metrics.totalAgents, 12);
  assert.equal(metrics.premiumCount, 10);
  assert.equal(metrics.copilotChatCount, 2);

  for (const agent of officialCatalog.agents) {
    assert.ok(agent.samplePrompts.es.length >= 2, `${agent.id} needs ES samplePrompts`);
    assert.ok(agent.samplePrompts.en.length >= 2, `${agent.id} needs EN samplePrompts`);
    assert.ok(agent.samplePrompts.de.length >= 2, `${agent.id} needs DE samplePrompts`);
    assert.ok(agent.keywords.length >= 4, `${agent.id} needs search keywords`);
    assert.equal(agent.launcherType, 'm365');
  }
});

test('deriveDynamicFacets derives exact counts from catalog.json', () => {
  const facets = deriveDynamicFacets(officialCatalog.agents);
  assert.equal(facets.domains.length, 6);
  assert.equal(facets.licenses.length, 2);
  assert.equal(
    facets.domains.reduce((sum, item) => sum + item.count, 0),
    12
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

test('filterPrompts, splitPromptVariables, deriveOwnerDirectory, and parseCatalogImport behave cleanly', () => {
  const marketPrompts = filterPrompts(
    officialCatalog.prompts,
    'BATNA',
    'market-intelligence',
    'en',
    'strategic'
  );
  assert.equal(marketPrompts.length, 1);

  const quickPrompts = filterPrompts(officialCatalog.prompts, '', 'all', 'es', 'quick');
  assert.equal(quickPrompts.length, 2);

  const segments = splitPromptVariables('Analiza [Proveedor] para [Pieza].');
  assert.equal(segments.filter((s) => s.isVariable).length, 2);

  const owners = deriveOwnerDirectory(officialCatalog.agents);
  assert.ok(owners.length >= 2);

  const rows = parseCsvRows(`Title,Prompt\n"Test, 1","Line 1,\nLine 2"`);
  assert.equal(rows[1][0], 'Test, 1');

  const imported = parseCatalogImport(
    JSON.stringify({
      id: 'teams-sourcing-bot',
      title: { es: 'Bot Sourcing', en: 'Sourcing Bot', de: 'Sourcing-Bot' },
      shortDescription: 'Ayuda en sourcing',
      url: 'https://teams.microsoft.com/l/chat/0/0',
      license: 'Copilot Chat',
    }),
    officialCatalog
  );
  assert.equal(imported.ok, true);
  if (imported.ok) {
    const added = imported.catalog.agents.find((a) => a.id === 'teams-sourcing-bot');
    assert.equal(added?.launcherType, 'teams');
  }
});
