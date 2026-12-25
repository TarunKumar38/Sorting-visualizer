import { Observable } from "../core/events/Observable";
import type { PreferencesRepository } from "../app/PreferencesRepository";
import type { Theme, ThemeTokens } from "./themes";

const CSS_VARS: Record<Exclude<keyof ThemeTokens, "glow">, string> = {
  bg: "--bg",
  blob1: "--blob-1",
  blob2: "--blob-2",
  surface: "--surface",
  surfaceStrong: "--surface-strong",
  line: "--line",
  text: "--text",
  muted: "--muted",
  accent: "--accent",
  accentText: "--accent-text",
  barFrom: "--bar-from",
  barTo: "--bar-to",
  compare: "--c-compare",
  swap: "--c-swap",
  write: "--c-write",
  marker: "--c-marker",
  sorted: "--c-sorted",
};

/** Owns the active theme: applies it to the page, saves it, and notifies watchers. */
export class ThemeManager {
  readonly themes: readonly Theme[];
  readonly current: Observable<Theme>;
  private readonly root: HTMLElement;
  private readonly prefs: PreferencesRepository;

  constructor(
    themes: readonly Theme[],
    prefs: PreferencesRepository,
    root: HTMLElement,
    prefersDark: boolean,
  ) {
    this.themes = themes;
    this.prefs = prefs;
    this.root = root;
    const saved = themes.find((t) => t.id === prefs.load().themeId);
    const fallback = themes.find((t) => t.scheme === (prefersDark ? "dark" : "light")) ?? themes[0];
    this.current = new Observable(saved ?? fallback);
    this.apply(this.current.get());
  }

  select(id: string): void {
    const theme = this.themes.find((t) => t.id === id);
    if (!theme) return;
    this.apply(theme);
    this.current.set(theme);
    this.prefs.save({ themeId: theme.id });
  }

  cycle(): void {
    const i = this.themes.indexOf(this.current.get());
    this.select(this.themes[(i + 1) % this.themes.length].id);
  }

  private apply(theme: Theme): void {
    for (const [token, cssVar] of Object.entries(CSS_VARS)) {
      this.root.style.setProperty(cssVar, theme.tokens[token as keyof typeof CSS_VARS]);
    }
    this.root.dataset.theme = theme.id;
    this.root.style.colorScheme = theme.scheme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme.tokens.bg);
  }
}
