import { describe, expect, it } from "vitest";
import { createRng, fisherYates } from "../util/rng";
import { createInputRegistry, reversed, shuffled } from ".";

describe("input generators", () => {
  const registry = createInputRegistry();

  it.each(registry.list().map((g) => [g.id, g] as const))("%s gives n values in 1..n", (_, g) => {
    const values = g.generate(64, createRng(1));
    expect(values).toHaveLength(64);
    for (const v of values) {
      expect(v).toBeGreaterThanOrEqual(1);
      expect(v).toBeLessThanOrEqual(64);
    }
  });

  it("is deterministic per seed", () => {
    const g = registry.get("random");
    expect(g.generate(30, createRng(4))).toEqual(g.generate(30, createRng(4)));
    expect(g.generate(30, createRng(4))).not.toEqual(g.generate(30, createRng(5)));
  });

  it("random is a permutation of 1..n", () => {
    const values = registry.get("random").generate(50, createRng(2));
    expect(values.slice().sort((a, b) => a - b)).toEqual(
      Array.from({ length: 50 }, (_, i) => i + 1),
    );
  });

  it("few unique uses at most four values", () => {
    expect(new Set(registry.get("few").generate(200, createRng(3))).size).toBeLessThanOrEqual(4);
  });
});

describe("Fisher–Yates", () => {
  it("puts each item in each position about equally often", () => {
    const n = 4;
    const trials = 40_000;
    const counts = Array.from({ length: n }, () => new Array<number>(n).fill(0));
    const rng = createRng(123);
    for (let t = 0; t < trials; t++) {
      fisherYates([0, 1, 2, 3], rng).forEach((item, pos) => counts[item][pos]++);
    }
    const expected = trials / n;
    for (const row of counts)
      for (const c of row) expect(Math.abs(c - expected) / expected).toBeLessThan(0.05);
  });

  it("transforms do not mutate their input", () => {
    const a = [1, 2, 3, 4];
    expect(reversed(a)).toEqual([4, 3, 2, 1]);
    shuffled(a, createRng(1));
    expect(a).toEqual([1, 2, 3, 4]);
  });
});
