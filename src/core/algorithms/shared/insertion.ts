import type { TrackedArray } from "../../recording/TrackedArray";
import type { LineMap } from "../Pseudocode";

/**
 * Insertion sort of a[lo..hi], with swaps so every frame is a valid array.
 * Used by insertion sort itself, and by bucket sort, Timsort and introsort
 * for their small ranges. If `outer` is given, each pass focuses a[lo..i].
 */
export function insertionSortRange(
  a: TrackedArray,
  lo: number,
  hi: number,
  L: LineMap<"compare" | "swap"> & { outer?: number },
): void {
  for (let i = lo + 1; i <= hi; i++) {
    if (L.outer !== undefined) a.focus(lo, i, L.outer);
    let j = i;
    while (j > lo && a.compare(j - 1, j, L.compare) > 0) {
      a.swap(j - 1, j, L.swap);
      j--;
    }
  }
}
