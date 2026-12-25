import { describe, expect, it } from "vitest";
import { Pseudocode } from "./Pseudocode";

describe("Pseudocode", () => {
  it("indexes tagged lines", () => {
    const code = new Pseudocode(["a", ["b", "second"], "c", ["d", "fourth"]]);
    expect(code.lines).toEqual(["a", "second", "c", "fourth"]);
    expect(code.at).toEqual({ b: 1, d: 3 });
  });

  it("rejects duplicate tags", () => {
    expect(
      () =>
        new Pseudocode([
          ["x", "1"],
          ["x", "2"],
        ]),
    ).toThrow(/Duplicate/);
  });
});
