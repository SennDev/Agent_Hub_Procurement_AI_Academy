import test from 'node:test';
import assert from 'node:assert/strict';
import catalogJson from '../data/catalog.json' with { type: 'json' };
import { CatalogData } from '../types/catalog';
import {
  buildGitHubIssueUrl,
  buildSingleLanguageAgentPayload,
  clearFailedAttempts,
  computeCooldownMs,
  createSaltedHashRecord,
  encodeUtf8Base64,
  getActiveHashSpec,
  getLockoutState,
  isStudioSessionUnlocked,
  lockStudioSession,
  parseAdminHashSpec,
  publishCatalogToGitHub,
  recordFailedAttempt,
  saveLocalSessionHashSpec,
  setStudioSessionUnlocked,
  sha256Hex,
  StorageLike,
  suggestNextAgentCodeAndId,
  suggestNextPromptCodeAndId,
  validateGitHubPublishTarget,
  verifyAdminPassword,
} from './adminAuth';

class MemoryStorage implements StorageLike {
  private map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
}

const officialCatalog = catalogJson as CatalogData;

test('salted SHA-256 admin hash creation and verification validate matching and reject wrong passwords', async () => {
  const saltedRecord = await createSaltedHashRecord('VwProcurement!2026', 'a1b2c3d4e5f6');
  const parsed = parseAdminHashSpec(saltedRecord);
  assert.ok(parsed);
  assert.equal(parsed?.salt, 'a1b2c3d4e5f6');
  assert.equal(parsed?.digest.length, 64);

  assert.equal(await verifyAdminPassword('VwProcurement!2026', saltedRecord), true);
  assert.equal(await verifyAdminPassword('WrongPassphrase', saltedRecord), false);
  assert.equal(await verifyAdminPassword('', saltedRecord), false);

  const plainHex = await sha256Hex('PlainHashTest#9');
  assert.equal(await verifyAdminPassword('PlainHashTest#9', plainHex), true);
  assert.equal(await verifyAdminPassword('Other', plainHex), false);
});

test('progressive rate-limiting enforces 15s / 30s / 60s cooldown after 3 failed attempts and resets on success', () => {
  const storage = new MemoryStorage();
  const t0 = 1_000_000;

  assert.equal(computeCooldownMs(1), 0);
  assert.equal(computeCooldownMs(2), 0);
  assert.equal(computeCooldownMs(3), 15_000);
  assert.equal(computeCooldownMs(4), 30_000);
  assert.equal(computeCooldownMs(5), 60_000);

  let state = recordFailedAttempt(storage, t0);
  assert.equal(state.isLocked, false);
  state = recordFailedAttempt(storage, t0 + 1000);
  assert.equal(state.isLocked, false);
  state = recordFailedAttempt(storage, t0 + 2000);
  assert.equal(state.isLocked, true);
  assert.equal(state.remainingMs, 15_000);

  const midCheck = getLockoutState(storage, t0 + 10_000);
  assert.equal(midCheck.isLocked, true);
  assert.equal(midCheck.remainingMs, 7_000);

  state = recordFailedAttempt(storage, t0 + 20_000);
  assert.equal(state.failedAttempts, 4);
  assert.equal(state.remainingMs, 30_000);

  clearFailedAttempts(storage);
  assert.equal(getLockoutState(storage, t0 + 20_000).isLocked, false);
});

test('studio session unlock state binds to spec fingerprint and supports explicit locking', async () => {
  const storage = new MemoryStorage();
  assert.equal(getActiveHashSpec('', storage).source, 'unconfigured');

  const localSpec = await createSaltedHashRecord('LocalMaintainer99', 'salt9988');
  assert.equal(saveLocalSessionHashSpec(localSpec, storage), true);
  const active = getActiveHashSpec('', storage);
  assert.equal(active.source, 'session-setup');

  assert.equal(isStudioSessionUnlocked(active.spec, storage), false);
  setStudioSessionUnlocked(active.spec, storage);
  assert.equal(isStudioSessionUnlocked(active.spec, storage), true);

  // Changing configured hash invalidates old session unlock automatically
  const newerSpec = await createSaltedHashRecord('AnotherKey123', 'salt7766');
  assert.equal(isStudioSessionUnlocked(newerSpec, storage), false);

  lockStudioSession(storage);
  assert.equal(isStudioSessionUnlocked(active.spec, storage), false);
});

test('suggestNextAgentCodeAndId and suggestNextPromptCodeAndId compute sequential codes dynamically', () => {
  const nextAgent = suggestNextAgentCodeAndId(officialCatalog.agents);
  assert.equal(nextAgent.code, 'AG-13');
  assert.equal(nextAgent.id, 'nuevo-agente-13');

  const nextPrompt = suggestNextPromptCodeAndId(officialCatalog.prompts);
  assert.equal(nextPrompt.code, 'PR-140');
  assert.equal(nextPrompt.id, 'prompt-140');
});

test('validateGitHubPublishTarget rejects path traversal and publishCatalogToGitHub commits safely via REST API mock', async () => {
  assert.equal(
    validateGitHubPublishTarget({
      owner: 'vw-procurement',
      repo: 'agent-hub',
      branch: 'main',
    }).valid,
    true
  );
  assert.equal(
    validateGitHubPublishTarget({
      owner: '../evil',
      repo: 'agent-hub',
      branch: 'main',
    }).valid,
    false
  );
  assert.equal(
    validateGitHubPublishTarget({
      owner: 'vw-procurement',
      repo: 'agent-hub',
      branch: 'main',
      filePath: '.github/workflows/deploy.yml',
    }).valid,
    false
  );

  let putBodyCaptured: Record<string, unknown> | null = null;
  const mockFetch = (async (_url: string | URL | Request, init?: RequestInit) => {
    if (init?.method === 'GET') {
      return new Response(JSON.stringify({ sha: 'abc123sha' }), { status: 200 });
    }
    putBodyCaptured = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>;
    return new Response(
      JSON.stringify({
        commit: {
          sha: 'def456commit',
          html_url: 'https://github.com/vw-procurement/agent-hub/commit/def456commit',
        },
        content: {
          html_url: 'https://github.com/vw-procurement/agent-hub/blob/main/src/data/catalog.json',
        },
      }),
      { status: 200 }
    );
  }) as typeof fetch;

  const result = await publishCatalogToGitHub({
    token: 'github_pat_example_session_only',
    owner: 'vw-procurement',
    repo: 'agent-hub',
    branch: 'main',
    commitMessage: 'feat: add AG-13 contract bot',
    catalog: officialCatalog,
    fetchImpl: mockFetch,
  });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.commitSha, 'def456commit');
  }
  assert.equal(putBodyCaptured?.['sha'], 'abc123sha');
  assert.equal(
    putBodyCaptured?.['content'],
    encodeUtf8Base64(`${JSON.stringify(officialCatalog, null, 2)}\n`)
  );
});

test('buildSingleLanguageAgentPayload generates valid trilingual AgentItem from one language and supports optional overrides', () => {
  const esOnly = buildSingleLanguageAgentPayload({
    baseLang: 'es',
    id: 'nuevo-agente-13',
    code: 'AG-13',
    title: 'Analista de Contratos Marcos',
    shortDescription: 'Revisa cláusulas y vencimientos en segundos.',
    domainKey: 'negotiation-contracts',
    domainLabels: {
      es: 'Negociación y Contratos',
      en: 'Negotiation & Contracts',
      de: 'Verhandlung & Verträge',
    },
    categoryKey: 'understand',
    categoryLabels: {
      es: 'Comprender',
      en: 'Understand',
      de: 'Verstehen',
    },
    license: 'Copilot 365 (Premium)',
    launcherType: 'teams',
    contact: 'Equipo M-BZ',
    url: 'https://teams.microsoft.com/l/app/?titleId=T_contract13',
    artworkTheme: 'popeye-beacon',
    accentColor: 'teal',
  });

  assert.equal(esOnly.id, 'analista-de-contratos-marcos');
  assert.equal(esOnly.code, 'AG-13');
  assert.equal(esOnly.title.es, 'Analista de Contratos Marcos');
  assert.equal(esOnly.title.en, 'Analista de Contratos Marcos');
  assert.equal(esOnly.title.de, 'Analista de Contratos Marcos');
  assert.equal(esOnly.fullDescription.de, 'Revisa cláusulas y vencimientos en segundos.');
  assert.equal(esOnly.samplePrompts.en.length, 1);
  assert.equal(esOnly.imageUrl, '/agents/analista-de-contratos-marcos.png');

  const withOverrides = buildSingleLanguageAgentPayload({
    baseLang: 'en',
    code: 'AG-14',
    title: 'Tooling Cost Estimator',
    shortDescription: 'Benchmarks mold and die quotes.',
    samplePrompt: 'Estimate mold cost for [Part].',
    domainKey: 'cost-analysis',
    domainLabels: {
      es: 'Análisis de Costos y FX',
      en: 'Cost & FX Analysis',
      de: 'Kosten- & FX-Analyse',
    },
    categoryKey: 'create',
    categoryLabels: {
      es: 'Crear',
      en: 'Create',
      de: 'Erstellen',
    },
    license: 'Copilot Chat',
    launcherType: 'm365',
    contact: 'Cost Engineering M-BZ',
    url: 'https://m365.cloud.microsoft/chat/?titleId=T_tooling14',
    artworkTheme: 'fx-analytics',
    accentColor: 'lime',
    translations: {
      es: {
        title: 'Estimador de Herramentales',
        shortDescription: 'Compara cotizaciones de moldes y troqueles.',
      },
      de: {
        title: 'Werkzeugkosten-Kalkulator',
      },
    },
  });

  assert.equal(withOverrides.id, 'tooling-cost-estimator');
  assert.equal(withOverrides.title.en, 'Tooling Cost Estimator');
  assert.equal(withOverrides.title.es, 'Estimador de Herramentales');
  assert.equal(withOverrides.title.de, 'Werkzeugkosten-Kalkulator');
  assert.equal(withOverrides.shortDescription.es, 'Compara cotizaciones de moldes y troqueles.');
  assert.equal(withOverrides.shortDescription.de, 'Benchmarks mold and die quotes.');
});

test('buildGitHubIssueUrl generates valid pre-filled GitHub Issue URLs and rejects invalid owner/repo inputs', () => {
  const agent = officialCatalog.agents[0];
  const issueUrl = buildGitHubIssueUrl({
    owner: 'vw-procurement',
    repo: 'agent-hub',
    agent,
    summary: 'Alta oficial desde Studio',
  });
  assert.ok(issueUrl);
  const parsed = new URL(issueUrl);
  assert.equal(parsed.origin, 'https://github.com');
  assert.equal(parsed.pathname, '/vw-procurement/agent-hub/issues/new');
  assert.equal(parsed.searchParams.get('template'), 'new-agent.yml');
  assert.equal(parsed.searchParams.get('code'), agent.code);
  assert.equal(parsed.searchParams.get('agent_url'), agent.url);
  assert.equal(parsed.searchParams.get('summary'), 'Alta oficial desde Studio');

  assert.equal(
    buildGitHubIssueUrl({
      owner: '../bad-owner',
      repo: 'agent-hub',
      agent,
    }),
    null
  );
  assert.equal(
    buildGitHubIssueUrl({
      owner: 'vw-procurement',
      repo: '',
      agent,
    }),
    null
  );
});

