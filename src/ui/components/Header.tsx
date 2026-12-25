import { Check, Keyboard, Palette, Swords, Rows3, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Mode } from "../../app/Visualizer";
import type { Theme } from "../../theme/themes";
import { useObservable, useServices, useSnapshot } from "../services";
import { cx, IconButton, Slider } from "./primitives";

function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 items-end gap-[3px] rounded-xl border border-line bg-surface-strong px-2 py-1.5">
        {[0.45, 0.7, 0.55, 1].map((h, i) => (
          <span
            key={i}
            className={cx(
              "w-1.5 rounded-sm",
              i === 3 ? "bg-sorted" : "bg-gradient-to-t from-bar-from to-bar-to",
            )}
            style={{ height: `${h * 100}%` }}
          />
        ))}
      </div>
      <div>
        <h1 className="text-lg leading-none font-semibold tracking-tight">Sorting Visualizer</h1>
        <p className="mt-1 text-xs text-muted">See how algorithms think, one step at a time</p>
      </div>
    </div>
  );
}

function ModeTabs() {
  const { visualizer } = useServices();
  const mode = useSnapshot().config.mode;
  const tabs: { id: Mode; label: string; icon: ReactNode }[] = [
    { id: "single", label: "Visualize", icon: <Rows3 size={15} /> },
    { id: "race", label: "Race", icon: <Swords size={15} /> },
  ];
  return (
    <div
      role="tablist"
      aria-label="Mode"
      className="flex rounded-xl border border-line bg-surface p-1"
    >
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          type="button"
          aria-selected={mode === t.id}
          onClick={() => visualizer.setMode(t.id)}
          className={cx(
            "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition",
            mode === t.id ? "bg-accent text-on-accent shadow" : "text-fg/70 hover:text-fg",
          )}
        >
          {t.icon}
          {t.label}
        </button>
      ))}
    </div>
  );
}

/** Small floating panel that closes on outside click or Escape. */
function Popover({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.parentElement?.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div
      ref={ref}
      className="panel absolute top-12 right-0 z-30 w-64 !bg-surface-strong p-2 !backdrop-blur-2xl"
    >
      {children}
    </div>
  );
}

function ThemeSwatch({ theme }: { theme: Theme }) {
  const t = theme.tokens;
  return (
    <span
      className="flex h-8 w-12 items-end gap-[2px] rounded-lg border border-black/10 p-1"
      style={{ background: t.bg }}
    >
      {[0.4, 0.75, 0.55, 1].map((h, i) => (
        <span
          key={i}
          className="flex-1 rounded-[2px]"
          style={{
            height: `${h * 100}%`,
            background: i === 3 ? t.sorted : `linear-gradient(to top, ${t.barFrom}, ${t.barTo})`,
          }}
        />
      ))}
    </span>
  );
}

function ThemePicker() {
  const { theme } = useServices();
  const current = useObservable(theme.current);
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <IconButton label="Theme (T)" active={open} onClick={() => setOpen((o) => !o)}>
        <Palette size={19} />
      </IconButton>
      <Popover open={open} onClose={() => setOpen(false)}>
        <p className="px-2 pt-1 pb-2 text-xs font-semibold tracking-[0.14em] text-muted uppercase">
          Theme
        </p>
        <ul role="listbox" aria-label="Theme">
          {theme.themes.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                role="option"
                aria-selected={t.id === current.id}
                onClick={() => theme.select(t.id)}
                className={cx(
                  "flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left text-sm transition hover:bg-surface",
                  t.id === current.id && "bg-surface",
                )}
              >
                <ThemeSwatch theme={t} />
                <span className="flex-1">
                  {t.name}
                  <span className="block text-xs text-muted capitalize">{t.scheme}</span>
                </span>
                {t.id === current.id && <Check size={16} className="text-accent" />}
              </button>
            </li>
          ))}
        </ul>
      </Popover>
    </div>
  );
}

function SoundControl() {
  const { sound } = useServices();
  const enabled = useObservable(sound.enabled);
  const volume = useObservable(sound.volume);
  const [open, setOpen] = useState(false);
  return (
    <div className="relative flex items-center">
      <IconButton
        label={enabled ? "Sound on (M)" : "Sound off (M)"}
        active={open}
        onClick={() => setOpen((o) => !o)}
      >
        {enabled ? <Volume2 size={19} /> : <VolumeX size={19} />}
      </IconButton>
      <Popover open={open} onClose={() => setOpen(false)}>
        <div className="space-y-3 p-2">
          <label className="flex items-center justify-between text-sm">
            <span>Sound effects</span>
            <button
              type="button"
              role="switch"
              aria-checked={enabled}
              onClick={() => sound.toggle()}
              className={cx(
                "relative h-6 w-11 rounded-full transition",
                enabled ? "bg-accent" : "bg-fg/20",
              )}
            >
              <span
                className={cx(
                  "absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform",
                  enabled && "translate-x-5",
                )}
              />
            </button>
          </label>
          <Slider
            label="Volume"
            value={Math.round(volume * 100)}
            min={0}
            max={100}
            onChange={(v) => sound.setVolume(v / 100)}
            display={`${Math.round(volume * 100)}%`}
          />
          <p className="text-xs leading-relaxed text-muted">
            Pitch follows the bar's value. In race mode each lane plays from its own side.
          </p>
        </div>
      </Popover>
    </div>
  );
}

export function Header({ onShowShortcuts }: { onShowShortcuts: () => void }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <Logo />
      <div className="flex items-center gap-2">
        <ModeTabs />
        <div className="ml-1 flex items-center gap-0.5 rounded-xl border border-line bg-surface p-0.5">
          <SoundControl />
          <ThemePicker />
          <IconButton label="Keyboard shortcuts (?)" onClick={onShowShortcuts}>
            <Keyboard size={19} />
          </IconButton>
        </div>
      </div>
    </header>
  );
}
