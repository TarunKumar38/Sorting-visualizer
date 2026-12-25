import { cx } from "./primitives";

export function Legend({ markerLabel, className }: { markerLabel?: string; className?: string }) {
  const items = [
    { label: "Compare", className: "bg-compare" },
    { label: "Swap", className: "bg-swap" },
    { label: "Write", className: "bg-write" },
    ...(markerLabel ? [{ label: markerLabel, className: "bg-marker" }] : []),
    { label: "Sorted", className: "bg-sorted" },
    { label: "Unsorted", className: "bg-gradient-to-r from-bar-from to-bar-to" },
  ];
  return (
    <ul className={cx("flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted", className)}>
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5">
          <span className={cx("size-2.5 rounded-[3px]", i.className)} />
          {i.label}
        </li>
      ))}
    </ul>
  );
}
