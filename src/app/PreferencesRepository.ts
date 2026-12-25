/** The subset of the Web Storage API this repository needs. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface Preferences {
  themeId: string | null;
  soundEnabled: boolean;
  volume: number;
  speed: number;
}

export const DEFAULT_PREFERENCES: Preferences = {
  themeId: null,
  soundEnabled: true,
  volume: 0.5,
  speed: 40,
};

/**
 * Repository pattern: the rest of the app reads and writes typed
 * Preferences and never touches storage keys, JSON or bad saved data.
 */
export class PreferencesRepository {
  private readonly store: KeyValueStore | null;
  private readonly key: string;
  private cache: Preferences;

  constructor(store: KeyValueStore | null, key = "sorting-visualizer:prefs") {
    this.store = store;
    this.key = key;
    this.cache = this.read();
  }

  load(): Preferences {
    return { ...this.cache };
  }

  save(patch: Partial<Preferences>): void {
    this.cache = { ...this.cache, ...patch };
    try {
      this.store?.setItem(this.key, JSON.stringify(this.cache));
    } catch {
      // Storage can be full or blocked (private mode); preferences then last for the session.
    }
  }

  private read(): Preferences {
    let raw: unknown;
    try {
      raw = JSON.parse(this.store?.getItem(this.key) ?? "null");
    } catch {
      raw = null;
    }
    const saved = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    const d = DEFAULT_PREFERENCES;
    return {
      themeId: typeof saved.themeId === "string" ? saved.themeId : d.themeId,
      soundEnabled: typeof saved.soundEnabled === "boolean" ? saved.soundEnabled : d.soundEnabled,
      volume: isFiniteBetween(saved.volume, 0, 1) ? saved.volume : d.volume,
      speed: isFiniteBetween(saved.speed, 1, 2000) ? saved.speed : d.speed,
    };
  }
}

function isFiniteBetween(v: unknown, min: number, max: number): v is number {
  return typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
}

/** localStorage, or null where it is unavailable (some privacy modes throw on access). */
export function browserStorage(): KeyValueStore | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
