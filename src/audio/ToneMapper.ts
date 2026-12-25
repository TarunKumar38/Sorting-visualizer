import type { ArrayView } from "../core/model/ArrayState";
import type {
  CompareStep,
  MarkerStep,
  ReadStep,
  SortedStep,
  StepVisitor,
  SwapStep,
  WriteStep,
} from "../core/steps/Step";

export interface Tone {
  frequency: number;
  waveform: OscillatorType;
  /** Seconds. */
  duration: number;
  /** 0..1 before master volume. */
  gain: number;
}

/** Visitor that maps a step to a short tone whose pitch follows the bar's value. */
export class ToneMapper implements StepVisitor<Tone | null> {
  private readonly view: ArrayView;
  private readonly max: number;

  constructor(view: ArrayView, max: number) {
    this.view = view;
    this.max = max;
  }

  /** About 160 Hz for the smallest value up to about 1.5 kHz for the largest. */
  private pitch(value: number): number {
    return 160 * Math.pow(2, (value / this.max) * 3.2);
  }

  visitCompare(s: CompareStep): Tone {
    const value = s.values ? s.values[0] : this.view.values[s.i];
    return { frequency: this.pitch(value), waveform: "triangle", duration: 0.07, gain: 0.5 };
  }
  visitSwap(s: SwapStep): Tone {
    return {
      frequency: this.pitch(this.view.values[s.i]),
      waveform: "sine",
      duration: 0.09,
      gain: 0.65,
    };
  }
  visitWrite(s: WriteStep): Tone {
    return { frequency: this.pitch(s.value), waveform: "sine", duration: 0.08, gain: 0.6 };
  }
  visitRead(s: ReadStep): Tone {
    return {
      frequency: this.pitch(this.view.values[s.i]),
      waveform: "triangle",
      duration: 0.05,
      gain: 0.35,
    };
  }
  visitMarker(s: MarkerStep): Tone {
    return {
      frequency: this.pitch(this.view.values[s.i]) * 2,
      waveform: "sine",
      duration: 0.1,
      gain: 0.3,
    };
  }
  visitFocus(): null {
    return null;
  }
  visitSorted(s: SortedStep): Tone {
    return {
      frequency: this.pitch(this.view.values[s.i]) * 2,
      waveform: "sine",
      duration: 0.12,
      gain: 0.25,
    };
  }
  visitDone(): null {
    return null;
  }
}
