import { beforeEach, describe, expect, it } from "vitest";
import { createAlgorithmRegistry } from "../algorithms";
import { RandomInput } from "../inputs/InputGenerator";
import { createRng } from "../util/rng";
import { ManualClock } from "./Clock";
import { Lane } from "./Lane";
import { Player, type PlayerEvents } from "./Player";

const registry = createAlgorithmRegistry();
const input = new RandomInput().generate(40, createRng(7));
const lane = (id: string) => {
  const algorithm = registry.get(id);
  return new Lane(algorithm, algorithm.record(input, { rng: createRng(1) }));
};

describe("Player", () => {
  let clock: ManualClock;
  let player: Player;

  beforeEach(() => {
    clock = new ManualClock();
    player = new Player(clock);
    player.load([lane("bubble")]);
  });

  it("starts ready at position 0", () => {
    expect(player.status).toBe("ready");
    expect(player.position).toBe(0);
  });

  it("advances at the configured speed while playing", () => {
    player.setSpeed(100);
    player.play();
    expect(player.status).toBe("playing");
    clock.advance(200);
    expect(player.position).toBeGreaterThanOrEqual(19);
    expect(player.position).toBeLessThanOrEqual(21);
  });

  it("applies a speed change mid-run", () => {
    player.setSpeed(10);
    player.play();
    clock.advance(1000);
    const before = player.position;
    player.setSpeed(100);
    clock.advance(1000);
    expect(player.position - before).toBeGreaterThan(80);
  });

  it("stops moving when paused", () => {
    player.setSpeed(100);
    player.play();
    clock.advance(100);
    player.pause();
    const at = player.position;
    clock.advance(500);
    expect(player.position).toBe(at);
    expect(player.status).toBe("paused");
  });

  it("finishes at the end and replays from the start on play", () => {
    player.setSpeed(2000);
    player.play();
    clock.advance(10_000);
    expect(player.status).toBe("finished");
    expect(player.position).toBe(player.total);
    player.play();
    expect(player.status).toBe("playing");
    expect(player.position).toBe(0);
  });

  it("steps pause playback and move one step", () => {
    player.stepForward();
    expect(player.position).toBe(1);
    expect(player.status).toBe("paused");
    player.stepBack();
    expect(player.position).toBe(0);
    expect(player.status).toBe("ready");
    player.stepBack();
    expect(player.position).toBe(0);
  });

  it("seek keeps playing", () => {
    player.play();
    player.seek(10);
    expect(player.status).toBe("playing");
    expect(player.position).toBe(10);
  });

  it("seeking to the end finishes without celebrating", () => {
    const events: PlayerEvents["laneFinished"][] = [];
    player.events.on("laneFinished", (e) => events.push(e));
    player.seek(player.total);
    expect(player.status).toBe("finished");
    expect(events).toHaveLength(1);
    expect(events[0].celebrate).toBe(false);
  });

  it("loading new lanes stops playback", () => {
    player.play();
    clock.advance(100);
    player.load([lane("merge")]);
    expect(player.status).toBe("ready");
    expect(player.position).toBe(0);
  });
});

describe("Player with several lanes", () => {
  it("finishes the shorter trace first", () => {
    const clock = new ManualClock();
    const player = new Player(clock);
    const fast = lane("merge");
    const slow = lane("bubble");
    expect(fast.length).toBeLessThan(slow.length);
    player.load([slow, fast]);

    const order: string[] = [];
    player.events.on("laneFinished", (e) => order.push(e.lane.algorithm.id));
    player.setSpeed(500);
    player.play();
    clock.advance(10_000);

    expect(order).toEqual(["merge", "bubble"]);
    expect(player.total).toBe(slow.length);
    expect(fast.cursor.done && slow.cursor.done).toBe(true);
  });
});
