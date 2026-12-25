import type { TrackedArray } from "../../recording/TrackedArray";
import { Pseudocode } from "../Pseudocode";
import { insertionSortRange } from "../shared/insertion";
import { SortAlgorithm, type AlgorithmInfo } from "../SortAlgorithm";

export class InsertionSort extends SortAlgorithm {
  readonly info: AlgorithmInfo = {
    id: "insertion",
    name: "Insertion sort",
    family: "simple",
    summary:
      "Grows a sorted prefix one item at a time, moving each new item left until it fits. Very fast on nearly sorted input. Shown here with swaps instead of shifts so every frame is a valid array.",
    complexity: { best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    stable: true,
    inPlace: true,
  };

  readonly pseudocode = new Pseudocode([
    ["outer", "for i from 1 to n - 1:"],
    "  j = i",
    ["compare", "  while j > 0 and a[j - 1] > a[j]:"],
    ["swap", "    swap a[j - 1], a[j]"],
    "    j -= 1",
  ]);

  protected sort(a: TrackedArray): void {
    insertionSortRange(a, 0, a.length - 1, this.pseudocode.at);
  }
}
