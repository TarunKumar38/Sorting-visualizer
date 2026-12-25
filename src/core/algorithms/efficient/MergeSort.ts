import type { TrackedArray } from "../../recording/TrackedArray";
import { Pseudocode } from "../Pseudocode";
import { mergeRuns } from "../shared/merge";
import { SortAlgorithm, type AlgorithmInfo } from "../SortAlgorithm";

export class MergeSort extends SortAlgorithm {
  readonly info: AlgorithmInfo = {
    id: "merge",
    name: "Merge sort",
    family: "efficient",
    summary:
      "Splits the array in half, sorts each half, then merges the two sorted halves through a buffer. Always O(n log n) and stable, at the cost of O(n) extra memory.",
    complexity: { best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(n)" },
    stable: true,
    inPlace: false,
  };

  readonly pseudocode = new Pseudocode([
    "mergeSort(lo, hi):",
    "  if lo >= hi: return",
    "  mid = (lo + hi) / 2",
    "  mergeSort(lo, mid); mergeSort(mid + 1, hi)",
    ["copy", "  aux = copy of a[lo..hi]"],
    "  i = lo; j = mid + 1",
    "  for k from lo to hi:",
    ["takeRight", "    if i > mid: a[k] = aux[j++]"],
    ["takeLeft", "    elif j > hi: a[k] = aux[i++]"],
    ["compare", "    elif aux[j] < aux[i]: a[k] = aux[j++]"],
    ["takeLeftAfterCompare", "    else: a[k] = aux[i++]"],
  ]);

  protected sort(a: TrackedArray): void {
    this.mergeSort(a, new Array<number>(a.length), 0, a.length - 1);
  }

  private mergeSort(a: TrackedArray, aux: number[], lo: number, hi: number): void {
    if (lo >= hi) return;
    const mid = (lo + hi) >> 1;
    this.mergeSort(a, aux, lo, mid);
    this.mergeSort(a, aux, mid + 1, hi);
    mergeRuns(a, aux, lo, mid, hi, this.pseudocode.at);
  }
}
