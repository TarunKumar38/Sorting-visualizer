import type { TrackedArray } from "../../recording/TrackedArray";
import { Pseudocode } from "../Pseudocode";
import { heapSortRange } from "../shared/heap";
import { insertionSortRange } from "../shared/insertion";
import { SortAlgorithm, type AlgorithmInfo, type SortContext } from "../SortAlgorithm";
import { lomutoPartition } from "./quick/partition";
import type { PivotStrategy } from "./quick/PivotStrategy";

/** Ranges this small are left for the final insertion sort. */
export const SMALL_RANGE = 16;

/**
 * Introsort: quicksort that falls back to heap sort when recursion gets
 * too deep, then finishes with insertion sort. Composed from the same
 * partition, heap and insertion helpers as the standalone algorithms.
 */
export class IntroSort extends SortAlgorithm {
  readonly info: AlgorithmInfo = {
    id: "intro",
    name: "Introsort",
    family: "efficient",
    summary:
      "The hybrid behind C++ std::sort. It runs quicksort, switches to heap sort when recursion gets too deep so the worst case stays O(n log n), and leaves small ranges for one final insertion sort. Pick Few unique with 120 or more values to see the heap sort fallback.",
    complexity: {
      best: "O(n log n)",
      average: "O(n log n)",
      worst: "O(n log n)",
      space: "O(log n)",
    },
    stable: false,
    inPlace: true,
    markerLabel: "Pivot",
  };

  readonly pseudocode = new Pseudocode([
    ["focus", "introSort(lo, hi, depth):"],
    "  while hi - lo + 1 > 16:",
    ["fallback", "    if depth == 0: heapSort(lo, hi); return"],
    ["choose", "    p = median of a[lo], a[mid], a[hi]; swap a[p], a[hi]"],
    ["compare", "    partition: for j in lo..hi - 1: if a[j] < a[hi]"],
    ["swap", "      swap a[i], a[j]; i += 1"],
    ["place", "    swap a[i], a[hi]   // pivot in place; depth -= 1"],
    "    introSort(i + 1, hi, depth); hi = i - 1",
    ["heap", "heapSort: compare a parent with its larger child"],
    ["heapSwap", "  swap parent and child"],
    ["heapExtract", "  move the root to the end; it is final"],
    "start: introSort(0, n - 1, 2 · log₂ n)",
    ["insCompare", "finish: insertion sort everything, while a[j - 1] > a[j]"],
    ["insSwap", "  swap a[j - 1], a[j]"],
  ]);

  private readonly pivot: PivotStrategy;

  constructor(pivot: PivotStrategy) {
    super();
    this.pivot = pivot;
  }

  protected sort(a: TrackedArray, ctx: SortContext): void {
    const L = this.pseudocode.at;
    const n = a.length;
    if (n < 2) return;
    this.introSort(a, 0, n - 1, 2 * Math.floor(Math.log2(n)), ctx);
    a.focus(0, n - 1, L.insCompare);
    insertionSortRange(a, 0, n - 1, { compare: L.insCompare, swap: L.insSwap });
  }

  private introSort(
    a: TrackedArray,
    lo: number,
    hi: number,
    depth: number,
    ctx: SortContext,
  ): void {
    const L = this.pseudocode.at;
    while (hi - lo + 1 > SMALL_RANGE) {
      a.focus(lo, hi, L.focus);
      if (depth === 0) {
        a.focus(lo, hi, L.fallback);
        heapSortRange(a, lo, hi, {
          child: L.heap,
          compare: L.heap,
          swap: L.heapSwap,
          extract: L.heapExtract,
          sorted: L.heapExtract,
        });
        return;
      }
      depth--;
      const p = lomutoPartition(a, lo, hi, this.pivot, ctx, L);
      this.introSort(a, p + 1, hi, depth, ctx);
      hi = p - 1;
    }
  }
}
