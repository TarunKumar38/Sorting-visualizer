import { Trophy } from "lucide-react";
import type { LaneSnapshot } from "../../app/Visualizer";
import { useSnapshot } from "../services";
import { BarCanvas } from "./BarCanvas";
import { Legend } from "./Legend";
import { cx } from "./primitives";

const ordinal = (n: number) => ["1st", "2nd", "3rd", "4th"][n - 1] ?? `${n}th`;

function LaneCard({ lane, index }: { lane: LaneSnapshot; index: number }) {
  const progress = lane.length ? lane.position / lane.length : 0;
  const winner = lane.done && lane.rank === 1;
  const stats = [
    ["cmp", lane.counts.comparisons],
    ["swap", lane.counts.swaps],
    ["write", lane.counts.writes],
  ] as const;
  return (
    <section className={cx("panel overflow-hidden transition", winner && "ring-2 ring-sorted/60")}>
      <header className="flex items-center justify-between gap-2 px-4 pt-3">
        <h3 className="truncate font-semibold">{lane.algorithm.name}</h3>
        {lane.done ? (
          <span
            className={cx(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold",
              winner ? "bg-sorted/20 text-sorted" : "bg-fg/10 text-fg/80",
            )}
          >
            {winner && <Trophy size={12} />} {ordinal(lane.rank)}
          </span>
        ) : (
          <span className="font-mono text-xs text-muted tabular-nums">
            {Math.round(progress * 100)}%
          </span>
        )}
      </header>
      <div className="h-40 px-4 pt-3 sm:h-48">
        <BarCanvas laneIndex={index} label={`${lane.algorithm.name} bars`} />
      </div>
      <div className="h-1 bg-fg/10">
        <div
          className={cx("h-full", lane.done ? "bg-sorted" : "bg-accent")}
          style={{ width: `${progress * 100}%` }}
        />
      </div>
      <dl className="grid grid-cols-3 gap-2 bg-surface px-4 py-2.5 font-mono text-xs tabular-nums">
        {stats.map(([k, v]) => (
          <div key={k}>
            <dt className="text-muted">{k}</dt>
            <dd>{v.toLocaleString()}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function RaceStage() {
  const snap = useSnapshot();
  return (
    <div className="space-y-3">
      <div className="grid gap-4 md:grid-cols-2">
        {snap.lanes.map((lane, i) => (
          <LaneCard key={`${lane.algorithm.id}-${i}`} lane={lane} index={i} />
        ))}
      </div>
      <div className="panel flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
        <p className="text-xs text-muted">
          Same array, same clock: every lane does one step per tick, so fewer steps finishes first.
        </p>
        <Legend />
      </div>
    </div>
  );
}
