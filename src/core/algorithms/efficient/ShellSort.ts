import type { TrackedArray } from "../../recording/TrackedArray";
import { Pseudocode } from "../Pseudocode";
import { SortAlgorithm, type AlgorithmInfo } from "../SortAlgorithm";

/** Ciura's gap sequence, extended by ×2.25 for large arrays. */
export function ciuraGaps(n: number): number[] {
  const gaps = [1, 4, 10, 23, 57, 132, 301, 701];
  while (gaps[gaps.length - 1] * 2.25 < n) gaps.push(Math.floor(gaps[gaps.length - 1] * 2.25));
  return gaps.filter((g) => g < n).reverse();
}

export class ShellSort extends SortAlgorithm {
  readonly info: AlgorithmInfo = {
    id: "shell",
    name: "Shell sort",
    family: "efficient",
    summary:
      "Insertion sort over items a gap apart, with the gap shrinking to 1. Early passes move items long distances cheaply, so the final insertion pass has little left to do.",
    complexity: { best: "O(n log n)", average: "≈ O(n^1.3)", worst: "O(n²)", space: "O(1)" },
    stable: false,
    inPlace: true,
  };

  readonly pseudocode = new Pseudocode([
    "gaps = 701, 301, 132, 57, 23, 10, 4, 1",
    "for each gap smaller than n:",
    "  for i from gap to n - 1:",
    "    j = i",
    ["compare", "    while j >= gap and a[j - gap] > a[j]:"],
    ["swap", "      swap a[j - gap], a[j]"],
    "      j -= gap",
  ]);

  protected sort(a: TrackedArray): void {
    const L = this.pseudocode.at;
    for (const gap of ciuraGaps(a.length)) {
      for (let i = gap; i < a.length; i++) {
        let j = i;
        while (j >= gap && a.compare(j - gap, j, L.compare) > 0) {
          a.swap(j - gap, j, L.swap);
          j -= gap;
        }
      }
    }
  }
}
