import { useSnapshot } from "../services";
import { BarCanvas } from "./BarCanvas";
import { Legend } from "./Legend";
import { StatusPill } from "./StatusPill";

export function SingleStage() {
  const snap = useSnapshot();
  const lane = snap.lanes[0];
  if (!lane) return null;
  // Announce steps to screen readers only when not playing, so they are not flooded.
  const quiet = snap.status !== "playing";
  return (
    <section className="panel overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold tracking-tight">{lane.algorithm.name}</h2>
          <StatusPill status={snap.status} />
        </div>
        <span className="font-mono text-xs text-muted tabular-nums">
          {snap.config.size} values · {lane.length.toLocaleString()} steps
        </span>
      </header>
      <div className="h-[300px] px-5 pt-4 sm:h-[380px] lg:h-[430px]">
        <BarCanvas laneIndex={0} label={`${lane.algorithm.name} bars`} />
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-5 py-3">
        <p
          className="min-h-5 font-mono text-[13px] text-fg/90"
          aria-live={quiet ? "polite" : "off"}
        >
          {lane.description}
        </p>
        <Legend markerLabel={lane.algorithm.markerLabel} />
      </footer>
    </section>
  );
}
