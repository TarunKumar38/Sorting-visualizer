import type { AlgorithmInfo } from "../algorithms/SortAlgorithm";
import type { ArrayView } from "../model/ArrayState";
import type {
  CompareStep,
  FocusStep,
  MarkerStep,
  ReadStep,
  SortedStep,
  Step,
  StepVisitor,
  SwapStep,
  WriteStep,
} from "../steps/Step";

/** Visitor that turns the latest step into one plain-English sentence. */
export class StepDescriber implements StepVisitor<string> {
  private readonly view: ArrayView;
  private readonly info: AlgorithmInfo;

  constructor(view: ArrayView, info: AlgorithmInfo) {
    this.view = view;
    this.info = info;
  }

  describe(step: Step | null): string {
    return step ? step.accept(this) : "Ready. Press play or step forward.";
  }

  visitCompare(s: CompareStep): string {
    const [a, b] = s.values ?? [this.view.values[s.i], this.view.values[s.j]];
    const relation = a < b ? "<" : a > b ? ">" : "=";
    return `Compare ${a} and ${b}: ${a} ${relation} ${b}.`;
  }

  visitSwap(s: SwapStep): string {
    // The state is after the swap, so the value that moved from i now sits at j.
    return `Swap ${this.view.values[s.j]} and ${this.view.values[s.i]}.`;
  }

  visitWrite(s: WriteStep): string {
    return `Write ${s.value} into position ${s.i}.`;
  }

  visitRead(s: ReadStep): string {
    return `Read ${this.view.values[s.i]} at position ${s.i}.`;
  }

  visitMarker(s: MarkerStep): string {
    return `${this.info.markerLabel ?? "Marker"} is now ${this.view.values[s.i]}.`;
  }

  visitFocus(s: FocusStep): string {
    return `Work on positions ${s.lo} to ${s.hi}.`;
  }

  visitSorted(s: SortedStep): string {
    return `${this.view.values[s.i]} is in its final place.`;
  }

  visitDone(): string {
    return `Done. ${this.view.size} values sorted.`;
  }
}
