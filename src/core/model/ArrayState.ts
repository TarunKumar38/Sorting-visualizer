export interface OperationCounts {
  comparisons: number;
  swaps: number;
  writes: number;
}

export const zeroCounts = (): OperationCounts => ({ comparisons: 0, swaps: 0, writes: 0 });

/** Read-only view handed to renderers, describers and sound. */
export interface ArrayView {
  readonly values: readonly number[];
  readonly size: number;
  readonly marker: number;
  readonly focusLo: number;
  readonly focusHi: number;
  readonly counts: Readonly<OperationCounts>;
  isSorted(i: number): boolean;
  inFocus(i: number): boolean;
}

/**
 * Memento pattern: an opaque, immutable copy of an ArrayState. Only
 * ArrayState can create or read it, so callers can store it but not edit it.
 */
export class ArrayStateMemento {
  /** @internal */ readonly values: Int32Array;
  /** @internal */ readonly sorted: Uint8Array;
  /** @internal */ readonly marker: number;
  /** @internal */ readonly focus: readonly [number, number];
  /** @internal */ readonly counts: Readonly<OperationCounts>;

  /** @internal */
  constructor(state: {
    values: Int32Array;
    sorted: Uint8Array;
    marker: number;
    focus: readonly [number, number];
    counts: OperationCounts;
  }) {
    this.values = state.values;
    this.sorted = state.sorted;
    this.marker = state.marker;
    this.focus = state.focus;
    this.counts = Object.freeze({ ...state.counts });
  }
}

/**
 * The array being visualised plus its overlay state. This is the receiver
 * that step commands act on (see core/steps).
 */
export class ArrayState implements ArrayView {
  private data: number[];
  private sortedFlags: Uint8Array;
  private markerIndex = -1;
  private lo = -1;
  private hi = -1;
  private readonly tally: OperationCounts = zeroCounts();

  constructor(input: readonly number[]) {
    this.data = input.slice();
    this.sortedFlags = new Uint8Array(input.length);
  }

  get values(): readonly number[] {
    return this.data;
  }
  get size(): number {
    return this.data.length;
  }
  get marker(): number {
    return this.markerIndex;
  }
  get focusLo(): number {
    return this.lo;
  }
  get focusHi(): number {
    return this.hi;
  }
  get counts(): Readonly<OperationCounts> {
    return this.tally;
  }

  isSorted(i: number): boolean {
    return this.sortedFlags[i] === 1;
  }

  inFocus(i: number): boolean {
    return this.lo < 0 || (i >= this.lo && i <= this.hi);
  }

  // Operations used by the step commands.

  countComparison(): void {
    this.tally.comparisons++;
  }

  swap(i: number, j: number): void {
    const t = this.data[i];
    this.data[i] = this.data[j];
    this.data[j] = t;
    this.tally.swaps++;
  }

  write(i: number, value: number): void {
    this.data[i] = value;
    this.tally.writes++;
  }

  setMarker(i: number): void {
    this.markerIndex = i;
  }

  setFocus(lo: number, hi: number): void {
    this.lo = lo;
    this.hi = hi;
    this.markerIndex = -1;
  }

  markSorted(i: number): void {
    this.sortedFlags[i] = 1;
    this.markerIndex = -1;
  }

  markAllSorted(): void {
    this.sortedFlags.fill(1);
    this.markerIndex = this.lo = this.hi = -1;
  }

  // Memento support.

  save(): ArrayStateMemento {
    return new ArrayStateMemento({
      values: Int32Array.from(this.data),
      sorted: this.sortedFlags.slice(),
      marker: this.markerIndex,
      focus: [this.lo, this.hi],
      counts: this.tally,
    });
  }

  restore(m: ArrayStateMemento): void {
    this.data = Array.from(m.values);
    this.sortedFlags = m.sorted.slice();
    this.markerIndex = m.marker;
    [this.lo, this.hi] = m.focus;
    Object.assign(this.tally, m.counts);
  }
}
