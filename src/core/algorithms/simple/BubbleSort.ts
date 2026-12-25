import type { TrackedArray } from "../../recording/TrackedArray";
import { Pseudocode } from "../Pseudocode";
import { SortAlgorithm, type AlgorithmInfo } from "../SortAlgorithm";

export class BubbleSort extends SortAlgorithm {
  readonly info: AlgorithmInfo = {
    id: "bubble",
    name: "Bubble sort",
    family: "simple",
    summary:
      "Walks the array swapping neighbours that are out of order, so the largest value bubbles to the end on each pass. Stops early when a pass makes no swaps.",
    complexity: { best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    stable: true,
    inPlace: true,
  };

  readonly pseudocode = new Pseudocode([
    "for i from 0 to n - 2:",
    "  swapped = false",
    "  for j from 0 to n - i - 2:",
    ["compare", "    if a[j] > a[j + 1]:"],
    ["swap", "      swap a[j], a[j + 1]; swapped = true"],
    ["sorted", "  a[n - 1 - i] is in its final place"],
    "  if not swapped: stop",
  ]);

  protected sort(a: TrackedArray): void {
    const L = this.pseudocode.at;
    const n = a.length;
    for (let i = 0; i < n - 1; i++) {
      let swapped = false;
      for (let j = 0; j < n - i - 1; j++) {
        if (a.compare(j, j + 1, L.compare) > 0) {
          a.swap(j, j + 1, L.swap);
          swapped = true;
        }
      }
      a.markSorted(n - 1 - i, L.sorted);
      if (!swapped) return;
    }
  }
}
