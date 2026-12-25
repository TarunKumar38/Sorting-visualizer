import { describe, expect, it } from "vitest";
import { ArrayState } from "../model/ArrayState";
import { createInputRegistry } from "../inputs";
import { createRng } from "../util/rng";
import { createAlgorithmRegistry } from ".";
import { ciuraGaps } from "./efficient/ShellSort";

const algorithms = createAlgorithmRegistry().list();
const inputs = createInputRegistry().list();

const fixtures: Record<string, number[]> = {
  empty: [],
  single: [7],
  pair: [2, 1],
  duplicates: [3, 1, 3, 2, 1, 3, 2, 2, 1],
  allEqual: [5, 5, 5, 5, 5],
};
for (const input of inputs) {
  for (const n of [5, 33, 120]) fixtures[`${input.id}-${n}`] = input.generate(n, createRng(n));
}

const ascending = (a: readonly number[]) => a.slice().sort((x, y) => x - y);

describe.each(algorithms.map((a) => [a.info.name, a] as const))("%s", (_name, algorithm) => {
  it.each(Object.entries(fixtures))("sorts %s", (_label, input) => {
    const trace = algorithm.record(input, { rng: createRng(1) });
    expect(trace.output).toEqual(ascending(input));
  });

  it("replaying the recorded steps reproduces the sort", () => {
    const input = fixtures["random-120"];
    const trace = algorithm.record(input, { rng: createRng(1) });
    const state = new ArrayState(input);
    trace.steps.forEach((step) => step.apply(state));
    expect(state.values).toEqual(ascending(input));
    for (let i = 0; i < input.length; i++) expect(state.isSorted(i)).toBe(true);
  });

  it("every step points at a real pseudocode line", () => {
    const trace = algorithm.record(fixtures["random-33"], { rng: createRng(1) });
    const lines = algorithm.pseudocode.lines.length;
    for (const step of trace.steps) {
      expect(step.line).toBeGreaterThanOrEqual(-1);
      expect(step.line).toBeLessThan(lines);
    }
  });

  it("keeps pseudocode lines short enough for the panel", () => {
    for (const line of algorithm.pseudocode.lines) expect(line.length).toBeLessThanOrEqual(56);
  });

  it("is deterministic for a given seed", () => {
    const input = fixtures["random-120"];
    const a = algorithm.record(input, { rng: createRng(9) });
    const b = algorithm.record(input, { rng: createRng(9) });
    expect(a.totals).toEqual(b.totals);
    expect(a.length).toBe(b.length);
  });

  it("ends with a single done step", () => {
    const trace = algorithm.record([3, 1, 2], { rng: createRng(1) });
    expect(trace.steps.at(-1)?.line).toBe(-1);
    expect(trace.steps.filter((s) => s.constructor.name === "DoneStep")).toHaveLength(1);
  });
});

describe("algorithm characteristics", () => {
  const registry = createAlgorithmRegistry();
  const run = (id: string, input: number[]) =>
    registry.get(id).record(input, { rng: createRng(3) }).totals;
  const sortedInput = Array.from({ length: 50 }, (_, i) => i + 1);

  it("bubble sort stops after one pass on sorted input", () => {
    expect(run("bubble", sortedInput).comparisons).toBe(49);
  });

  it("insertion sort does n - 1 comparisons on sorted input", () => {
    expect(run("insertion", sortedInput).comparisons).toBe(49);
  });

  it("selection sort always does n(n-1)/2 comparisons", () => {
    expect(run("selection", sortedInput).comparisons).toBe((50 * 49) / 2);
  });

  it("radix sort never compares", () => {
    expect(run("radix", fixtures["random-120"]).comparisons).toBe(0);
  });

  it("median-of-three beats last-element pivot on sorted input", () => {
    expect(run("quick-median3", sortedInput).comparisons).toBeLessThan(
      run("quick-last", sortedInput).comparisons / 3,
    );
  });

  it("Timsort does n - 1 comparisons on sorted input and stays linear on reversed input", () => {
    expect(run("tim", sortedInput).comparisons).toBe(49);
    const reversedInput = sortedInput.slice().reverse();
    const totals = run("tim", reversedInput);
    expect(totals.comparisons).toBe(49);
    expect(totals.swaps).toBe(25);
  });

  it("cycle sort places one value per swap", () => {
    expect(run("cycle", fixtures["random-120"]).swaps).toBeLessThanOrEqual(119);
  });

  it("pancake sort uses at most 2n - 3 flips", () => {
    const algorithm = registry.get("pancake");
    const flipLines = new Set([
      algorithm.pseudocode.lines.findIndex((l) => l.includes("flip(0, m)")),
    ]);
    flipLines.add(algorithm.pseudocode.lines.findIndex((l) => l.includes("flip(0, size - 1)")));
    const trace = algorithm.record(fixtures["random-120"], { rng: createRng(1) });
    // A flip is a run of consecutive swap steps on one flip line, starting at index 0.
    const flips = trace.steps.filter(
      (s, k) =>
        flipLines.has(s.line) &&
        s.constructor.name === "SwapStep" &&
        trace.steps[k - 1]?.line !== s.line,
    ).length;
    expect(flips).toBeLessThanOrEqual(2 * 120 - 3);
  });

  it("counting sort never compares", () => {
    expect(run("counting", fixtures["random-120"]).comparisons).toBe(0);
  });

  it("3-way quicksort beats 2-way quicksort on few unique values", () => {
    const few = fixtures["few-120"];
    expect(run("quick-3way", few).comparisons).toBeLessThan(
      run("quick-random", few).comparisons / 2,
    );
  });

  it.each([120, 200, 500])(
    "introsort falls back to heap sort on few unique values (n = %i)",
    (n) => {
      const algorithm = registry.get("intro");
      const heapLine = algorithm.pseudocode.lines.findIndex((l) => l.startsWith("heapSort"));
      const input = createInputRegistry().get("few").generate(n, createRng(n));
      const trace = algorithm.record(input, { rng: createRng(1) });
      expect(trace.steps.some((s) => s.line === heapLine)).toBe(true);
    },
  );

  it("introsort does not fall back on random input", () => {
    const algorithm = registry.get("intro");
    const heapLine = algorithm.pseudocode.lines.findIndex((l) => l.startsWith("heapSort"));
    const trace = algorithm.record(fixtures["random-120"], { rng: createRng(1) });
    expect(trace.steps.some((s) => s.line === heapLine)).toBe(false);
  });

  it("every algorithm declares a family", () => {
    for (const a of algorithms)
      expect(["simple", "efficient", "distribution"]).toContain(a.info.family);
  });

  it("uses Ciura gaps below n", () => {
    expect(ciuraGaps(100)).toEqual([57, 23, 10, 4, 1]);
    expect(ciuraGaps(2000)[0]).toBe(1577);
  });
});
