/**
 * Random number generator contract separated from game rules
 * to allow reproducible deterministic unit testing.
 */
export interface RngProvider {
  /** Returns a float in the half-open interval [0, 1). */
  next: () => number;
}

/**
 * Cryptographically strong browser/Node RNG with safe Math.random fallback.
 */
export function createSecureRng(): RngProvider {
  return {
    next: () => {
      const cryptoApi = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
      if (cryptoApi && typeof cryptoApi.getRandomValues === 'function') {
        const buffer = new Uint32Array(1);
        cryptoApi.getRandomValues(buffer);
        return buffer[0] / 0x100000000;
      }
      return Math.random();
    },
  };
}

/**
 * Deterministic Mulberry32 PRNG for reproducible tests and simulations.
 */
export function createSeededRng(seed: number): RngProvider {
  let state = seed >>> 0;
  return {
    next: () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
    },
  };
}
