/** bcrypt cost factor (work factor for password hashing). */
export const BCRYPT_COST_FACTOR = 10;

/** Max entries in the Open Library in-memory LRU cache. */
export const CACHE_MAX_ENTRIES = 500;

/** HTTP timeout for Open Library requests. */
export const OPEN_LIBRARY_TIMEOUT_MS = 15_000;

/** Minimum delay between throttled Open Library requests. */
export const OPEN_LIBRARY_MIN_INTERVAL_MS = 1_000;
