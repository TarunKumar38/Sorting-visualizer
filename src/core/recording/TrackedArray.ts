import {
  CompareStep,
  FocusStep,
  MarkerStep,
  ReadStep,
  SortedStep,
  SwapStep,
  WriteStep,
} from "../steps/Step";
import type { StepSink } from "./StepSink";

/**
 * Proxy pattern: algorithms sort a TrackedArray instead of a number[].
 * It behaves like the array, and every operation also records a step.
 *
 * This keeps algorithms as plain, readable code (normal loops and
 * recursion) with no knowledge of animation, timing or the DOM.
 */
export class TrackedArray {
  private readonly data: number[];
  private readonly sink: StepSink;

  constructor(input: readonly number[], sink: StepSink) {
    this.data = input.slice();
    this.sink = sink;
  }

  get length(): number {
    return this.data.length;
  }

  /** Reads a value without recording a step (for bookkeeping such as copying to aux). */
  peek(i: number): number {
    return this.data[i];
  }

  /** Reads a value and records it as a visible step. */
  read(i: number, line: number): number {
    this.sink.record(new ReadStep(i, line));
    return this.data[i];
  }

  /** Comparator over two positions: negative, zero or positive like a[i] - a[j]. */
  compare(i: number, j: number, line: number): number {
    this.sink.record(new CompareStep(i, j, line));
    return this.data[i] - this.data[j];
  }

  /** Comparator over values held outside the array (merge sort's aux), shown at positions i and j. */
  compareValues(i: number, a: number, j: number, b: number, line: number): number {
    this.sink.record(new CompareStep(i, j, line, [a, b]));
    return a - b;
  }

  swap(i: number, j: number, line: number): void {
    const t = this.data[i];
    this.data[i] = this.data[j];
    this.data[j] = t;
    this.sink.record(new SwapStep(i, j, line));
  }

  write(i: number, value: number, line: number): void {
    this.data[i] = value;
    this.sink.record(new WriteStep(i, value, line));
  }

  setMarker(i: number, line: number): void {
    this.sink.record(new MarkerStep(i, line));
  }

  focus(lo: number, hi: number, line: number): void {
    this.sink.record(new FocusStep(lo, hi, line));
  }

  markSorted(i: number, line: number): void {
    this.sink.record(new SortedStep(i, line));
  }

  toArray(): number[] {
    return this.data.slice();
  }
}
