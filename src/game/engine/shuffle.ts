import type { RngProvider } from './rng.ts';
import { createSecureRng } from './rng.ts';

/**
 * Unbiased Fisher-Yates (Knuth) shuffle returning a new array without mutating input.
 */
export function fisherYatesShuffle<T>(
  items: readonly T[],
  rng: RngProvider = createSecureRng(),
): T[] {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng.next() * (i + 1));
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
}
