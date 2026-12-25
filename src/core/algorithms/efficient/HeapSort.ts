import type { TrackedArray } from "../../recording/TrackedArray";
import { Pseudocode } from "../Pseudocode";
import { heapSortRange } from "../shared/heap";
import { SortAlgorithm, type AlgorithmInfo } from "../SortAlgorithm";

export class HeapSort extends SortAlgorithm {
  readonly info: AlgorithmInfo = {
    id: "heap",
    name: "Heap sort",
    family: "efficient",
    summary:
      "Arranges the array into a max-heap, then repeatedly swaps the root (the largest value) to the end and repairs the heap. O(n log n) in every case with no extra memory.",
    complexity: { best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(1)" },
    stable: false,
    inPlace: true,
  };

  readonly pseudocode = new Pseudocode([
    "for i from n / 2 - 1 down to 0: siftDown(i, n)",
    "for end from n - 1 down to 1:",
    ["extract", "  swap a[0], a[end]"],
    ["sorted", "  a[end] is in its final place"],
    "  siftDown(0, end)",
    "siftDown(i, size):",
    ["child", "  c = the larger child of i"],
    ["compare", "  if a[c] > a[i]:"],
    ["swap", "    swap a[i], a[c]; i = c; repeat"],
  ]);

  protected sort(a: TrackedArray): void {
    heapSortRange(a, 0, a.length - 1, this.pseudocode.at);
  }
}
