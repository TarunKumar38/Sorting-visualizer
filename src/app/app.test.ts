import { describe, expect, it } from "vitest";
import { createAlgorithmRegistry } from "../core/algorithms";
import { createInputRegistry } from "../core/inputs";
import { ManualClock } from "../core/player/Clock";
import {
  DEFAULT_PREFERENCES,
  PreferencesRepository,
  type KeyValueStore,
} from "./PreferencesRepository";
import { decodeConfig, encodeConfig } from "./urlState";
import { Visualizer, type VisualizerConfig } from "./Visualizer";

const make = (config: Partial<VisualizerConfig> = {}) => {
  const clock = new ManualClock();
  const visualizer = new Visualizer({
    algorithms: createAlgorithmRegistry(),
    inputs: createInputRegistry(),
    clock,
    config: { seed: 42, size: 30, ...config },
  });
  return { clock, visualizer, snap: () => visualizer.snapshot.get() };
};

describe("Visualizer facade", () => {
  it("builds one lane in single mode and several in race mode", () => {
    const { visualizer, snap } = make();
    expect(snap().lanes).toHaveLength(1);
    visualizer.setMode("race");
    expect(snap().lanes.map((l) => l.algorithm.id)).toEqual(snap().config.raceIds);
  });

  it("is reproducible from the same seed", () => {
    const a = make().snap();
    const b = make().snap();
    expect(a.lanes[0].length).toBe(b.lanes[0].length);
    expect(a.lanes[0].totals).toEqual(b.lanes[0].totals);
  });

  it("rejects bad config instead of crashing", () => {
    const { snap } = make({ algorithmId: "nope", size: 99999, inputId: "??", raceIds: ["x"] });
    const c = snap().config;
    expect(c.algorithmId).toBe("bubble");
    expect(c.size).toBe(500);
    expect(c.inputId).toBe("random");
    expect(c.raceIds.length).toBeGreaterThanOrEqual(2);
  });

  it("stops and rewinds when the array changes mid-run", () => {
    const { visualizer, clock, snap } = make();
    visualizer.play();
    clock.advance(500);
    expect(snap().position).toBeGreaterThan(0);
    visualizer.newArray();
    expect(snap().status).toBe("ready");
    expect(snap().position).toBe(0);
  });

  it("shuffle and reverse work on the array as currently shown", () => {
    const { visualizer, snap } = make({ inputId: "random" });
    visualizer.jumpToEnd();
    expect(snap().status).toBe("finished");
    visualizer.reverse();
    const lane = visualizer.player.lanes[0];
    expect(lane.trace.input).toEqual(Array.from({ length: 30 }, (_, i) => 30 - i));
    expect(snap().position).toBe(0);
  });

  it("keeps the race between 2 and 4 algorithms", () => {
    const { visualizer, snap } = make({ mode: "race", raceIds: ["bubble", "merge"] });
    visualizer.toggleRaceAlgorithm("merge");
    expect(snap().config.raceIds).toEqual(["bubble", "merge"]);
    for (const id of ["heap", "shell", "radix"]) visualizer.toggleRaceAlgorithm(id);
    expect(snap().config.raceIds).toHaveLength(4);
  });

  it("ranks lanes by step count", () => {
    const { snap } = make({ mode: "race", raceIds: ["bubble", "merge"], size: 60 });
    const [bubble, merge] = snap().lanes;
    expect(merge.rank).toBe(1);
    expect(bubble.rank).toBe(2);
  });

  it("publishes a description and pseudocode line for the current step", () => {
    const { visualizer, snap } = make({ algorithmId: "bubble" });
    expect(snap().lanes[0].description).toMatch(/^Ready/);
    visualizer.stepForward();
    expect(snap().lanes[0].description).toMatch(/^Compare/);
    expect(snap().lanes[0].activeLine).toBe(3);
  });
});

describe("URL state", () => {
  it("round-trips a config", () => {
    const config: VisualizerConfig = {
      mode: "race",
      algorithmId: "heap",
      raceIds: ["bubble", "heap"],
      size: 120,
      inputId: "few",
      seed: 7,
    };
    const decoded = decodeConfig(encodeConfig(config));
    expect(decoded).toMatchObject({
      mode: "race",
      raceIds: ["bubble", "heap"],
      size: 120,
      inputId: "few",
      seed: 7,
    });
  });

  it("ignores junk", () => {
    expect(decodeConfig("?mode=party&n=abc")).toEqual({});
  });
});

describe("PreferencesRepository", () => {
  const memory = (
    initial: Record<string, string> = {},
  ): KeyValueStore & { data: Record<string, string> } => {
    const data = { ...initial };
    return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => void (data[k] = v) };
  };

  it("returns defaults with no storage", () => {
    expect(new PreferencesRepository(null).load()).toEqual(DEFAULT_PREFERENCES);
  });

  it("saves and reloads", () => {
    const store = memory();
    new PreferencesRepository(store).save({ themeId: "aurora", volume: 0.2 });
    expect(new PreferencesRepository(store).load()).toMatchObject({
      themeId: "aurora",
      volume: 0.2,
    });
  });

  it("drops invalid or corrupt saved values", () => {
    const corrupt = new PreferencesRepository(memory({ "sorting-visualizer:prefs": "{not json" }));
    expect(corrupt.load()).toEqual(DEFAULT_PREFERENCES);
    const bad = new PreferencesRepository(
      memory({
        "sorting-visualizer:prefs": JSON.stringify({
          volume: 9,
          speed: "fast",
          soundEnabled: false,
        }),
      }),
    );
    expect(bad.load()).toEqual({ ...DEFAULT_PREFERENCES, soundEnabled: false });
  });
});
