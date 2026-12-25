import type { AppServices } from "../app/createApp";

type Action = (s: AppServices, e: KeyboardEvent) => void;

export interface Shortcut {
  /** Keys shown in the help dialog. */
  keys: readonly string[];
  /** `KeyboardEvent.key` values (lower-cased for letters) that trigger it. */
  match: readonly string[];
  label: string;
  run: Action;
}

const stepCount = (e: KeyboardEvent) => (e.shiftKey ? 10 : 1);

const changeSpeed = (s: AppServices, factor: number) => {
  const v = s.visualizer.snapshot.get().speed;
  const next = factor > 1 ? Math.max(v + 1, v * factor) : v * factor;
  s.visualizer.setSpeed(Math.round(next));
};

/**
 * Command table: each shortcut is data (keys, label, action). The key
 * handler and the help dialog both read this list, so they cannot drift.
 */
export const SHORTCUTS: readonly Shortcut[] = [
  { keys: ["Space"], match: [" "], label: "Play / pause", run: (s) => s.visualizer.toggle() },
  {
    keys: ["←"],
    match: ["arrowleft"],
    label: "Step back (Shift: 10)",
    run: (s, e) => s.visualizer.stepBack(stepCount(e)),
  },
  {
    keys: ["→"],
    match: ["arrowright"],
    label: "Step forward (Shift: 10)",
    run: (s, e) => s.visualizer.stepForward(stepCount(e)),
  },
  { keys: ["Home"], match: ["home"], label: "Back to start", run: (s) => s.visualizer.reset() },
  { keys: ["End"], match: ["end"], label: "Jump to end", run: (s) => s.visualizer.jumpToEnd() },
  { keys: ["["], match: ["["], label: "Slower", run: (s) => changeSpeed(s, 1 / 1.5) },
  { keys: ["]"], match: ["]"], label: "Faster", run: (s) => changeSpeed(s, 1.5) },
  { keys: ["N"], match: ["n"], label: "New array", run: (s) => s.visualizer.newArray() },
  { keys: ["S"], match: ["s"], label: "Shuffle", run: (s) => s.visualizer.shuffle() },
  { keys: ["R"], match: ["r"], label: "Reverse", run: (s) => s.visualizer.reverse() },
  {
    keys: ["V"],
    match: ["v"],
    label: "Switch Visualize / Race",
    run: (s) =>
      s.visualizer.setMode(s.visualizer.snapshot.get().config.mode === "race" ? "single" : "race"),
  },
  { keys: ["M"], match: ["m"], label: "Sound on / off", run: (s) => s.sound.toggle() },
  { keys: ["T"], match: ["t"], label: "Next theme", run: (s) => s.theme.cycle() },
];

/** Runs the matching shortcut. Returns true if it handled the event. */
export function handleShortcut(s: AppServices, e: KeyboardEvent): boolean {
  if (e.metaKey || e.ctrlKey || e.altKey) return false;
  const target = e.target as HTMLElement | null;
  const tag = target?.tagName;
  // Focused controls keep their own keys (arrows on a slider, Space on a button).
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return false;
  if (e.key === " " && (tag === "BUTTON" || target?.getAttribute("role") === "switch"))
    return false;

  const key = e.key.toLowerCase();
  const shortcut = SHORTCUTS.find((sc) => sc.match.includes(key));
  if (!shortcut) return false;
  shortcut.run(s, e);
  return true;
}
