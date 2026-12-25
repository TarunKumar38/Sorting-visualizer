import type { ArrayState } from "../model/ArrayState";

/**
 * Visitor pattern: operations over steps (describe in words, play a tone,
 * pick bar colours) live in visitor classes, so adding an operation never
 * touches the step classes, and the compiler flags a visitor that forgets
 * a step type.
 */
export interface StepVisitor<R> {
  visitCompare(step: CompareStep): R;
  visitSwap(step: SwapStep): R;
  visitWrite(step: WriteStep): R;
  visitRead(step: ReadStep): R;
  visitMarker(step: MarkerStep): R;
  visitFocus(step: FocusStep): R;
  visitSorted(step: SortedStep): R;
  visitDone(step: DoneStep): R;
}

/**
 * Command pattern: each step is an immutable object that knows how to apply
 * itself to an ArrayState. A trace is a list of commands; replaying them
 * from the input rebuilds any frame.
 *
 * `line` is the pseudocode line the step belongs to (-1 for none).
 */
export abstract class Step {
  readonly line: number;

  protected constructor(line: number) {
    this.line = line;
  }

  abstract apply(state: ArrayState): void;
  abstract accept<R>(visitor: StepVisitor<R>): R;
}

export class CompareStep extends Step {
  readonly i: number;
  readonly j: number;
  /** Values compared, when they are not the ones at i and j (merge sort compares its aux copy). */
  readonly values?: readonly [number, number];

  constructor(i: number, j: number, line: number, values?: readonly [number, number]) {
    super(line);
    this.i = i;
    this.j = j;
    this.values = values;
  }
  apply(state: ArrayState): void {
    state.countComparison();
  }
  accept<R>(v: StepVisitor<R>): R {
    return v.visitCompare(this);
  }
}

export class SwapStep extends Step {
  readonly i: number;
  readonly j: number;

  constructor(i: number, j: number, line: number) {
    super(line);
    this.i = i;
    this.j = j;
  }
  apply(state: ArrayState): void {
    state.swap(this.i, this.j);
  }
  accept<R>(v: StepVisitor<R>): R {
    return v.visitSwap(this);
  }
}

export class WriteStep extends Step {
  readonly i: number;
  readonly value: number;

  constructor(i: number, value: number, line: number) {
    super(line);
    this.i = i;
    this.value = value;
  }
  apply(state: ArrayState): void {
    state.write(this.i, this.value);
  }
  accept<R>(v: StepVisitor<R>): R {
    return v.visitWrite(this);
  }
}

export class ReadStep extends Step {
  readonly i: number;

  constructor(i: number, line: number) {
    super(line);
    this.i = i;
  }
  apply(): void {}
  accept<R>(v: StepVisitor<R>): R {
    return v.visitRead(this);
  }
}

/** Persistent highlight: the quicksort pivot or the selection sort minimum. */
export class MarkerStep extends Step {
  readonly i: number;

  constructor(i: number, line: number) {
    super(line);
    this.i = i;
  }
  apply(state: ArrayState): void {
    state.setMarker(this.i);
  }
  accept<R>(v: StepVisitor<R>): R {
    return v.visitMarker(this);
  }
}

/** The sub-array being worked on; bars outside it are dimmed. */
export class FocusStep extends Step {
  readonly lo: number;
  readonly hi: number;

  constructor(lo: number, hi: number, line: number) {
    super(line);
    this.lo = lo;
    this.hi = hi;
  }
  apply(state: ArrayState): void {
    state.setFocus(this.lo, this.hi);
  }
  accept<R>(v: StepVisitor<R>): R {
    return v.visitFocus(this);
  }
}

export class SortedStep extends Step {
  readonly i: number;

  constructor(i: number, line: number) {
    super(line);
    this.i = i;
  }
  apply(state: ArrayState): void {
    state.markSorted(this.i);
  }
  accept<R>(v: StepVisitor<R>): R {
    return v.visitSorted(this);
  }
}

/** Appended to every trace by SortAlgorithm.record(). */
export class DoneStep extends Step {
  constructor() {
    super(-1);
  }
  apply(state: ArrayState): void {
    state.markAllSorted();
  }
  accept<R>(v: StepVisitor<R>): R {
    return v.visitDone(this);
  }
}
