import type { Step } from "../steps/Step";

/** Where a TrackedArray sends the steps it records. */
export interface StepSink {
  record(step: Step): void;
}

export class StepRecorder implements StepSink {
  readonly steps: Step[] = [];

  record(step: Step): void {
    this.steps.push(step);
  }
}
