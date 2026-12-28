import type { GameSettings, PersistedGameState } from '../types.ts';

const STORAGE_KEY = 'grand_baccarat_state_v1';
const SCHEMA_VERSION = 1;

export const DEFAULT_SETTINGS: GameSettings = {
  deckCount: 8,
  soundEnabled: true,
  volume: 0.55,
  animationSpeed: 'normal',
  language: 'en',
  showCardValues: true,
  autoBurn: true,
};

export function loadPersistedState(): PersistedGameState | null {
  if (typeof window === 'undefined' || !window.localStorage) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<PersistedGameState>;
    if (
      parsed.schemaVersion !== SCHEMA_VERSION ||
      !parsed.shoe ||
      !Array.isArray(parsed.shoe.cards) ||
      !Array.isArray(parsed.history)
    ) {
      return null;
    }

    return {
      schemaVersion: SCHEMA_VERSION,
      shoe: parsed.shoe,
      history: parsed.history,
      lastRound: parsed.lastRound ?? null,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return null;
  }
}

export function savePersistedState(state: Omit<PersistedGameState, 'schemaVersion'>): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  try {
    const payload: PersistedGameState = {
      schemaVersion: SCHEMA_VERSION,
      ...state,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota or private browsing storage restrictions gracefully
  }
}

export function clearPersistedState(): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore gracefully
  }
}
