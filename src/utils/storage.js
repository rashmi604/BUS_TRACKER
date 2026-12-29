const STORAGE_PREFIX = 'BusTracker_';

const getStorage = () => {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    const testKey = `${STORAGE_PREFIX}__test__`;
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return window.localStorage;
  } catch {
    return null;
  }
};

export const storage = {
  isAvailable: () => Boolean(getStorage()),

  /**
   * Persist a JSON-serializable value with an optional TTL in milliseconds.
   */
  set: (key, value, ttlMs = null) => {
    const store = getStorage();
    if (!store) return false;
    try {
      const payload =
        typeof ttlMs === 'number' && ttlMs > 0
          ? { __value: value, __expiresAt: Date.now() + ttlMs }
          : value;
      store.setItem(STORAGE_PREFIX + key, JSON.stringify(payload));
      return true;
    } catch (error) {
      console.error('Failed to set storage:', error);
      return false;
    }
  },

  /**
   * Retrieve a persisted value, honoring optional TTL expiration.
   */
  get: (key, defaultValue = null) => {
    const store = getStorage();
    if (!store) return defaultValue;
    try {
      const raw = store.getItem(STORAGE_PREFIX + key);
      if (raw === null) return defaultValue;
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        typeof parsed === 'object' &&
        '__expiresAt' in parsed &&
        '__value' in parsed
      ) {
        if (Date.now() > parsed.__expiresAt) {
          store.removeItem(STORAGE_PREFIX + key);
          return defaultValue;
        }
        return parsed.__value;
      }
      return parsed;
    } catch (error) {
      console.error('Failed to get storage:', error);
      return defaultValue;
    }
  },

  has: (key) => {
    const store = getStorage();
    if (!store) return false;
    return store.getItem(STORAGE_PREFIX + key) !== null;
  },

  remove: (key) => {
    const store = getStorage();
    if (!store) return false;
    try {
      store.removeItem(STORAGE_PREFIX + key);
      return true;
    } catch (error) {
      console.error('Failed to remove storage:', error);
      return false;
    }
  },

  keys: () => {
    const store = getStorage();
    if (!store) return [];
    return Object.keys(store)
      .filter((k) => k.startsWith(STORAGE_PREFIX))
      .map((k) => k.slice(STORAGE_PREFIX.length));
  },

  clear: () => {
    const store = getStorage();
    if (!store) return false;
    try {
      Object.keys(store)
        .filter((k) => k.startsWith(STORAGE_PREFIX))
        .forEach((k) => store.removeItem(k));
      return true;
    } catch (error) {
      console.error('Failed to clear storage:', error);
      return false;
    }
  },
};
