import type { TrackedArray } from "../../recording/TrackedArray";
import { Pseudocode } from "../Pseudocode";
import { insertionSortRange } from "../shared/insertion";
import { SortAlgorithm, type AlgorithmInfo } from "../SortAlgorithm";

/** Bucket sort with √n equal-width buckets, each finished with insertion sort. */
export class BucketSort extends SortAlgorithm {
  readonly info: AlgorithmInfo = {
    id: "bucket",
    name: "Bucket sort",
    family: "distribution",
    summary:
      "Spreads the values into √n buckets by range, writes the buckets back in order, then insertion-sorts each small bucket. Close to O(n) when values are spread evenly; if most values land in one bucket it degrades to insertion sort. k is the number of buckets.",
    complexity: { best: "O(n + k)", average: "O(n + n²/k + k)", worst: "O(n²)", space: "O(n + k)" },
    stable: true,
    inPlace: false,
  };

  readonly pseudocode = new Pseudocode([
    "k = √n buckets, each an equal slice of the value range",
    ["scatter", "for each a[i]: add it to bucket (a[i] - min) · k / range"],
    ["gather", "write the buckets back into a, in bucket order"],
    ["bucket", "for each bucket's range in a:"],
    ["compare", "  insertion sort: while a[j - 1] > a[j]"],
    ["swap", "    swap a[j - 1], a[j]"],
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

    const k = Math.max(1, Math.round(Math.sqrt(n)));
    const range = max - min + 1;
    const buckets = Array.from({ length: k }, () => [] as number[]);
    for (let i = 0; i < n; i++) {
      const v = a.read(i, L.scatter);
      buckets[Math.floor(((v - min) * k) / range)].push(v);
    }

    const ranges: [number, number][] = [];
    let pos = 0;
    for (const bucket of buckets) {
      const start = pos;
      for (const v of bucket) a.write(pos++, v, L.gather);
      if (pos - start > 1) ranges.push([start, pos - 1]);
    }

    for (const [lo, hi] of ranges) {
      a.focus(lo, hi, L.bucket);
      insertionSortRange(a, lo, hi, L);
    }
  }
}
