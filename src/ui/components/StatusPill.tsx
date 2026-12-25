import type { PlayerStatus } from "../../core/player/PlayerState";
import { cx } from "./primitives";

const STYLES: Record<PlayerStatus, { label: string; className: string }> = {
  ready: { label: "Ready", className: "bg-fg/10 text-fg/80" },
  playing: { label: "Sorting", className: "bg-accent/20 text-accent" },
  paused: { label: "Paused", className: "bg-compare/20 text-compare" },
  finished: { label: "Sorted", className: "bg-sorted/20 text-sorted" },
};

export function StatusPill({ status }: { status: PlayerStatus }) {
  const s = STYLES[status];
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        s.className,
      )}
    >
      <span
        className={cx("size-1.5 rounded-full bg-current", status === "playing" && "animate-pulse")}
      />
      {s.label}
    </span>
  );
}
