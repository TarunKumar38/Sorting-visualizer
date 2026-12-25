import type { TrackedArray } from "../../recording/TrackedArray";
import { Pseudocode } from "../Pseudocode";
import { SortAlgorithm, type AlgorithmInfo } from "../SortAlgorithm";

export class OddEvenSort extends SortAlgorithm {
  readonly info: AlgorithmInfo = {
    id: "odd-even",
    name: "Odd-even sort",
    family: "simple",
    summary:
      "Also called brick sort. It alternates a pass over the odd-indexed neighbour pairs with a pass over the even ones. The pairs in one pass never overlap, so parallel hardware can run a whole pass at once.",
    complexity: { best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    stable: true,
    inPlace: true,
  };

  readonly pseudocode = new Pseudocode([
    "sorted = false",
    "while not sorted:",
    "  sorted = true   // until a pass below swaps",
    ["odd", "  for i = 1, 3, 5, …: if a[i] > a[i + 1]: swap them"],
    ["even", "  for i = 0, 2, 4, …: if a[i] > a[i + 1]: swap them"],
  ]);

  protected sort(a: TrackedArray): void {
    const L = this.pseudocode.at;
    let sorted = false;
    while (!sorted) {
      const oddClean = this.pass(a, 1, L.odd);
      const evenClean = this.pass(a, 0, L.even);
      sorted = oddClean && evenClean;
    }
  }

  /** Compares and swaps the pairs starting at `first`, `first + 2`, …; returns true if nothing moved. */
  private pass(a: TrackedArray, first: number, line: number): boolean {
    let clean = true;
    for (let i = first; i + 1 < a.length; i += 2) {
      if (a.compare(i, i + 1, line) > 0) {
        a.swap(i, i + 1, line);
        clean = false;
      }
    }
    return clean;
  }
}
