import api from "./axios";

const STORAGE_PREFIX = "portfolio_cache_v1:";
const DEFAULT_TTL = 30 * 60 * 1000; // 30 minutes fresh window (zero refetch)
const DEFAULT_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days stale-while-revalidate in browser cache

// L1 in-memory cache for instant 0ms lookups during the session
const memoryCache = new Map();

// Deduplicates simultaneous requests for the same endpoint
const inFlightRequests = new Map();

// Allows mounted components to receive fresh data after background revalidation
const subscribers = new Map();

const getStorageKey = (key) => `${STORAGE_PREFIX}${key}`;

const canUseStorage = () => {
  try {
    return typeof window !== "undefined" && Boolean(window.localStorage);
  } catch {
    return false;
  }
};

const removeFromStorage = (key) => {
  if (!canUseStorage()) return;
  try {
    window.localStorage.removeItem(getStorageKey(key));
  } catch {
    // Ignore storage removal errors
  }
};

const evictOldestStorageEntries = () => {
  if (!canUseStorage()) return;
  try {
    const entries = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const storageKey = window.localStorage.key(i);
      if (!storageKey || !storageKey.startsWith(STORAGE_PREFIX)) continue;
      const raw = window.localStorage.getItem(storageKey);
      let timestamp = 0;
      try {
        timestamp = JSON.parse(raw)?.timestamp ?? 0;
      } catch {
        timestamp = 0;
      }
      entries.push({ storageKey, timestamp });
    }
    entries.sort((a, b) => a.timestamp - b.timestamp);
    const removeCount = Math.max(1, Math.ceil(entries.length / 2));
    for (let i = 0; i < removeCount; i += 1) {
      window.localStorage.removeItem(entries[i].storageKey);
    }
  } catch {
    // Ignore storage cleanup errors
  }
};

const readFromStorage = (key) => {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(getStorageKey(key));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.timestamp !== "number" || !("data" in parsed)) {
      removeFromStorage(key);
      return null;
    }
    return parsed;
  } catch {
    removeFromStorage(key);
    return null;
  }
};

const writeToStorage = (key, entry) => {
  if (!canUseStorage()) return;
  const serialized = JSON.stringify(entry);
  try {
    window.localStorage.setItem(getStorageKey(key), serialized);
  } catch {
    // Retry once after evicting oldest cache entries if storage quota is full
    evictOldestStorageEntries();
    try {
      window.localStorage.setItem(getStorageKey(key), serialized);
    } catch {
      // Keep in-memory cache working even if localStorage is unavailable or full
    }
  }
};

const readEntry = (key) => {
  const now = Date.now();
  let entry = memoryCache.get(key) || null;

  if (!entry) {
    entry = readFromStorage(key);
    if (entry) {
      memoryCache.set(key, entry);
    }
  }

  if (!entry) return null;

  const maxAge = typeof entry.maxAge === "number" ? entry.maxAge : DEFAULT_MAX_AGE;
  if (now - entry.timestamp > maxAge) {
    memoryCache.delete(key);
    removeFromStorage(key);
    return null;
  }

  const ttl = typeof entry.ttl === "number" ? entry.ttl : DEFAULT_TTL;
  return {
    entry,
    isFresh: now - entry.timestamp < ttl,
  };
};

const writeEntry = (key, data, ttl, maxAge, persist = true) => {
  const entry = {
    data,
    timestamp: Date.now(),
    ttl,
    maxAge,
  };
  memoryCache.set(key, entry);
  if (persist) {
    writeToStorage(key, entry);
  }
  return entry;
};

const notifySubscribers = (key, data) => {
  const listeners = subscribers.get(key);
  if (!listeners || listeners.size === 0) return;
  listeners.forEach((callback) => {
    try {
      callback({ data });
    } catch (error) {
      console.error("Cache subscriber error:", error);
    }
  });
};

const fetchAndCache = (url, key, ttl, maxAge, persist, axiosConfig) => {
  if (inFlightRequests.has(key)) {
    return inFlightRequests.get(key);
  }

  const request = api
    .get(url, axiosConfig)
    .then((response) => {
      writeEntry(key, response.data, ttl, maxAge, persist);
      notifySubscribers(key, response.data);
      return response;
    })
    .finally(() => {
      inFlightRequests.delete(key);
    });

  inFlightRequests.set(key, request);
  return request;
};

/**
 * Synchronous read from L1/L2 cache.
 * Returns { data } when a non-expired entry exists, or null otherwise.
 */
export const getCachedData = (url, cacheKey) => {
  const key = cacheKey || url;
  const cached = readEntry(key);
  return cached ? { data: cached.entry.data } : null;
};

/**
 * Subscribe to background cache updates for a given endpoint/key.
 * Returns an unsubscribe function.
 */
export const subscribeCache = (url, callback, cacheKey) => {
  const key = cacheKey || url;
  if (!subscribers.has(key)) {
    subscribers.set(key, new Set());
  }
  const listeners = subscribers.get(key);
  listeners.add(callback);

  return () => {
    listeners.delete(callback);
    if (listeners.size === 0) {
      subscribers.delete(key);
    }
  };
};

/**
 * Cached GET wrapper with:
 * - L1 in-memory + L2 localStorage persistence
 * - In-flight request deduplication
 * - Stale-while-revalidate background refresh
 * - Stale cache fallback if network fails
 */
export const cachedGet = (url, options = {}) => {
  const {
    ttl = DEFAULT_TTL,
    maxAge = DEFAULT_MAX_AGE,
    persist = true,
    cacheKey,
    forceRefresh = false,
    ...axiosConfig
  } = options;

  const key = cacheKey || url;
  const cached = readEntry(key);

  if (!forceRefresh && cached) {
    if (!cached.isFresh) {
      // Return stale data immediately and revalidate silently in the background
      fetchAndCache(url, key, ttl, maxAge, persist, axiosConfig).catch(() => {});
    }

    return Promise.resolve({
      data: cached.entry.data,
      fromCache: true,
      isStale: !cached.isFresh,
    });
  }

  return fetchAndCache(url, key, ttl, maxAge, persist, axiosConfig).catch((error) => {
    if (cached) {
      return {
        data: cached.entry.data,
        fromCache: true,
        isStale: true,
      };
    }
    throw error;
  });
};

export const invalidateCache = (url, cacheKey) => {
  const key = cacheKey || url;
  memoryCache.delete(key);
  removeFromStorage(key);
};

export const clearApiCache = () => {
  memoryCache.clear();
  if (!canUseStorage()) return;
  try {
    const keysToRemove = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const storageKey = window.localStorage.key(i);
      if (storageKey && storageKey.startsWith(STORAGE_PREFIX)) {
        keysToRemove.push(storageKey);
      }
    }
    keysToRemove.forEach((storageKey) => window.localStorage.removeItem(storageKey));
  } catch {
    // Ignore storage clear errors
  }
};
