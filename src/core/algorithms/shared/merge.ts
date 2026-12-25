import type { TrackedArray } from "../../recording/TrackedArray";
import type { LineMap } from "../Pseudocode";

export type MergeLines = LineMap<
  "copy" | "takeRight" | "takeLeft" | "compare" | "takeLeftAfterCompare"
>;

/**
 * Stable merge of the sorted runs a[lo..mid] and a[mid+1..hi] through
 * `aux`. Shared by merge sort and Timsort.
 */
export function mergeRuns(
  a: TrackedArray,
  aux: number[],
  lo: number,
  mid: number,
  hi: number,
  L: MergeLines,
): void {
  a.focus(lo, hi, L.copy);
  for (let k = lo; k <= hi; k++) aux[k] = a.peek(k);
  let i = lo;
  let j = mid + 1;
  for (let k = lo; k <= hi; k++) {
    if (i > mid) a.write(k, aux[j++], L.takeRight);
    else if (j > hi) a.write(k, aux[i++], L.takeLeft);
    else if (a.compareValues(i, aux[i], j, aux[j], L.compare) > 0) a.write(k, aux[j++], L.compare);
    else a.write(k, aux[i++], L.takeLeftAfterCompare);
  }
}
