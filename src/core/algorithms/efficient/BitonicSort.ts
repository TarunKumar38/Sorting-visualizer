import type { TrackedArray } from "../../recording/TrackedArray";
import { Pseudocode } from "../Pseudocode";
import { SortAlgorithm, type AlgorithmInfo } from "../SortAlgorithm";

/** Largest power of two strictly below n (n >= 2). */
export function powerOfTwoBelow(n: number): number {
  let k = 1;
  while (k < n) k <<= 1;
  return k >> 1;
}

/** Bitonic sort for any n (H. W. Lang's variant, not limited to powers of two). */
export class BitonicSort extends SortAlgorithm {
  readonly info: AlgorithmInfo = {
    id: "bitonic",
    name: "Bitonic sort",
    family: "efficient",
    summary:
      "A sorting network: which pairs get compared is fixed in advance and never depends on the data, which is why GPUs and hardware sorters use it. It builds sequences that rise then fall (bitonic) and merges them. This version works for any n, not only powers of two.",
    complexity: {
      best: "O(n log² n)",
      average: "O(n log² n)",
      worst: "O(n log² n)",
      space: "O(log n)",
    },
    stable: false,
    inPlace: true,
  };

  readonly pseudocode = new Pseudocode([
    "bitonicSort(lo, n, up):",
    "  if n <= 1: return",
    "  m = n / 2",
    "  bitonicSort(lo, m, not up)   // other direction",
    "  bitonicSort(lo + m, n - m, up)",
    "  bitonicMerge(lo, n, up)",
    ["merge", "bitonicMerge(lo, n, up):"],
    "  m = largest power of 2 below n",
    "  for i in lo .. lo + n - m - 1:",
    ["compare", "    if a[i], a[i + m] are out of order for up:"],
    ["swap", "      swap a[i], a[i + m]"],
    "  bitonicMerge(lo, m, up)",
    "  bitonicMerge(lo + m, n - m, up)",
  ]);

  protected sort(a: TrackedArray): void {
    this.bitonicSort(a, 0, a.length, true);
  }

  private bitonicSort(a: TrackedArray, lo: number, n: number, up: boolean): void {
    if (n <= 1) return;
    const m = n >> 1;
    this.bitonicSort(a, lo, m, !up);
    this.bitonicSort(a, lo + m, n - m, up);
    this.bitonicMerge(a, lo, n, up);
  }

  private bitonicMerge(a: TrackedArray, lo: number, n: number, up: boolean): void {
    if (n <= 1) return;
    const L = this.pseudocode.at;
    a.focus(lo, lo + n - 1, L.merge);
    const m = powerOfTwoBelow(n);
    for (let i = lo; i < lo + n - m; i++) {
      const c = a.compare(i, i + m, L.compare);
      if (up ? c > 0 : c < 0) a.swap(i, i + m, L.swap);
    }
    this.bitonicMerge(a, lo, m, up);
    this.bitonicMerge(a, lo + m, n - m, up);
  }
}
