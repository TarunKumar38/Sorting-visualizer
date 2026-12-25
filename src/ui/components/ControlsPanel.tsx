import {
  ArrowLeftRight,
  ChevronDown,
  Dices,
  ListOrdered,
  Shuffle,
  SlidersHorizontal,
} from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { RACE_LIMITS, SIZE_LIMITS } from "../../app/Visualizer";
import { FAMILY_LABELS, type AlgorithmFamily, type SortAlgorithm } from "../../core/algorithms";
import { useServices, useSnapshot } from "../services";
import { cx, Panel, Segmented, Slider, TextButton } from "./primitives";

/** Groups algorithms by family, keeping registry order inside and between groups. */
function groupByFamily(algorithms: readonly SortAlgorithm[]): [AlgorithmFamily, SortAlgorithm[]][] {
  const groups = new Map<AlgorithmFamily, SortAlgorithm[]>();
  for (const a of algorithms) {
    const list = groups.get(a.info.family) ?? [];
    list.push(a);
    groups.set(a.info.family, list);
  }
  return [...groups];
}

/**
 * One collapsible family of algorithms. When collapsed, the header still
 * names the selected algorithms in the group so the choice stays visible.
 */
function FamilyGroup({
  label,
  selectedNames,
  children,
}: {
  label: string;
  selectedNames: readonly string[];
  children: ReactNode;
}) {
  const [open, setOpen] = useState(true);
  const contentId = useId();
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() => setOpen((o) => !o)}
        className="group flex w-full items-center gap-1.5 rounded-lg py-1 text-left text-[11px] font-medium text-muted transition hover:text-fg"
      >
        <ChevronDown
          size={14}
          aria-hidden
          className={cx("shrink-0 transition-transform duration-200", !open && "-rotate-90")}
        />
        <span className="shrink-0">{label}</span>
        {!open && selectedNames.length > 0 && (
          <span className="truncate text-accent">· {selectedNames.join(", ")}</span>
        )}
      </button>
      {/* Animating grid rows from 0fr to 1fr gives a height transition without measuring. */}
      <div
        id={contentId}
        inert={!open}
        className={cx(
          "grid transition-[grid-template-rows] duration-200 ease-out",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="overflow-hidden">
          <div className="grid grid-cols-2 gap-1.5 pt-1.5 pb-0.5">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function AlgorithmPicker() {
  const { visualizer } = useServices();
  const { config } = useSnapshot();
  const race = config.mode === "race";
  const selected = race ? config.raceIds : [config.algorithmId];

  return (
    <Panel
      title={race ? "Racers" : "Algorithm"}
      icon={<ListOrdered size={14} />}
      actions={
        race && (
          <span className="text-xs text-muted">
            {config.raceIds.length} of {RACE_LIMITS.max}
          </span>
        )
      }
    >
      <div role="group" aria-label={race ? "Racers" : "Algorithm"} className="space-y-2">
        {groupByFamily(visualizer.algorithms).map(([family, algorithms]) => (
          <FamilyGroup
            key={family}
            label={FAMILY_LABELS[family]}
            selectedNames={algorithms
              .filter((a) => selected.includes(a.id))
              .map((a) => a.info.name)}
          >
            {algorithms.map((a) => {
              const on = selected.includes(a.id);
              const blocked = race && !on && config.raceIds.length >= RACE_LIMITS.max;
              return (
                <button
                  key={a.id}
                  type="button"
                  role={race ? "checkbox" : "radio"}
                  aria-checked={on}
                  disabled={blocked}
                  onClick={() =>
                    race ? visualizer.toggleRaceAlgorithm(a.id) : visualizer.selectAlgorithm(a.id)
                  }
                  className={cx(
                    "rounded-xl border px-3 py-2 text-left text-[13px] leading-tight font-medium transition",
                    on
                      ? "border-accent/70 bg-accent/15 text-fg shadow-[0_0_0_1px_var(--accent)_inset]"
                      : "border-line bg-surface text-fg/75 hover:border-fg/20 hover:text-fg",
                    blocked && "cursor-not-allowed opacity-40",
                  )}
                >
                  {a.info.name}
                </button>
              );
            })}
          </FamilyGroup>
        ))}
      </div>
    </Panel>
  );
}

export function InputPanel() {
  const { visualizer } = useServices();
  const { config } = useSnapshot();
  return (
    <Panel title="Array" icon={<SlidersHorizontal size={14} />}>
      <div className="space-y-4">
        <Slider
          label="Size"
          value={config.size}
          min={SIZE_LIMITS.min}
          max={SIZE_LIMITS.max}
          onChange={(v) => visualizer.setSize(v)}
          display={config.size}
        />
        <Segmented
          label="Starting order"
          value={config.inputId}
          options={visualizer.inputGenerators.map((g) => ({ id: g.id, label: g.label }))}
          onChange={(id) => visualizer.setInput(id)}
        />
        <div className="flex gap-2">
          <TextButton title="New array (N)" onClick={() => visualizer.newArray()}>
            <Dices size={15} /> New
          </TextButton>
          <TextButton title="Shuffle what is on screen (S)" onClick={() => visualizer.shuffle()}>
            <Shuffle size={15} /> Shuffle
          </TextButton>
          <TextButton title="Reverse what is on screen (R)" onClick={() => visualizer.reverse()}>
            <ArrowLeftRight size={15} /> Reverse
          </TextButton>
        </div>
      </div>
    </Panel>
  );
}

export function StatsPanel() {
  const lane = useSnapshot().lanes[0];
  if (!lane) return null;
  const stats = [
    {
      label: "Comparisons",
      value: lane.counts.comparisons,
      total: lane.totals.comparisons,
      color: "bg-compare",
    },
    { label: "Swaps", value: lane.counts.swaps, total: lane.totals.swaps, color: "bg-swap" },
    { label: "Writes", value: lane.counts.writes, total: lane.totals.writes, color: "bg-write" },
  ];
  return (
    <div className="grid grid-cols-3 gap-2">
      {stats.map((s) => (
        <div key={s.label} className="panel px-3 py-3">
          <div className="flex items-center gap-1.5 text-[11px] tracking-wide text-muted uppercase">
            <span className={cx("size-1.5 rounded-full", s.color)} />
            {s.label}
          </div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums">
            {s.value.toLocaleString()}
          </div>
          <div className="font-mono text-[11px] text-muted tabular-nums">
            of {s.total.toLocaleString()}
          </div>
        </div>
      ))}
    </div>
  );
}
