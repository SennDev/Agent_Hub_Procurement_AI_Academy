export type StorageKind = 'local' | 'session';

function getStorage(kind: StorageKind): Storage | null {
  try {
    if (typeof window === 'undefined') return null;
    return kind === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function safeStorageGet(kind: StorageKind, key: string): string | null {
  try {
    const store = getStorage(kind);
    return store ? store.getItem(key) : null;
  } catch {
    return null;
  }
}

export function safeStorageSet(
  kind: StorageKind,
  key: string,
  value: string
): boolean {
  try {
    const store = getStorage(kind);
    if (!store) return false;
    store.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function safeStorageRemove(kind: StorageKind, key: string): void {
  try {
    const store = getStorage(kind);
    store?.removeItem(key);
  } catch {
    // Ignore storage quota or sandbox SecurityError
  }
}

export function safeMatchMedia(query: string): MediaQueryList | null {
  try {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return null;
    }
    return window.matchMedia(query);
  } catch {
    return null;
  }
}

export function sanitizeSearchQuery(raw: unknown, maxLength = 140): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\u0000-\u001F\u007F]/g, '').slice(0, maxLength);
}

/**
 * Recursively freezes static catalog structures (agents, prompts, nested arrays/objects)
 * to prevent accidental runtime mutation or tampering in client memory.
 */
export function deepFreeze<T>(value: T, seen = new WeakSet<object>()): T {
  if (value === null || typeof value !== 'object') {
    return value;
  }

  const obj = value as unknown as object;
  if (seen.has(obj)) {
    return value;
  }
  seen.add(obj);

  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      deepFreeze(value[i], seen);
    }
  } else {
    for (const key of Object.keys(obj)) {
      const prop = (obj as Record<string, unknown>)[key];
      if (prop !== null && typeof prop === 'object') {
        deepFreeze(prop, seen);
      }
    }
  }

  if (!Object.isFrozen(obj)) {
    Object.freeze(obj);
  }
  return value;
}
