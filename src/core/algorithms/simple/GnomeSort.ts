import type { TrackedArray } from "../../recording/TrackedArray";
import { Pseudocode } from "../Pseudocode";
import { SortAlgorithm, type AlgorithmInfo } from "../SortAlgorithm";

export class GnomeSort extends SortAlgorithm {
  readonly info: AlgorithmInfo = {
    id: "gnome",
    name: "Gnome sort",
    family: "simple",
    summary:
      "A garden gnome sorting flower pots: step forward while the pair in front is in order, otherwise swap them and step back. It does the same swaps as insertion sort, with a single loop and no nesting.",
    complexity: { best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    stable: true,
    inPlace: true,
  };

  readonly pseudocode = new Pseudocode([
    "pos = 0",
    "while pos < n:",
    ["compare", "  if pos == 0 or a[pos] >= a[pos - 1]:"],
    "    pos += 1",
    "  else:",
    ["swap", "    swap a[pos], a[pos - 1]; pos -= 1"],
  ]);

  protected sort(a: TrackedArray): void {
    const L = this.pseudocode.at;
    let pos = 0;
    while (pos < a.length) {
      if (pos === 0 || a.compare(pos, pos - 1, L.compare) >= 0) {
        pos++;
      } else {
        a.swap(pos, pos - 1, L.swap);
        pos--;
      }
    }
  }
}
