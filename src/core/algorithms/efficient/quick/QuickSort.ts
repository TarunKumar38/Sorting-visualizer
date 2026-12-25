import type { TrackedArray } from "../../../recording/TrackedArray";
import { Pseudocode } from "../../Pseudocode";
import { SortAlgorithm, type AlgorithmInfo, type SortContext } from "../../SortAlgorithm";
import { lomutoPartition } from "./partition";
import type { PivotStrategy } from "./PivotStrategy";

function quickSortPseudocode(pivot: PivotStrategy) {
  return new Pseudocode([
    ["focus", "quickSort(lo, hi):"],
    "  if lo >= hi: return",
    ["choose", `  ${pivot.pseudocode}; swap a[p], a[hi]`],
    "  i = lo",
    "  for j from lo to hi - 1:",
    ["compare", "    if a[j] < a[hi]:"],
    ["swap", "      swap a[i], a[j]; i += 1"],
    ["place", "  swap a[i], a[hi]   // pivot is in place"],
    "  quickSort(lo, i - 1); quickSort(i + 1, hi)",
  ]);
}

/** Lomuto-partition quicksort, parameterised by a pivot strategy. */
export class QuickSort extends SortAlgorithm {
  readonly info: AlgorithmInfo;
  readonly pseudocode: ReturnType<typeof quickSortPseudocode>;
  private readonly pivot: PivotStrategy;

  constructor(pivot: PivotStrategy) {
    super();
    this.pivot = pivot;
    this.info = {
      id: `quick-${pivot.id}`,
      name: `Quick sort (${pivot.name})`,
      family: "efficient",
      summary: `Picks a pivot, moves smaller values to its left and larger to its right, then sorts each side. ${pivot.note}`,
      complexity: { best: "O(n log n)", average: "O(n log n)", worst: "O(n²)", space: "O(log n)" },
      stable: false,
      inPlace: true,
      markerLabel: "Pivot",
    };
    this.pseudocode = quickSortPseudocode(pivot);
  }

  protected sort(a: TrackedArray, ctx: SortContext): void {
    this.quickSort(a, 0, a.length - 1, ctx);
  }

  private quickSort(a: TrackedArray, lo: number, hi: number, ctx: SortContext): void {
    const L = this.pseudocode.at;
    if (lo > hi) return;
    if (lo === hi) {
      a.markSorted(lo, L.focus);
      return;
    }
    a.focus(lo, hi, L.focus);
    const p = lomutoPartition(a, lo, hi, this.pivot, ctx, L);
    this.quickSort(a, lo, p - 1, ctx);
    this.quickSort(a, p + 1, hi, ctx);
  }
}
