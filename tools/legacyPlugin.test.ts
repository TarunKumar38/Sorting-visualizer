import { describe, expect, it } from "vitest";
import { legacyPlugin } from "./legacyPlugin";

describe("legacyPlugin", () => {
  it("accepts URL-safe slugs and an empty value", () => {
    expect(() => legacyPlugin("old-2021_x9")).not.toThrow();
    expect(() => legacyPlugin(undefined)).not.toThrow();
    expect(() => legacyPlugin("")).not.toThrow();
  });

  it.each(["../etc", "a/b", "has space", "x".repeat(65), "dot.dot"])("rejects %s", (slug) => {
    expect(() => legacyPlugin(slug)).toThrow(/LEGACY_PATH/);
  });
});
