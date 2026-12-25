import { describe, expect, it } from "vitest";
import { createAlgorithmRegistry } from "../algorithms";
import { ArrayState } from "../model/ArrayState";
import { RandomInput } from "../inputs/InputGenerator";
import { createRng } from "../util/rng";
import { Cursor } from "./Cursor";
import { Trace } from "./Trace";

const input = new RandomInput().generate(80, createRng(5));
const trace = createAlgorithmRegistry()
  .get("bubble")
  .record(input, { rng: createRng(1) });

function replay(k: number): ArrayState {
  const state = new ArrayState(input);
  for (let i = 0; i < k; i++) trace.steps[i].apply(state);
  return state;
}

describe("Trace", () => {
  it("is long enough to need several mementos", () => {
    expect(trace.length).toBeGreaterThan(Trace.SNAPSHOT_INTERVAL * 3);
  });

  it("totals match the counts after replaying every step", () => {
    expect(trace.totals).toEqual(replay(trace.length).counts);
  });
});

describe("Cursor", () => {
  it("seeking anywhere, in any order, equals replaying from the start", () => {
    const cursor = new Cursor(trace);
    const rng = createRng(11);
    const targets = [trace.length, 0, 1, 513, 512, 511, 2000, 37, trace.length - 1];
    for (let i = 0; i < 40; i++) targets.push(Math.floor(rng() * (trace.length + 1)));

    for (const k of targets) {
      cursor.seek(k);
      const expected = replay(k);
      expect(cursor.position).toBe(k);
      expect(cursor.view.values).toEqual(expected.values);
      expect(cursor.view.counts).toEqual(expected.counts);
      expect(cursor.view.marker).toBe(expected.marker);
      expect(cursor.lastStep).toBe(k > 0 ? trace.steps[k - 1] : null);
    }
  });

  it("clamps out-of-range seeks", () => {
    const cursor = new Cursor(trace);
    cursor.seek(-5);
    expect(cursor.position).toBe(0);
    cursor.seek(trace.length + 100);
    expect(cursor.done).toBe(true);
  });
});
