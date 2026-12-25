import type { TrackedArray } from "../../recording/TrackedArray";
import { Pseudocode } from "../Pseudocode";
import { SortAlgorithm, type AlgorithmInfo } from "../SortAlgorithm";

/** Cycle sort, written with swaps: each swap sends a[start] straight to its final position. */
export class CycleSort extends SortAlgorithm {
  readonly info: AlgorithmInfo = {
    id: "cycle",
    name: "Cycle sort",
    family: "simple",
    summary:
      "Counts how many values are smaller than an item to work out its exact final position, then puts it there. Every swap places a value for good, so it makes the fewest possible writes, which matters when writes are expensive, as on flash memory.",
    complexity: { best: "O(n²)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    stable: false,
    inPlace: true,
  };

  readonly pseudocode = new Pseudocode([
    ["outer", "for start from 0 to n - 2:"],
    "  loop:",
    ["count", "    pos = start + count of a[i] < a[start] for i > start"],
    ["final", "    if pos == start: a[start] is final; next start"],
    ["skip", "    while a[pos] == a[start]: pos += 1   // duplicates"],
    ["place", "    swap a[start], a[pos]   // a[pos] is now final"],
  ]);

  protected sort(a: TrackedArray): void {
    const L = this.pseudocode.at;
    const n = a.length;
    for (let start = 0; start < n - 1; start++) {
      a.focus(start, n - 1, L.outer);
      for (;;) {
        let pos = start;
        for (let i = start + 1; i < n; i++) if (a.compare(i, start, L.count) < 0) pos++;
        if (pos === start) break;
        while (a.compare(pos, start, L.skip) === 0) pos++;
        a.swap(start, pos, L.place);
        a.markSorted(pos, L.place);
      }
      a.markSorted(start, L.final);
    }
  }
}
