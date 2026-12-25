import type { TrackedArray } from "../../../recording/TrackedArray";
import { Pseudocode } from "../../Pseudocode";
import { SortAlgorithm, type AlgorithmInfo, type SortContext } from "../../SortAlgorithm";
import type { PivotStrategy } from "./PivotStrategy";

function threeWayPseudocode(pivot: PivotStrategy) {
  return new Pseudocode([
    ["focus", "quickSort3(lo, hi):"],
    "  if lo >= hi: return",
    ["choose", `  ${pivot.pseudocode}; swap a[lo], a[p]`],
    "  lt = lo; gt = hi; i = lo + 1",
    "  while i <= gt:",
    ["compare", "    compare a[i] with the pivot a[lt]"],
    ["less", "    smaller: swap a[lt], a[i]; lt += 1; i += 1"],
    ["greater", "    larger:  swap a[i], a[gt]; gt -= 1"],
    "    equal:   i += 1",
    ["sorted", "  a[lt..gt] all equal the pivot and are final"],
    "  quickSort3(lo, lt - 1); quickSort3(gt + 1, hi)",
  ]);
}

/** Dijkstra's three-way ("Dutch national flag") partition quicksort. */
export class ThreeWayQuickSort extends SortAlgorithm {
  readonly info: AlgorithmInfo = {
    id: "quick-3way",
    name: "Quick sort (3-way)",
    family: "efficient",
    summary:
      "Dijkstra's Dutch national flag partition splits each range into values less than, equal to and greater than the pivot. All values equal to the pivot are finished in one pass, so inputs with many duplicates sort far faster than with a two-way partition. Try Few unique.",
    complexity: { best: "O(n)", average: "O(n log n)", worst: "O(n²)", space: "O(log n)" },
    stable: false,
    inPlace: true,
    markerLabel: "Pivot",
  };

  readonly pseudocode: ReturnType<typeof threeWayPseudocode>;
  private readonly pivot: PivotStrategy;

  constructor(pivot: PivotStrategy) {
    super();
    this.pivot = pivot;
    this.pseudocode = threeWayPseudocode(pivot);
  }

  protected sort(a: TrackedArray, ctx: SortContext): void {
    this.quickSort3(a, 0, a.length - 1, ctx);
  }

  private quickSort3(a: TrackedArray, lo: number, hi: number, ctx: SortContext): void {
    const L = this.pseudocode.at;
    if (lo > hi) return;
    if (lo === hi) {
      a.markSorted(lo, L.sorted);
      return;
    }
    a.focus(lo, hi, L.focus);
    const p = this.pivot.choose(a, lo, hi, ctx, L.choose);
    if (p !== lo) a.swap(lo, p, L.choose);
    a.setMarker(lo, L.choose);

    // Invariant: a[lo..lt-1] < pivot, a[lt..i-1] == pivot, a[gt+1..hi] > pivot.
    let lt = lo;
    let gt = hi;
    let i = lo + 1;
    while (i <= gt) {
      const c = a.compare(i, lt, L.compare);
      if (c < 0) {
        a.swap(lt, i, L.less);
        lt++;
        i++;
        a.setMarker(lt, L.less);
      } else if (c > 0) {
        a.swap(i, gt, L.greater);
        gt--;
      } else {
        i++;
      }
    }
    for (let k = lt; k <= gt; k++) a.markSorted(k, L.sorted);

    this.quickSort3(a, lo, lt - 1, ctx);
    this.quickSort3(a, gt + 1, hi, ctx);
  }
}
