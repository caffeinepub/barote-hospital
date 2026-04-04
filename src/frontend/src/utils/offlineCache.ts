const PREFIX = "bh_cache_";

// Replacer: convert bigint to {__bigint__: string}
function replacer(_key: string, value: unknown) {
  if (typeof value === "bigint") return { __bigint__: value.toString() };
  return value;
}

// Reviver: restore bigint
function reviver(_key: string, value: unknown) {
  if (
    value &&
    typeof value === "object" &&
    "__bigint__" in (value as Record<string, unknown>)
  ) {
    return BigInt((value as Record<string, string>).__bigint__);
  }
  return value;
}

export function saveToCache<T>(key: string, data: T): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(data, replacer));
  } catch {
    // Storage might be full; silently ignore
  }
}

export function loadFromCache<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return null;
    return JSON.parse(raw, reviver) as T;
  } catch {
    return null;
  }
}

export function clearCache(key: string): void {
  localStorage.removeItem(PREFIX + key);
}
