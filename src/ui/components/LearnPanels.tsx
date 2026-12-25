import { Check, Code, Info, X } from "lucide-react";
import { useSnapshot } from "../services";
import { cx, Panel } from "./primitives";

export function PseudocodePanel() {
  const lane = useSnapshot().lanes[0];
  if (!lane) return null;
  return (
    <Panel title="Pseudocode" icon={<Code size={14} />}>
      <ol className="overflow-x-auto rounded-xl border border-line bg-bg/40 py-2 font-mono text-[13px] leading-6">
        {lane.pseudocode.map((line, i) => {
          const active = i === lane.activeLine;
          return (
            <li
              key={i}
              aria-current={active ? "step" : undefined}
              className={cx(
                "flex border-l-2 pr-4 whitespace-pre transition-colors duration-100",
                active ? "border-accent bg-accent/15 text-fg" : "border-transparent text-fg/65",
              )}
            >
              <span className="w-10 shrink-0 pr-3 text-right text-muted/60 select-none">
                {i + 1}
              </span>
              {line}
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}

export function InfoPanel() {
  const lane = useSnapshot().lanes[0];
  if (!lane) return null;
  const { complexity, stable, inPlace, summary } = lane.algorithm;
  const cells = [
    ["Best", complexity.best],
    ["Average", complexity.average],
    ["Worst", complexity.worst],
    ["Space", complexity.space],
  ];
  const flags = [
    ["Stable", stable],
    ["In place", inPlace],
  ] as const;
  return (
    <Panel title="About" icon={<Info size={14} />}>
      <p className="text-sm leading-relaxed text-fg/85">{summary}</p>
      <dl className="mt-4 grid grid-cols-2 gap-2">
        {cells.map(([k, v]) => (
          <div
            key={k}
            className="flex items-baseline justify-between gap-2 rounded-xl border border-line bg-surface px-3 py-2"
          >
            <dt className="text-xs text-muted">{k}</dt>
            <dd className="font-mono text-[13px] font-medium whitespace-nowrap">{v}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-3 flex gap-2">
        {flags.map(([label, on]) => (
          <li
            key={label}
            className={cx(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
              on ? "bg-sorted/15 text-sorted" : "bg-fg/10 text-muted",
            )}
          >
            {on ? <Check size={12} /> : <X size={12} />} {label}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
