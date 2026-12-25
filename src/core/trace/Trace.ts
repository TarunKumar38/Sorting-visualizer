import { ArrayState, type ArrayStateMemento, type OperationCounts } from "../model/ArrayState";
import type { Step } from "../steps/Step";

/**
 * A complete recorded run: the input, every step, and mementos of the
 * state every SNAPSHOT_INTERVAL steps so any frame can be rebuilt by
 * restoring the nearest memento and replaying at most that many steps.
 */
export class Trace {
  static readonly SNAPSHOT_INTERVAL = 512;

  readonly input: readonly number[];
  readonly steps: readonly Step[];
  readonly output: readonly number[];
  readonly totals: Readonly<OperationCounts>;
  readonly maxValue: number;
  private readonly mementos: ArrayStateMemento[] = [];

  constructor(input: readonly number[], steps: readonly Step[]) {
    this.input = input.slice();
    this.steps = steps;
    this.maxValue = input.reduce((m, v) => Math.max(m, v), 1);

    const state = new ArrayState(input);
    steps.forEach((step, k) => {
      if (k % Trace.SNAPSHOT_INTERVAL === 0) this.mementos.push(state.save());
      step.apply(state);
    });
    this.output = state.values.slice();
    this.totals = { ...state.counts };
  }

  get length(): number {
    return this.steps.length;
  }

  /** The latest memento at or before `index`, with the index it represents. */
  nearestMemento(index: number): { index: number; memento: ArrayStateMemento } {
    const s = Math.min(Math.floor(index / Trace.SNAPSHOT_INTERVAL), this.mementos.length - 1);
    return { index: s * Trace.SNAPSHOT_INTERVAL, memento: this.mementos[s] };
  }
}
