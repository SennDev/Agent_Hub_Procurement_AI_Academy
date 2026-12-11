import { LauncherType } from '../types/catalog';

export const DEFAULT_M365_CHAT_URL = 'https://m365.cloud.microsoft:443/chat/';

export const APPROVED_CORPORATE_HOSTS = [
  'teams.microsoft.com',
  'm365.cloud.microsoft',
  'copilot.microsoft.com',
  'vw.com.mx',
] as const;

export type UrlPolicyReason = 'ok' | 'invalid-protocol' | 'unapproved-host';

export interface UrlPolicyResult {
  valid: boolean;
  approved: boolean;
  normalizedUrl: string;
  host: string;
  reason: UrlPolicyReason;
}

export function hasUntrimmedWhitespace(rawUrl: unknown): boolean {
  return typeof rawUrl === 'string' && rawUrl !== rawUrl.trim();
}

export function isValidHttpsUrl(rawUrl: unknown): boolean {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (
    !trimmed ||
    trimmed.startsWith('//') ||
    /^(javascript|data|vbscript):/i.test(trimmed) ||
    /[\u0000-\u001F\u007F]/.test(trimmed)
  ) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function isApprovedCorporateHost(hostname: string): boolean {
  const normalized = hostname.trim().toLowerCase().replace(/\.$/, '');
  if (!normalized) return false;
  return APPROVED_CORPORATE_HOSTS.some(
    (allowed) => normalized === allowed || normalized.endsWith(`.${allowed}`)
  );
}

export function isApprovedCorporateUrl(rawUrl: unknown): boolean {
  if (!isValidHttpsUrl(rawUrl)) return false;
  try {
    const parsed = new URL(String(rawUrl).trim());
    return isApprovedCorporateHost(parsed.hostname);
  } catch {
    return false;
  }
}

export function validateAgentLaunchUrl(rawUrl: unknown): UrlPolicyResult {
  if (!isValidHttpsUrl(rawUrl)) {
    return {
      valid: false,
      approved: false,
      normalizedUrl: DEFAULT_M365_CHAT_URL,
      host: '',
      reason: 'invalid-protocol',
    };
  }

  const trimmed = String(rawUrl).trim();
  const parsed = new URL(trimmed);
  const host = parsed.hostname.toLowerCase();
  const approved = isApprovedCorporateHost(host);

  return {
    valid: true,
    approved,
    normalizedUrl: approved ? trimmed : DEFAULT_M365_CHAT_URL,
    host,
    reason: approved ? 'ok' : 'unapproved-host',
  };
}

export function sanitizeHttpsUrl(
  rawUrl: unknown,
  fallback: string = DEFAULT_M365_CHAT_URL
): string {
  if (typeof rawUrl === 'string' && isValidHttpsUrl(rawUrl)) {
    return rawUrl.trim();
  }
  return fallback;
}

export function sanitizeCorporateAgentUrl(
  rawUrl: unknown,
  fallback: string = DEFAULT_M365_CHAT_URL
): string {
  const result = validateAgentLaunchUrl(rawUrl);
  return result.approved ? result.normalizedUrl : fallback;
}

export function inferLauncherType(
  url: string,
  explicit?: LauncherType
): LauncherType {
  const safeUrl = sanitizeHttpsUrl(url);
  try {
    const host = new URL(safeUrl).hostname.toLowerCase();
    if (host === 'teams.microsoft.com' || host.endsWith('.teams.microsoft.com')) {
      return 'teams';
    }
    if (
      host === 'm365.cloud.microsoft' ||
      host.endsWith('.m365.cloud.microsoft') ||
      host === 'copilot.microsoft.com' ||
      host.endsWith('.copilot.microsoft.com')
    ) {
      return 'm365';
    }
  } catch {
    // Fallback below
  }
  if (explicit === 'teams' || explicit === 'm365') {
    return explicit;
  }
  return 'm365';
}

export function hasSharedTeamsAppContext(rawUrl: unknown): boolean {
  if (!isValidHttpsUrl(rawUrl)) return false;
  try {
    const parsed = new URL(String(rawUrl).trim());
    const host = parsed.hostname.toLowerCase();
    const isTeams =
      host === 'teams.microsoft.com' || host.endsWith('.teams.microsoft.com');
    if (!isTeams) return false;
    return (
      parsed.searchParams.get('sharedAppResource') === 'TaosSharedApp' ||
      parsed.searchParams.has('threadId')
    );
  } catch {
    return false;
  }
}

export function extractTitleId(rawUrl: unknown): string | null {
  if (!isValidHttpsUrl(rawUrl)) return null;
  try {
    const parsed = new URL(String(rawUrl).trim());
    const titleId = parsed.searchParams.get('titleId')?.trim();
    return titleId ? titleId : null;
  } catch {
    return null;
  }
}

export interface AgentUrlInspection {
  valid: boolean;
  approved: boolean;
  reason: UrlPolicyReason;
  normalizedUrl: string;
  host: string;
  launcherType: LauncherType;
  titleId: string | null;
  sharedAppResource: string | null;
  hasThreadId: boolean;
}

export function inspectAgentUrl(rawUrl: unknown): AgentUrlInspection {
  const policy = validateAgentLaunchUrl(rawUrl);
  if (!policy.valid) {
    return {
      ...policy,
      launcherType: 'm365',
      titleId: null,
      sharedAppResource: null,
      hasThreadId: false,
    };
  }

  const trimmed = String(rawUrl).trim();
  const launcherType = inferLauncherType(trimmed);
  let titleId: string | null = null;
  let sharedAppResource: string | null = null;
  let hasThreadId = false;

  try {
    const parsed = new URL(trimmed);
    const tid = parsed.searchParams.get('titleId')?.trim();
    const shared = parsed.searchParams.get('sharedAppResource')?.trim();
    titleId = tid || null;
    sharedAppResource = shared || null;
    hasThreadId = Boolean(parsed.searchParams.get('threadId')?.trim());
  } catch {
    // Already validated
  }

  return {
    ...policy,
    launcherType,
    titleId,
    sharedAppResource,
    hasThreadId,
  };
}

