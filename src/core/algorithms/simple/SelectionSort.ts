import type { TrackedArray } from "../../recording/TrackedArray";
import { Pseudocode } from "../Pseudocode";
import { SortAlgorithm, type AlgorithmInfo } from "../SortAlgorithm";

export class SelectionSort extends SortAlgorithm {
  readonly info: AlgorithmInfo = {
    id: "selection",
    name: "Selection sort",
    family: "simple",
    summary:
      "Finds the smallest value in the unsorted part and swaps it to the front. Always makes about n²/2 comparisons but at most n - 1 swaps.",
    complexity: { best: "O(n²)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    stable: false,
    inPlace: true,
    markerLabel: "Current minimum",
  };

  readonly pseudocode = new Pseudocode([
    ["outer", "for i from 0 to n - 2:"],
    ["min", "  min = i"],
    "  for j from i + 1 to n - 1:",
    ["compare", "    if a[j] < a[min]:"],
    ["newMin", "      min = j"],
    ["swap", "  swap a[i], a[min]"],
    ["sorted", "  a[i] is in its final place"],
  ]);

  protected sort(a: TrackedArray): void {
    const L = this.pseudocode.at;
    const n = a.length;
    for (let i = 0; i < n - 1; i++) {
      a.focus(i, n - 1, L.outer);
      let min = i;
      a.setMarker(min, L.min);
      for (let j = i + 1; j < n; j++) {
        if (a.compare(j, min, L.compare) < 0) {
          min = j;
          a.setMarker(min, L.newMin);
        }
      }
      if (min !== i) a.swap(i, min, L.swap);
      a.markSorted(i, L.sorted);
    }
  }
}
