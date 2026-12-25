import type { TrackedArray } from "../../recording/TrackedArray";
import { Pseudocode } from "../Pseudocode";
import { SortAlgorithm, type AlgorithmInfo } from "../SortAlgorithm";

const SHRINK = 1.3;

export class CombSort extends SortAlgorithm {
  readonly info: AlgorithmInfo = {
    id: "comb",
    name: "Comb sort",
    family: "simple",
    summary:
      "Bubble sort with a gap that starts at n and shrinks by 1.3 each pass, so small values stuck near the end move quickly. Finishes with gap-1 passes like bubble sort. p in the average case is the number of gap passes; in practice it runs close to n log n.",
    complexity: { best: "O(n log n)", average: "Ω(n²/2ᵖ)", worst: "O(n²)", space: "O(1)" },
    stable: false,
    inPlace: true,
  };

  readonly pseudocode = new Pseudocode([
    "gap = n; sorted = false",
    "while not sorted:",
    "  gap = max(1, floor(gap / 1.3))",
    "  sorted = (gap == 1)",
    "  for i from 0 to n - gap - 1:",
    ["compare", "    if a[i] > a[i + gap]:"],
    ["swap", "      swap a[i], a[i + gap]; sorted = false"],
  ]);

  protected sort(a: TrackedArray): void {
    const L = this.pseudocode.at;
    const n = a.length;
    let gap = n;
    let sorted = false;
    while (!sorted) {
      gap = Math.max(1, Math.floor(gap / SHRINK));
      sorted = gap === 1;
      for (let i = 0; i + gap < n; i++) {
        if (a.compare(i, i + gap, L.compare) > 0) {
          a.swap(i, i + gap, L.swap);
          sorted = false;
        }
      }
    }
  }
}
