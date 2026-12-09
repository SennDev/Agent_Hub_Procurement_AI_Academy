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

export function isValidHttpsUrl(rawUrl: unknown): boolean {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || /^[\s\u0000-\u001F]/.test(trimmed)) return false;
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
  if (explicit === 'teams' || explicit === 'm365') {
    return explicit;
  }
  try {
    const host = new URL(safeUrl).hostname.toLowerCase();
    return host === 'teams.microsoft.com' || host.endsWith('.teams.microsoft.com')
      ? 'teams'
      : 'm365';
  } catch {
    return 'm365';
  }
}
