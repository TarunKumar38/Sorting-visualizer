import type { TrackedArray } from "../../recording/TrackedArray";
import type { LineMap } from "../Pseudocode";

export type HeapLines = LineMap<"child" | "compare" | "swap" | "extract" | "sorted">;

/** Restores the max-heap below `start` in a heap stored at a[base..base+size-1]. */
function siftDown(a: TrackedArray, base: number, start: number, size: number, L: HeapLines): void {
  let i = start;
  for (;;) {
    let c = 2 * i + 1;
    if (c >= size) return;
    if (c + 1 < size && a.compare(base + c + 1, base + c, L.child) > 0) c++;
    if (a.compare(base + c, base + i, L.compare) <= 0) return;
    a.swap(base + i, base + c, L.swap);
    i = c;
  }
}

/** Heap sort of a[lo..hi]. Shared by heap sort and introsort's fallback. */
export function heapSortRange(a: TrackedArray, lo: number, hi: number, L: HeapLines): void {
  const size = hi - lo + 1;
  if (size <= 0) return;
  for (let i = (size >> 1) - 1; i >= 0; i--) siftDown(a, lo, i, size, L);
  for (let end = size - 1; end > 0; end--) {
    a.swap(lo, lo + end, L.extract);
    a.markSorted(lo + end, L.sorted);
    a.focus(lo, lo + end - 1, L.extract);
    siftDown(a, lo, 0, end, L);
  }
  a.markSorted(lo, L.sorted);
}
