import type { Identifiable } from "../util/Registry";
import { fisherYates, type Rng } from "../util/rng";

/** Strategy pattern: one way of building a starting array. */
export interface InputGenerator extends Identifiable {
  readonly label: string;
  /** Returns n values in 1..n. */
  generate(n: number, rng: Rng): number[];
}

const ascending = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1);

export class RandomInput implements InputGenerator {
  readonly id = "random";
  readonly label = "Random";
  generate(n: number, rng: Rng): number[] {
    return fisherYates(ascending(n), rng);
  }
}

export class NearlySortedInput implements InputGenerator {
  readonly id = "nearly";
  readonly label = "Nearly sorted";
  generate(n: number, rng: Rng): number[] {
    const a = ascending(n);
    const swaps = Math.max(1, Math.round(n / 12));
    for (let s = 0; s < swaps; s++) {
      const i = Math.floor(rng() * n);
      const j = Math.min(n - 1, i + 1 + Math.floor(rng() * 3));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
}

export class ReversedInput implements InputGenerator {
  readonly id = "reversed";
  readonly label = "Reversed";
  generate(n: number): number[] {
    return ascending(n).reverse();
  }
}

export class SortedInput implements InputGenerator {
  readonly id = "sorted";
  readonly label = "Sorted";
  generate(n: number): number[] {
    return ascending(n);
  }
}

export class FewUniqueInput implements InputGenerator {
  readonly id = "few";
  readonly label = "Few unique";
  generate(n: number, rng: Rng): number[] {
    const levels = [0.25, 0.5, 0.75, 1].map((f) => Math.max(1, Math.round(f * n)));
    return Array.from({ length: n }, () => levels[Math.floor(rng() * levels.length)]);
  }
}
