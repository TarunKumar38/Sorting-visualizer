import type { TrackedArray } from "../../../recording/TrackedArray";
import type { LineMap } from "../../Pseudocode";
import type { SortContext } from "../../SortAlgorithm";
import type { PivotStrategy } from "./PivotStrategy";

export type PartitionLines = LineMap<"choose" | "compare" | "swap" | "place">;

/**
 * Lomuto partition of a[lo..hi] around a pivot picked by `pivot`. Returns
 * the pivot's final index, which is marked sorted. Shared by quicksort and
 * introsort.
 */
export function lomutoPartition(
  a: TrackedArray,
  lo: number,
  hi: number,
  pivot: PivotStrategy,
  ctx: SortContext,
  L: PartitionLines,
): number {
  const p = pivot.choose(a, lo, hi, ctx, L.choose);
  if (p !== hi) a.swap(p, hi, L.choose);
  a.setMarker(hi, L.choose);

  let i = lo;
  for (let j = lo; j < hi; j++) {
    if (a.compare(j, hi, L.compare) < 0) {
      if (i !== j) a.swap(i, j, L.swap);
      i++;
    }
  }
  if (i !== hi) a.swap(i, hi, L.place);
  a.markSorted(i, L.place);
  return i;
}
