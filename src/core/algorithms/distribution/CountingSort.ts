import type { TrackedArray } from "../../recording/TrackedArray";
import { Pseudocode } from "../Pseudocode";
import { SortAlgorithm, type AlgorithmInfo } from "../SortAlgorithm";

/** Stable counting sort for integers. k is the value range, max − min + 1. */
export class CountingSort extends SortAlgorithm {
  readonly info: AlgorithmInfo = {
    id: "counting",
    name: "Counting sort",
    family: "distribution",
    summary:
      "Counts how often each value appears, turns the counts into end positions with a running total, and writes every value straight to its place. It makes no comparisons, but needs memory for every possible value, so it suits small integer ranges. k is the range of values.",
    complexity: { best: "O(n + k)", average: "O(n + k)", worst: "O(n + k)", space: "O(n + k)" },
    stable: true,
    inPlace: false,
  };

  readonly pseudocode = new Pseudocode([
    ["count", "for each a[i]: count[a[i]] += 1"],
    "for v from min + 1 to max: count[v] += count[v - 1]",
    "for i from n - 1 down to 0: out[--count[a[i]]] = a[i]",
    ["write", "copy out back into a"],
  ]);

  protected sort(a: TrackedArray): void {
    const L = this.pseudocode.at;
    const n = a.length;
    if (n < 2) return;
    let min = Infinity;
    let max = -Infinity;
    for (let i = 0; i < n; i++) {
      min = Math.min(min, a.peek(i));
      max = Math.max(max, a.peek(i));
    }

    const count = new Array<number>(max - min + 1).fill(0);
    const values = new Array<number>(n);
    for (let i = 0; i < n; i++) {
      values[i] = a.read(i, L.count);
      count[values[i] - min]++;
    }
    for (let v = 1; v < count.length; v++) count[v] += count[v - 1];
    const out = new Array<number>(n);
    for (let i = n - 1; i >= 0; i--) out[--count[values[i] - min]] = values[i];
    for (let k = 0; k < n; k++) a.write(k, out[k], L.write);
  }
}
