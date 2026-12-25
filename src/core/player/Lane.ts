import type { SortAlgorithm } from "../algorithms/SortAlgorithm";
import { Cursor } from "../trace/Cursor";
import type { Trace } from "../trace/Trace";

/** One algorithm's run inside the player: its trace and its playhead. */
export class Lane {
  readonly algorithm: SortAlgorithm;
  readonly trace: Trace;
  readonly cursor: Cursor;

  constructor(algorithm: SortAlgorithm, trace: Trace) {
    this.algorithm = algorithm;
    this.trace = trace;
    this.cursor = new Cursor(trace);
  }

  get length(): number {
    return this.trace.length;
  }
}
