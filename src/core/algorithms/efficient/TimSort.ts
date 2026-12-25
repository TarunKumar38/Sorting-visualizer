import type { TrackedArray } from "../../recording/TrackedArray";
import { Pseudocode } from "../Pseudocode";
import { insertionSortRange } from "../shared/insertion";
import { mergeRuns } from "../shared/merge";
import { SortAlgorithm, type AlgorithmInfo } from "../SortAlgorithm";

/** Real Timsort picks 32–64; 16 keeps the merge phase visible on small arrays. */
export const MIN_RUN = 16;

type Run = readonly [lo: number, hi: number];

/**
 * Simplified Timsort: natural runs, minrun extension with insertion sort,
 * then pairwise merging. It leaves out the run-stack invariants and
 * galloping mode of the real algorithm.
 */
export class TimSort extends SortAlgorithm {
  readonly info: AlgorithmInfo = {
    id: "tim",
    name: "Timsort",
    family: "efficient",
    summary:
      "The hybrid used by Python, Java and V8. It finds runs that are already in order (reversing descending ones), grows short runs with insertion sort, then merges neighbouring runs. Simplified here: minrun is 16 and runs merge in pairs, without galloping.",
    complexity: { best: "O(n)", average: "O(n log n)", worst: "O(n log n)", space: "O(n)" },
    stable: true,
    inPlace: false,
  };

  readonly pseudocode = new Pseudocode([
    "minrun = 16   (real Timsort picks 32 to 64)",
    ["findRun", "find the next natural run of ascending values"],
    ["reverse", "  if it is strictly descending, reverse it"],
    ["insCompare", "  extend it to minrun by insertion: a[j-1] > a[j]?"],
    ["insSwap", "    swap a[j - 1], a[j]"],
    "while there is more than one run:",
    "  merge each pair of neighbouring runs:",
    ["copy", "    aux = copy of both runs"],
    ["takeRight", "    if the left run is used up: take from the right"],
    ["takeLeft", "    elif the right run is used up: take from the left"],
    ["compare", "    elif right < left: take from the right"],
    ["takeLeftAfterCompare", "    else: take from the left (keeps it stable)"],
  ]);

  protected sort(a: TrackedArray): void {
    const L = this.pseudocode.at;
    const n = a.length;
    if (n < 2) return;

    let runs: Run[] = [];
    for (let lo = 0; lo < n;) {
      const natural = this.naturalRunEnd(a, lo);
      const hi = Math.min(n - 1, Math.max(natural, lo + MIN_RUN - 1));
      if (hi > natural) {
        a.focus(lo, hi, L.insCompare);
        insertionSortRange(a, lo, hi, { compare: L.insCompare, swap: L.insSwap });
      }
      runs.push([lo, hi]);
      lo = hi + 1;
    }

    const aux = new Array<number>(n);
    while (runs.length > 1) {
      const merged: Run[] = [];
      for (let r = 0; r < runs.length; r += 2) {
        if (r + 1 === runs.length) {
          merged.push(runs[r]);
          continue;
        }
        const [lo, mid] = runs[r];
        const [, hi] = runs[r + 1];
        mergeRuns(a, aux, lo, mid, hi, L);
        merged.push([lo, hi]);
      }
      runs = merged;
    }
  }

  /** Returns the last index of the run starting at `lo`, reversing it first if it descends. */
  private naturalRunEnd(a: TrackedArray, lo: number): number {
    const L = this.pseudocode.at;
    const n = a.length;
    if (lo + 1 >= n) return lo;
    let hi = lo + 1;
    if (a.compare(lo, hi, L.findRun) > 0) {
      // Strictly descending only, so reversing never reorders equal values.
      while (hi + 1 < n && a.compare(hi, hi + 1, L.findRun) > 0) hi++;
      for (let i = lo, j = hi; i < j; i++, j--) a.swap(i, j, L.reverse);
    } else {
      while (hi + 1 < n && a.compare(hi, hi + 1, L.findRun) <= 0) hi++;
    }
    return hi;
  }
}
