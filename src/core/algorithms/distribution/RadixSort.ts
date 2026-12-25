import type { TrackedArray } from "../../recording/TrackedArray";
import { Pseudocode } from "../Pseudocode";
import { SortAlgorithm, type AlgorithmInfo } from "../SortAlgorithm";

/** LSD radix sort, base 10, for non-negative integers. */
export class RadixSort extends SortAlgorithm {
  readonly info: AlgorithmInfo = {
    id: "radix",
    name: "Radix sort (LSD)",
    family: "distribution",
    summary:
      "Never compares two values. It sorts by the ones digit, then the tens, then the hundreds, using a stable counting pass for each digit. k is the number of digits.",
    complexity: { best: "O(n·k)", average: "O(n·k)", worst: "O(n·k)", space: "O(n + 10)" },
    stable: true,
    inPlace: false,
  };

  readonly pseudocode = new Pseudocode([
    ["max", "max = largest value"],
    "for exp = 1, 10, 100, … while max / exp >= 1:",
    ["count", "  count each digit d = (a[i] / exp) % 10"],
    "  turn counts into end positions (prefix sums)",
    "  for i from n - 1 down to 0: out[--count[d]] = a[i]",
    ["write", "  copy out back into a"],
  ]);

  protected sort(a: TrackedArray): void {
    const L = this.pseudocode.at;
    const n = a.length;
    let max = 0;
    for (let i = 0; i < n; i++) max = Math.max(max, a.read(i, L.max));

    for (let exp = 1; Math.floor(max / exp) >= 1; exp *= 10) {
      const count = new Array<number>(10).fill(0);
      const digits = new Array<number>(n);
      for (let i = 0; i < n; i++) {
        digits[i] = Math.floor(a.read(i, L.count) / exp) % 10;
        count[digits[i]]++;
      }
      for (let d = 1; d < 10; d++) count[d] += count[d - 1];
      const out = new Array<number>(n);
      for (let i = n - 1; i >= 0; i--) out[--count[digits[i]]] = a.peek(i);
      for (let k = 0; k < n; k++) a.write(k, out[k], L.write);
    }
  }
}
