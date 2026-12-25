import { ArrayState, type ArrayView } from "../model/ArrayState";
import type { Step } from "../steps/Step";
import { Trace } from "./Trace";

/**
 * A playhead over a Trace: holds the state after `position` steps and
 * moves to any position. It is the caretaker of the trace's mementos.
 */
export class Cursor {
  readonly trace: Trace;
  private state: ArrayState;
  private index = 0;

  constructor(trace: Trace) {
    this.trace = trace;
    this.state = new ArrayState(trace.input);
  }

  get position(): number {
    return this.index;
  }

  get length(): number {
    return this.trace.length;
  }

  get done(): boolean {
    return this.index >= this.trace.length;
  }

  get view(): ArrayView {
    return this.state;
  }

  /** The step that produced the current state, or null at the start. */
  get lastStep(): Step | null {
    return this.index > 0 ? this.trace.steps[this.index - 1] : null;
  }

  seek(target: number): void {
    const k = Math.max(0, Math.min(Math.round(target), this.trace.length));
    if (k === this.index) return;
    if (k < this.index || k - this.index > Trace.SNAPSHOT_INTERVAL) {
      const nearest = this.trace.nearestMemento(k);
      this.state.restore(nearest.memento);
      this.index = nearest.index;
    }
    const steps = this.trace.steps;
    while (this.index < k) steps[this.index++].apply(this.state);
  }
}
