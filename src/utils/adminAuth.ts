import { AgentItem, CatalogData, PromptItem } from '../types/catalog';

export const STUDIO_SESSION_KEY = 'procurement_ai_academy_studio_session';
export const STUDIO_ATTEMPTS_KEY = 'procurement_ai_academy_studio_attempts';
export const STUDIO_LOCAL_HASH_KEY = 'procurement_ai_academy_local_hash_spec';
export const STUDIO_MAX_FREE_ATTEMPTS = 3;
export const GITHUB_CATALOG_FILE_PATH = 'src/data/catalog.json';

export interface ParsedHashSpec {
  salt: string;
  digest: string;
}

export interface LockoutState {
  failedAttempts: number;
  lockedUntil: number;
  remainingMs: number;
  isLocked: boolean;
}

export interface StudioSessionRecord {
  unlockedAt: number;
  specFingerprint: string;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface GitHubPublishTarget {
  owner: string;
  repo: string;
  branch: string;
  filePath?: string;
}

export type GitHubPublishErrorCode =
  | 'invalid-target'
  | 'missing-token'
  | 'invalid-token'
  | 'permission-denied'
  | 'repo-not-found'
  | 'conflict'
  | 'network-error';

export type GitHubPublishResult =
  | {
      ok: true;
      commitSha: string;
      commitUrl: string;
      fileUrl: string;
    }
  | {
      ok: false;
      code: GitHubPublishErrorCode;
      status?: number;
    };

function getSafeSessionStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return window.sessionStorage;
    }
  } catch {
    // Ignore sandboxed sessionStorage errors
  }
  return null;
}

export async function sha256Hex(input: string): Promise<string> {
  const cryptoApi = globalThis.crypto;
  if (!cryptoApi?.subtle) {
    throw new Error('Web Crypto API subtle.digest is unavailable in this environment.');
  }
  const encoded = new TextEncoder().encode(input);
  const hashBuffer = await cryptoApi.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function constantTimeEqual(a: string, b: string): boolean {
  const normA = a.trim().toLowerCase();
  const normB = b.trim().toLowerCase();
  if (!normA || normA.length !== normB.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < normA.length; i += 1) {
    diff |= normA.charCodeAt(i) ^ normB.charCodeAt(i);
  }
  return diff === 0;
}

export function parseAdminHashSpec(rawSpec: unknown): ParsedHashSpec | null {
  if (typeof rawSpec !== 'string') return null;
  const trimmed = rawSpec.trim();
  if (!trimmed) return null;

  const colonIdx = trimmed.indexOf(':');
  if (colonIdx === -1) {
    if (/^[a-fA-F0-9]{64}$/.test(trimmed)) {
      return { salt: '', digest: trimmed.toLowerCase() };
    }
    return null;
  }

  const salt = trimmed.slice(0, colonIdx).trim();
  const digest = trimmed.slice(colonIdx + 1).trim().toLowerCase();
  if (!salt || !/^[a-zA-Z0-9._-]{4,64}$/.test(salt)) {
    return null;
  }
  if (!/^[a-f0-9]{64}$/.test(digest)) {
    return null;
  }
  return { salt, digest };
}

export function generateRandomSaltHex(byteLength = 12): string {
  const bytes = new Uint8Array(byteLength);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < byteLength; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function createSaltedHashRecord(
  password: string,
  customSalt?: string
): Promise<string> {
  const salt = (customSalt && customSalt.trim()) || generateRandomSaltHex(12);
  const digest = await sha256Hex(`${salt}:${password}`);
  return `${salt}:${digest}`;
}

export async function verifyAdminPassword(
  candidatePassword: string,
  configuredSpec: string
): Promise<boolean> {
  if (typeof candidatePassword !== 'string' || !candidatePassword) {
    return false;
  }
  const parsed = parseAdminHashSpec(configuredSpec);
  if (!parsed) {
    return false;
  }
  const payload = parsed.salt ? `${parsed.salt}:${candidatePassword}` : candidatePassword;
  const computed = await sha256Hex(payload);
  return constantTimeEqual(computed, parsed.digest);
}

export function getSpecFingerprint(spec: string): string {
  const parsed = parseAdminHashSpec(spec);
  if (!parsed) return '';
  return parsed.digest.slice(0, 16);
}

export function computeCooldownMs(failedAttempts: number): number {
  if (failedAttempts < STUDIO_MAX_FREE_ATTEMPTS) return 0;
  if (failedAttempts === 3) return 15_000;
  if (failedAttempts === 4) return 30_000;
  return 60_000;
}

export function getLockoutState(
  storage: StorageLike | null = getSafeSessionStorage(),
  now: number = Date.now()
): LockoutState {
  if (!storage) {
    return { failedAttempts: 0, lockedUntil: 0, remainingMs: 0, isLocked: false };
  }
  try {
    const raw = storage.getItem(STUDIO_ATTEMPTS_KEY);
    if (!raw) {
      return { failedAttempts: 0, lockedUntil: 0, remainingMs: 0, isLocked: false };
    }
    const parsed = JSON.parse(raw) as Partial<{ failedAttempts: number; lockedUntil: number }>;
    const failedAttempts =
      typeof parsed.failedAttempts === 'number' && Number.isFinite(parsed.failedAttempts) && parsed.failedAttempts > 0
        ? Math.floor(parsed.failedAttempts)
        : 0;
    const lockedUntil =
      typeof parsed.lockedUntil === 'number' && Number.isFinite(parsed.lockedUntil) && parsed.lockedUntil > 0
        ? parsed.lockedUntil
        : 0;
    const remainingMs = Math.max(0, lockedUntil - now);
    return {
      failedAttempts,
      lockedUntil,
      remainingMs,
      isLocked: remainingMs > 0,
    };
  } catch {
    return { failedAttempts: 0, lockedUntil: 0, remainingMs: 0, isLocked: false };
  }
}

export function recordFailedAttempt(
  storage: StorageLike | null = getSafeSessionStorage(),
  now: number = Date.now()
): LockoutState {
  const current = getLockoutState(storage, now);
  const failedAttempts = current.failedAttempts + 1;
  const cooldownMs = computeCooldownMs(failedAttempts);
  const lockedUntil = cooldownMs > 0 ? now + cooldownMs : 0;

  if (storage) {
    try {
      storage.setItem(
        STUDIO_ATTEMPTS_KEY,
        JSON.stringify({ failedAttempts, lockedUntil })
      );
    } catch {
      // Ignore storage quota restrictions
    }
  }

  return {
    failedAttempts,
    lockedUntil,
    remainingMs: cooldownMs,
    isLocked: cooldownMs > 0,
  };
}

export function clearFailedAttempts(
  storage: StorageLike | null = getSafeSessionStorage()
): void {
  if (!storage) return;
  try {
    storage.removeItem(STUDIO_ATTEMPTS_KEY);
  } catch {
    // Ignore storage restrictions
  }
}

export function getActiveHashSpec(
  envHashSpec?: string,
  storage: StorageLike | null = getSafeSessionStorage()
): { spec: string; source: 'env' | 'session-setup' | 'unconfigured' } {
  const envParsed = parseAdminHashSpec(envHashSpec);
  if (envParsed) {
    return {
      spec: envParsed.salt ? `${envParsed.salt}:${envParsed.digest}` : envParsed.digest,
      source: 'env',
    };
  }

  if (storage) {
    try {
      const localRaw = storage.getItem(STUDIO_LOCAL_HASH_KEY);
      const localParsed = parseAdminHashSpec(localRaw);
      if (localParsed) {
        return {
          spec: localParsed.salt ? `${localParsed.salt}:${localParsed.digest}` : localParsed.digest,
          source: 'session-setup',
        };
      }
    } catch {
      // Ignore storage restrictions
    }
  }

  return { spec: '', source: 'unconfigured' };
}

export function saveLocalSessionHashSpec(
  spec: string,
  storage: StorageLike | null = getSafeSessionStorage()
): boolean {
  const parsed = parseAdminHashSpec(spec);
  if (!parsed || !storage) return false;
  try {
    storage.setItem(
      STUDIO_LOCAL_HASH_KEY,
      parsed.salt ? `${parsed.salt}:${parsed.digest}` : parsed.digest
    );
    return true;
  } catch {
    return false;
  }
}

export function isStudioSessionUnlocked(
  activeSpec: string,
  storage: StorageLike | null = getSafeSessionStorage()
): boolean {
  if (!storage || !activeSpec) return false;
  const expectedFingerprint = getSpecFingerprint(activeSpec);
  if (!expectedFingerprint) return false;
  try {
    const raw = storage.getItem(STUDIO_SESSION_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as Partial<StudioSessionRecord>;
    return (
      typeof parsed.specFingerprint === 'string' &&
      constantTimeEqual(parsed.specFingerprint, expectedFingerprint)
    );
  } catch {
    return false;
  }
}

export function setStudioSessionUnlocked(
  activeSpec: string,
  storage: StorageLike | null = getSafeSessionStorage()
): void {
  if (!storage || !activeSpec) return;
  const fingerprint = getSpecFingerprint(activeSpec);
  if (!fingerprint) return;
  try {
    storage.setItem(
      STUDIO_SESSION_KEY,
      JSON.stringify({
        unlockedAt: Date.now(),
        specFingerprint: fingerprint,
      } satisfies StudioSessionRecord)
    );
  } catch {
    // Ignore storage restrictions
  }
}

export function lockStudioSession(
  storage: StorageLike | null = getSafeSessionStorage()
): void {
  if (!storage) return;
  try {
    storage.removeItem(STUDIO_SESSION_KEY);
  } catch {
    // Ignore storage restrictions
  }
}

export function suggestNextAgentCodeAndId(agents: AgentItem[]): {
  code: string;
  id: string;
} {
  let maxNum = 0;
  for (const agent of agents) {
    const match = /^AG-(\d+)$/i.exec(agent.code.trim());
    if (match) {
      const n = Number.parseInt(match[1], 10);
      if (Number.isFinite(n) && n > maxNum) {
        maxNum = n;
      }
    }
  }
  const nextNum = Math.max(maxNum + 1, agents.length + 1);
  const code = `AG-${String(nextNum).padStart(2, '0')}`;
  const existingIds = new Set(agents.map((a) => a.id));
  let id = `nuevo-agente-${nextNum}`;
  let suffix = 1;
  while (existingIds.has(id)) {
    id = `nuevo-agente-${nextNum}-${suffix}`;
    suffix += 1;
  }
  return { code, id };
}

export function suggestNextPromptCodeAndId(prompts: PromptItem[]): {
  code: string;
  id: string;
} {
  let maxNum = 0;
  for (const prompt of prompts) {
    const match = /^PR-(\d+)$/i.exec((prompt.code ?? '').trim());
    if (match) {
      const n = Number.parseInt(match[1], 10);
      if (Number.isFinite(n) && n > maxNum) {
        maxNum = n;
      }
    }
  }
  const nextNum = Math.max(maxNum + 1, prompts.length + 1);
  const padded = String(nextNum).padStart(3, '0');
  const code = `PR-${padded}`;
  const existingIds = new Set(prompts.map((p) => p.id));
  let id = `prompt-${padded}`;
  let suffix = 1;
  while (existingIds.has(id)) {
    id = `prompt-${padded}-${suffix}`;
    suffix += 1;
  }
  return { code, id };
}

export function validateGitHubPublishTarget(target: GitHubPublishTarget): {
  valid: boolean;
  owner: string;
  repo: string;
  branch: string;
  filePath: string;
} {
  const owner = target.owner.trim();
  const repo = target.repo.trim();
  const branch = target.branch.trim() || 'main';
  const filePath = (target.filePath ?? GITHUB_CATALOG_FILE_PATH).trim();

  const ownerValid = /^[a-zA-Z0-9-]{1,39}$/.test(owner) && !owner.startsWith('-') && !owner.endsWith('-');
  const repoValid = /^[a-zA-Z0-9._-]{1,100}$/.test(repo) && !repo.includes('..');
  const branchValid =
    /^[a-zA-Z0-9._/-]{1,120}$/.test(branch) &&
    !branch.includes('..') &&
    !branch.startsWith('/') &&
    !branch.endsWith('/');
  const pathValid = filePath === GITHUB_CATALOG_FILE_PATH;

  return {
    valid: ownerValid && repoValid && branchValid && pathValid,
    owner,
    repo,
    branch,
    filePath,
  };
}

export function encodeUtf8Base64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export async function publishCatalogToGitHub(params: {
  token: string;
  owner: string;
  repo: string;
  branch: string;
  commitMessage: string;
  catalog: CatalogData;
  fetchImpl?: typeof fetch;
}): Promise<GitHubPublishResult> {
  const cleanToken = params.token.trim();
  if (!cleanToken) {
    return { ok: false, code: 'missing-token' };
  }

  const target = validateGitHubPublishTarget({
    owner: params.owner,
    repo: params.repo,
    branch: params.branch,
    filePath: GITHUB_CATALOG_FILE_PATH,
  });
  if (!target.valid) {
    return { ok: false, code: 'invalid-target' };
  }

  const fetcher = params.fetchImpl ?? globalThis.fetch;
  const endpoint = `https://api.github.com/repos/${encodeURIComponent(
    target.owner
  )}/${encodeURIComponent(target.repo)}/contents/${target.filePath}`;

  const headers = {
    Authorization: `Bearer ${cleanToken}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  try {
    let existingSha: string | undefined;
    const getRes = await fetcher(
      `${endpoint}?ref=${encodeURIComponent(target.branch)}`,
      { method: 'GET', headers }
    );

    if (getRes.status === 401) {
      return { ok: false, code: 'invalid-token', status: 401 };
    }
    if (getRes.status === 403) {
      return { ok: false, code: 'permission-denied', status: 403 };
    }
    if (getRes.ok) {
      const existingData = (await getRes.json()) as { sha?: string };
      if (typeof existingData.sha === 'string' && existingData.sha) {
        existingSha = existingData.sha;
      }
    } else if (getRes.status !== 404) {
      return { ok: false, code: 'repo-not-found', status: getRes.status };
    }

    const message =
      params.commitMessage.trim() ||
      `chore(catalog): update procurement catalog (${params.catalog.agents.length} agents, ${params.catalog.prompts.length} prompts)`;

    const formattedJson = `${JSON.stringify(params.catalog, null, 2)}\n`;
    const putRes = await fetcher(endpoint, {
      method: 'PUT',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        content: encodeUtf8Base64(formattedJson),
        branch: target.branch,
        ...(existingSha ? { sha: existingSha } : {}),
      }),
    });

    if (putRes.status === 401) {
      return { ok: false, code: 'invalid-token', status: 401 };
    }
    if (putRes.status === 403) {
      return { ok: false, code: 'permission-denied', status: 403 };
    }
    if (putRes.status === 404 || putRes.status === 422) {
      return { ok: false, code: 'repo-not-found', status: putRes.status };
    }
    if (putRes.status === 409) {
      return { ok: false, code: 'conflict', status: 409 };
    }
    if (!putRes.ok) {
      return { ok: false, code: 'network-error', status: putRes.status };
    }

    const resultJson = (await putRes.json()) as {
      commit?: { sha?: string; html_url?: string };
      content?: { html_url?: string };
    };

    return {
      ok: true,
      commitSha: resultJson.commit?.sha ?? '',
      commitUrl: resultJson.commit?.html_url ?? '',
      fileUrl: resultJson.content?.html_url ?? '',
    };
  } catch {
    return { ok: false, code: 'network-error' };
  }
}

export interface SingleLanguageAgentInput {
  baseLang: 'es' | 'en' | 'de';
  id?: string;
  code: string;
  title: string;
  shortDescription: string;
  fullDescription?: string;
  samplePrompt?: string;
  useCasesText?: string;
  domainKey: AgentItem['domainKey'];
  domainLabels: { es: string; en: string; de: string };
  categoryKey: AgentItem['categoryKey'];
  categoryLabels: { es: string; en: string; de: string };
  license: AgentItem['license'];
  launcherType: AgentItem['launcherType'];
  contact: string;
  url: string;
  imageUrl?: string;
  keywords?: string[];
  artworkTheme: AgentItem['artworkTheme'];
  accentColor: AgentItem['accentColor'];
  translations?: Partial<
    Record<
      'es' | 'en' | 'de',
      {
        title?: string;
        shortDescription?: string;
        fullDescription?: string;
        samplePrompt?: string;
        useCasesText?: string;
      }
    >
  >;
}

function slugifyAgentTitle(raw: string, fallback = 'custom-agent'): string {
  const slug = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return slug || fallback;
}

export function buildSingleLanguageAgentPayload(
  input: SingleLanguageAgentInput
): AgentItem {
  const baseTitle = input.title.trim() || 'Agente Compras';
  const baseShort = input.shortDescription.trim() || baseTitle;
  const baseFull = input.fullDescription?.trim() || baseShort;
  const basePrompt = input.samplePrompt?.trim() || baseShort;
  const baseUseCases = (input.useCasesText ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const resolvedBaseUseCases = baseUseCases.length > 0 ? baseUseCases : [baseShort];

  const rawId = input.id?.trim() ?? '';
  const cleanId =
    rawId && !/^nuevo-agente-\d+$/i.test(rawId)
      ? slugifyAgentTitle(rawId)
      : slugifyAgentTitle(baseTitle, rawId || 'custom-agent');

  const pickText = (
    locale: 'es' | 'en' | 'de',
    field: 'title' | 'shortDescription' | 'fullDescription' | 'samplePrompt',
    fallback: string
  ): string => {
    if (locale === input.baseLang) return fallback;
    const override = input.translations?.[locale]?.[field]?.trim();
    return override || fallback;
  };

  const pickList = (locale: 'es' | 'en' | 'de'): string[] => {
    if (locale === input.baseLang) return resolvedBaseUseCases;
    const raw = input.translations?.[locale]?.useCasesText ?? '';
    const parsed = raw
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    return parsed.length > 0 ? parsed : resolvedBaseUseCases;
  };

  const safeImg = input.imageUrl?.trim() || `/agents/${cleanId}.png`;
  const keywords = (input.keywords ?? [])
    .map((k) => k.trim())
    .filter(Boolean);

  return {
    id: cleanId,
    code: input.code.trim() || 'AG-13',
    title: {
      es: pickText('es', 'title', baseTitle),
      en: pickText('en', 'title', baseTitle),
      de: pickText('de', 'title', baseTitle),
    },
    shortDescription: {
      es: pickText('es', 'shortDescription', baseShort),
      en: pickText('en', 'shortDescription', baseShort),
      de: pickText('de', 'shortDescription', baseShort),
    },
    fullDescription: {
      es: pickText('es', 'fullDescription', baseFull),
      en: pickText('en', 'fullDescription', baseFull),
      de: pickText('de', 'fullDescription', baseFull),
    },
    domain: input.domainLabels,
    category: input.categoryLabels,
    domainKey: input.domainKey,
    categoryKey: input.categoryKey,
    samplePrompts: {
      es: [pickText('es', 'samplePrompt', basePrompt)],
      en: [pickText('en', 'samplePrompt', basePrompt)],
      de: [pickText('de', 'samplePrompt', basePrompt)],
    },
    useCases: {
      es: pickList('es'),
      en: pickList('en'),
      de: pickList('de'),
    },
    keywords: keywords.length > 0 ? keywords : [baseTitle.toLowerCase(), input.domainKey],
    license: input.license,
    contact: input.contact.trim() || 'Equipo M-BZ',
    url: input.url.trim(),
    launcherType: input.launcherType,
    imageUrl: safeImg,
    artworkTheme: input.artworkTheme,
    accentColor: input.accentColor,
  };
}

export function buildGitHubIssueUrl(params: {
  owner: string;
  repo: string;
  agent: AgentItem;
  summary?: string;
}): string | null {
  const owner = params.owner.trim();
  const repo = params.repo.trim();
  const target = validateGitHubPublishTarget({
    owner,
    repo,
    branch: 'main',
    filePath: GITHUB_CATALOG_FILE_PATH,
  });
  if (!target.valid) {
    return null;
  }

  const issueTitle = `[New Agent] ${params.agent.code}: ${params.agent.title.es}`;
  const query = new URLSearchParams({
    template: 'new-agent.yml',
    title: issueTitle,
    code: params.agent.code,
    agent_title: params.agent.title.es,
    agent_url: params.agent.url,
    license: params.agent.license,
    domain: params.agent.domainKey,
    contact: params.agent.contact,
    summary: (params.summary ?? params.agent.shortDescription.es).trim(),
    json_payload: JSON.stringify(params.agent, null, 2),
  });

  return `https://github.com/${encodeURIComponent(target.owner)}/${encodeURIComponent(
    target.repo
  )}/issues/new?${query.toString()}`;
}

