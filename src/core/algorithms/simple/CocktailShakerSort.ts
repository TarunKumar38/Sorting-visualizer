import type { TrackedArray } from "../../recording/TrackedArray";
import { Pseudocode } from "../Pseudocode";
import { SortAlgorithm, type AlgorithmInfo } from "../SortAlgorithm";

export class CocktailShakerSort extends SortAlgorithm {
  readonly info: AlgorithmInfo = {
    id: "cocktail",
    name: "Cocktail shaker sort",
    family: "simple",
    summary:
      "Bubble sort in both directions: a forward pass carries the largest value right, a backward pass carries the smallest left. Small values near the end move faster than in bubble sort.",
    complexity: { best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    stable: true,
    inPlace: true,
  };

  readonly pseudocode = new Pseudocode([
    "lo = 0; hi = n - 1",
    "while lo < hi:",
    "  for j from lo to hi - 1:",
    ["forward", "    if a[j] > a[j + 1]: swap them"],
    ["hiSorted", "  a[hi] is in place; hi -= 1"],
    "  for j from hi down to lo + 1:",
    ["backward", "    if a[j - 1] > a[j]: swap them"],
    ["loSorted", "  a[lo] is in place; lo += 1"],
    "  if nothing was swapped: stop",
  ]);

  protected sort(a: TrackedArray): void {
    const L = this.pseudocode.at;
    let lo = 0;
    let hi = a.length - 1;
    while (lo < hi) {
      let swapped = false;
      for (let j = lo; j < hi; j++) {
        if (a.compare(j, j + 1, L.forward) > 0) {
          a.swap(j, j + 1, L.forward);
          swapped = true;
        }
      }
      a.markSorted(hi, L.hiSorted);
      hi--;
      for (let j = hi; j > lo; j--) {
        if (a.compare(j - 1, j, L.backward) > 0) {
          a.swap(j - 1, j, L.backward);
          swapped = true;
        }
      }
      a.markSorted(lo, L.loSorted);
      lo++;
      if (!swapped) return;
    }
  }
}
