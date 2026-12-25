import type { CompareStep, ReadStep, StepVisitor, SwapStep, WriteStep } from "../core/steps/Step";

export type HighlightRole = "compare" | "swap" | "write";

export interface Highlight {
  role: HighlightRole;
  indices: readonly number[];
  /** Bars i and j trade places, so the renderer can slide them. */
  swap?: readonly [number, number];
}

/** Visitor that says which bars the latest step touched and how to colour them. */
export class HighlightVisitor implements StepVisitor<Highlight | null> {
  visitCompare(s: CompareStep): Highlight {
    return { role: "compare", indices: [s.i, s.j] };
  }
  visitSwap(s: SwapStep): Highlight {
    return { role: "swap", indices: [s.i, s.j], swap: [s.i, s.j] };
  }
  visitWrite(s: WriteStep): Highlight {
    return { role: "write", indices: [s.i] };
  }
  visitRead(s: ReadStep): Highlight {
    return { role: "compare", indices: [s.i] };
  }
  visitMarker(): null {
    return null;
  }
  visitFocus(): null {
    return null;
  }
  visitSorted(): null {
    return null;
  }
  visitDone(): null {
    return null;
  }
}
