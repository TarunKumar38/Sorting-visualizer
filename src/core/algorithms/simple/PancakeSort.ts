import type { TrackedArray } from "../../recording/TrackedArray";
import { Pseudocode } from "../Pseudocode";
import { SortAlgorithm, type AlgorithmInfo } from "../SortAlgorithm";

export class PancakeSort extends SortAlgorithm {
  readonly info: AlgorithmInfo = {
    id: "pancake",
    name: "Pancake sort",
    family: "simple",
    summary:
      "The only move allowed is flipping the top k pancakes of a stack, which reverses a prefix of the array. Each round flips the largest remaining value to the front, then flips it down to its place. It needs at most 2n − 3 flips.",
    complexity: { best: "O(n²)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    stable: false,
    inPlace: true,
    markerLabel: "Largest so far",
  };

  readonly pseudocode = new Pseudocode([
    ["outer", "for size from n down to 2:"],
    ["max", "  m = index of the largest value in a[0..size - 1]"],
    ["flipMax", "  flip(0, m)          // largest goes to the front"],
    ["flipSize", "  flip(0, size - 1)   // then down to the end"],
    ["sorted", "  a[size - 1] is in its final place"],
  ]);

  protected sort(a: TrackedArray): void {
    const L = this.pseudocode.at;
    for (let size = a.length; size > 1; size--) {
      a.focus(0, size - 1, L.outer);
      let m = 0;
      a.setMarker(m, L.max);
      for (let i = 1; i < size; i++) {
        if (a.compare(i, m, L.max) > 0) {
          m = i;
          a.setMarker(m, L.max);
        }
      }
      if (m !== size - 1) {
        if (m > 0) this.flip(a, m, L.flipMax);
        this.flip(a, size - 1, L.flipSize);
      }
      a.markSorted(size - 1, L.sorted);
    }
  }

  /** Reverses a[0..hi]. */
  private flip(a: TrackedArray, hi: number, line: number): void {
    for (let lo = 0; lo < hi; lo++, hi--) a.swap(lo, hi, line);
  }
}
