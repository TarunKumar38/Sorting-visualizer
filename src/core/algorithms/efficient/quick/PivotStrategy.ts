import type { TrackedArray } from "../../../recording/TrackedArray";
import type { Identifiable } from "../../../util/Registry";
import type { SortContext } from "../../SortAlgorithm";

/**
 * Strategy pattern inside a strategy: how quicksort picks its pivot.
 * The legacy app copied the whole partition function to get a random
 * pivot; here a new pivot rule is one small class.
 */
export interface PivotStrategy extends Identifiable {
  readonly name: string;
  /** Pseudocode for the "choose pivot" line. */
  readonly pseudocode: string;
  readonly note: string;
  /** Returns the index of the chosen pivot within [lo, hi]. */
  choose(a: TrackedArray, lo: number, hi: number, ctx: SortContext, line: number): number;
}

export class LastElementPivot implements PivotStrategy {
  readonly id = "last";
  readonly name = "last element";
  readonly pseudocode = "p = hi";
  readonly note =
    "Always pivots on the last element, so sorted or reversed input hits the O(n²) worst case.";

  choose(_a: TrackedArray, _lo: number, hi: number): number {
    return hi;
  }
}

export class RandomPivot implements PivotStrategy {
  readonly id = "random";
  readonly name = "random pivot";
  readonly pseudocode = "p = random index in [lo, hi]";
  readonly note = "A random pivot makes the worst case very unlikely on any input.";

  choose(_a: TrackedArray, lo: number, hi: number, ctx: SortContext): number {
    return lo + Math.floor(ctx.rng() * (hi - lo + 1));
  }
}

export class MedianOfThreePivot implements PivotStrategy {
  readonly id = "median3";
  readonly name = "median of three";
  readonly pseudocode = "p = median of a[lo], a[mid], a[hi]";
  readonly note =
    "Median of three costs a few comparisons and handles sorted and reversed input well.";

  choose(a: TrackedArray, lo: number, hi: number, _ctx: SortContext, line: number): number {
    const mid = (lo + hi) >> 1;
    const ab = a.compare(lo, mid, line);
    const bc = a.compare(mid, hi, line);
    if ((ab <= 0 && bc <= 0) || (ab >= 0 && bc >= 0)) return mid;
    const ac = a.compare(lo, hi, line);
    // mid is the smallest (ab > 0) or largest of the three, so the median
    // is the smaller or larger of lo and hi respectively.
    if (ab > 0) return ac <= 0 ? lo : hi;
    return ac >= 0 ? lo : hi;
  }
}
