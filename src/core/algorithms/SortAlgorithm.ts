import { StepRecorder } from "../recording/StepSink";
import { TrackedArray } from "../recording/TrackedArray";
import { DoneStep } from "../steps/Step";
import { Trace } from "../trace/Trace";
import type { Identifiable } from "../util/Registry";
import type { Rng } from "../util/rng";
import type { Pseudocode } from "./Pseudocode";

export interface Complexity {
  best: string;
  average: string;
  worst: string;
  space: string;
}

/** Groups used by the algorithm picker. */
export type AlgorithmFamily = "simple" | "efficient" | "distribution";

export const FAMILY_LABELS: Record<AlgorithmFamily, string> = {
  simple: "Simple · O(n²)",
  efficient: "Efficient · O(n log n)",
  distribution: "Distribution · no comparisons",
};

export interface AlgorithmInfo {
  id: string;
  name: string;
  family: AlgorithmFamily;
  /** Two-sentence explanation shown in the info card. */
  summary: string;
  complexity: Complexity;
  stable: boolean;
  inPlace: boolean;
  /** What the persistent marker means for this algorithm, if it uses one. */
  markerLabel?: string;
}

export interface SortContext {
  /** Seeded randomness, so a run with the same seed is always identical. */
  rng: Rng;
}

/**
 * Strategy pattern: every sorting algorithm is interchangeable behind this
 * type, and the rest of the app only ever sees `SortAlgorithm`.
 *
 * Template Method pattern: `record()` is the fixed procedure (wrap the input
 * in a TrackedArray, run, append DoneStep, build a Trace); subclasses only
 * supply the `sort()` step.
 */
export abstract class SortAlgorithm implements Identifiable {
  abstract readonly info: AlgorithmInfo;
  abstract readonly pseudocode: Pseudocode;

  get id(): string {
    return this.info.id;
  }

  /** Template method. Subclasses must not override it. */
  record(input: readonly number[], ctx: SortContext): Trace {
    const recorder = new StepRecorder();
    const array = new TrackedArray(input, recorder);
    this.sort(array, ctx);
    recorder.record(new DoneStep());
    return new Trace(input, recorder.steps);
  }

  protected abstract sort(array: TrackedArray, ctx: SortContext): void;
}
