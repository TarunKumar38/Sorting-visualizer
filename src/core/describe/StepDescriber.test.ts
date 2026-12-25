import { describe, expect, it } from "vitest";
import { createAlgorithmRegistry } from "../algorithms";
import { ArrayState } from "../model/ArrayState";
import { CompareStep, MarkerStep, SwapStep } from "../steps/Step";
import { StepDescriber } from "./StepDescriber";

const info = createAlgorithmRegistry().get("quick-last").info;

describe("StepDescriber", () => {
  it("describes a comparison with its result", () => {
    const state = new ArrayState([4, 9]);
    expect(new StepDescriber(state, info).describe(new CompareStep(0, 1, 0))).toBe(
      "Compare 4 and 9: 4 < 9.",
    );
  });

  it("uses explicit values for merge sort comparisons", () => {
    const state = new ArrayState([1, 1]);
    expect(new StepDescriber(state, info).describe(new CompareStep(0, 1, 0, [7, 3]))).toBe(
      "Compare 7 and 3: 7 > 3.",
    );
  });

  it("names swapped values in their original order", () => {
    const state = new ArrayState([4, 9]);
    const step = new SwapStep(0, 1, 0);
    step.apply(state);
    expect(new StepDescriber(state, info).describe(step)).toBe("Swap 4 and 9.");
  });

  it("uses the algorithm's marker label", () => {
    const state = new ArrayState([4, 9]);
    expect(new StepDescriber(state, info).describe(new MarkerStep(1, 0))).toBe("Pivot is now 9.");
  });

  it("has a starting message", () => {
    expect(new StepDescriber(new ArrayState([]), info).describe(null)).toMatch(/^Ready/);
  });
});
