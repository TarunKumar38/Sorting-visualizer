import type { AlgorithmInfo, AlgorithmRegistry, SortAlgorithm } from "../core/algorithms";
import { StepDescriber } from "../core/describe/StepDescriber";
import { Observable } from "../core/events/Observable";
import { reversed, shuffled, type InputGenerator, type InputRegistry } from "../core/inputs";
import type { OperationCounts } from "../core/model/ArrayState";
import type { Clock } from "../core/player/Clock";
import { Lane } from "../core/player/Lane";
import { Player } from "../core/player/Player";
import type { PlayerStatus } from "../core/player/PlayerState";
import { createRng, deriveSeed, randomSeed } from "../core/util/rng";

export type Mode = "single" | "race";

export interface VisualizerConfig {
  mode: Mode;
  algorithmId: string;
  raceIds: readonly string[];
  size: number;
  inputId: string;
  seed: number;
}

export interface LaneSnapshot {
  algorithm: AlgorithmInfo;
  pseudocode: readonly string[];
  activeLine: number;
  description: string;
  counts: Readonly<OperationCounts>;
  totals: Readonly<OperationCounts>;
  position: number;
  length: number;
  done: boolean;
  /** 1 = fewest steps. Lanes with equal step counts share a rank. */
  rank: number;
}

export interface VisualizerSnapshot {
  config: VisualizerConfig;
  status: PlayerStatus;
  position: number;
  total: number;
  speed: number;
  lanes: readonly LaneSnapshot[];
}

export const SIZE_LIMITS = { min: 5, max: 500 } as const;
export const RACE_LIMITS = { min: 2, max: 4 } as const;
const UI_REFRESH_MS = 50;

export interface VisualizerDeps {
  algorithms: AlgorithmRegistry;
  inputs: InputRegistry;
  clock: Clock;
  config?: Partial<VisualizerConfig>;
  speed?: number;
}

/**
 * Facade pattern: the one object the UI talks to. Each method is a user
 * action ("shuffle", "pick merge sort"); the facade turns it into input
 * generation, trace recording and player calls, and publishes an
 * immutable snapshot for the UI to render.
 */
export class Visualizer {
  readonly player: Player;
  readonly snapshot: Observable<VisualizerSnapshot>;
  private readonly algorithmRegistry: AlgorithmRegistry;
  private readonly inputRegistry: InputRegistry;
  private readonly clock: Clock;
  private config: VisualizerConfig;
  private input: number[] = [];
  private lastPublish = -Infinity;

  constructor(deps: VisualizerDeps) {
    this.algorithmRegistry = deps.algorithms;
    this.inputRegistry = deps.inputs;
    this.clock = deps.clock;
    this.player = new Player(deps.clock);
    if (deps.speed !== undefined) this.player.setSpeed(deps.speed);
    this.config = this.sanitize({
      mode: "single",
      algorithmId: "quick-random",
      raceIds: ["bubble", "insertion", "merge", "quick-random"],
      size: 60,
      inputId: "random",
      seed: randomSeed(),
      ...deps.config,
    });

    this.player.events.on("moved", () => this.publish());
    this.player.events.on("statusChanged", () => this.publish(true));
    this.player.events.on("laneFinished", () => this.publish(true));

    this.snapshot = new Observable(this.buildSnapshot());
    this.regenerate();
  }

  get algorithms(): SortAlgorithm[] {
    return this.algorithmRegistry.list();
  }

  get inputGenerators(): InputGenerator[] {
    return this.inputRegistry.list();
  }

  // Array and algorithm choices. Each one rebuilds the traces and rewinds.

  setMode(mode: Mode): void {
    this.update({ mode }, false);
  }

  selectAlgorithm(id: string): void {
    this.update({ algorithmId: id }, false);
  }

  /** Adds or removes an algorithm from the race, keeping 2 to 4 lanes. */
  toggleRaceAlgorithm(id: string): void {
    const ids = this.config.raceIds;
    if (ids.includes(id)) {
      if (ids.length > RACE_LIMITS.min)
        this.update({ raceIds: ids.filter((x) => x !== id) }, false);
    } else if (ids.length < RACE_LIMITS.max) {
      const order = this.algorithms.map((a) => a.id);
      const next = [...ids, id].sort((a, b) => order.indexOf(a) - order.indexOf(b));
      this.update({ raceIds: next }, false);
    }
  }

  setSize(size: number): void {
    this.update({ size }, true);
  }

  setInput(inputId: string): void {
    this.update({ inputId, seed: randomSeed() }, true);
  }

  newArray(): void {
    this.update({ seed: randomSeed() }, true);
  }

  /** Shuffles the array as it is on screen (so a sorted result can be re-sorted). */
  shuffle(): void {
    this.input = shuffled(this.currentValues(), createRng(randomSeed()));
    this.rebuild();
  }

  /** Reverses the array as it is on screen. */
  reverse(): void {
    this.input = reversed(this.currentValues());
    this.rebuild();
  }

  // Playback, delegated to the player.

  play(): void {
    this.player.play();
  }
  pause(): void {
    this.player.pause();
  }
  toggle(): void {
    this.player.toggle();
  }
  stepForward(count = 1): void {
    this.player.stepForward(count);
  }
  stepBack(count = 1): void {
    this.player.stepBack(count);
  }
  seek(position: number): void {
    this.player.seek(position);
  }
  reset(): void {
    this.player.reset();
  }
  jumpToEnd(): void {
    this.player.pause();
    this.player.seek(this.player.total);
  }
  setSpeed(stepsPerSecond: number): void {
    this.player.setSpeed(stepsPerSecond);
    this.publish(true);
  }

  // Internals.

  private update(patch: Partial<VisualizerConfig>, newInput: boolean): void {
    this.config = this.sanitize({ ...this.config, ...patch });
    if (newInput) this.regenerate();
    else this.rebuild();
  }

  private sanitize(c: VisualizerConfig): VisualizerConfig {
    const known = (id: string) => this.algorithmRegistry.has(id);
    const raceIds = [...new Set(c.raceIds.filter(known))].slice(0, RACE_LIMITS.max);
    for (const a of this.algorithms) {
      if (raceIds.length >= RACE_LIMITS.min) break;
      if (!raceIds.includes(a.id)) raceIds.push(a.id);
    }
    return {
      mode: c.mode === "race" ? "race" : "single",
      algorithmId: known(c.algorithmId) ? c.algorithmId : this.algorithms[0].id,
      raceIds,
      size: Math.round(Math.min(SIZE_LIMITS.max, Math.max(SIZE_LIMITS.min, c.size || 0))),
      inputId: this.inputRegistry.has(c.inputId) ? c.inputId : this.inputGenerators[0].id,
      seed: Number.isFinite(c.seed) ? Math.abs(Math.floor(c.seed)) : randomSeed(),
    };
  }

  private regenerate(): void {
    const generator = this.inputRegistry.get(this.config.inputId);
    this.input = generator.generate(this.config.size, createRng(this.config.seed));
    this.rebuild();
  }

  private currentValues(): readonly number[] {
    return this.player.lanes[0]?.cursor.view.values ?? this.input;
  }

  private rebuild(): void {
    const ids = this.config.mode === "race" ? this.config.raceIds : [this.config.algorithmId];
    const lanes = ids.map((id) => {
      const algorithm = this.algorithmRegistry.get(id);
      const rng = createRng(deriveSeed(this.config.seed, id));
      return new Lane(algorithm, algorithm.record(this.input, { rng }));
    });
    this.player.load(lanes);
    this.publish(true);
  }

  /** Throttles UI updates while playing; everything else publishes at once. */
  private publish(force = false): void {
    const now = this.clock.now();
    if (!force && this.player.status === "playing" && now - this.lastPublish < UI_REFRESH_MS)
      return;
    this.lastPublish = now;
    this.snapshot.set(this.buildSnapshot());
  }

  private buildSnapshot(): VisualizerSnapshot {
    const lanes = this.player.lanes;
    const lengths = lanes.map((l) => l.length);
    return {
      config: this.config,
      status: this.player.status,
      position: this.player.position,
      total: this.player.total,
      speed: this.player.speed,
      lanes: lanes.map((lane, i) => {
        const { cursor, algorithm } = lane;
        const step = cursor.lastStep;
        return {
          algorithm: algorithm.info,
          pseudocode: algorithm.pseudocode.lines,
          activeLine: step?.line ?? -1,
          description: new StepDescriber(cursor.view, algorithm.info).describe(step),
          counts: { ...cursor.view.counts },
          totals: lane.trace.totals,
          position: cursor.position,
          length: lane.length,
          done: cursor.done,
          rank: 1 + lengths.filter((len) => len < lengths[i]).length,
        };
      }),
    };
  }
}
