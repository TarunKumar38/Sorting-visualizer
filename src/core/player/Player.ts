import { Emitter } from "../events/Emitter";
import type { Clock } from "./Clock";
import type { Lane } from "./Lane";
import {
  PLAYER_STATES,
  type PlayerContext,
  type PlayerState,
  type PlayerStatus,
} from "./PlayerState";

export type MoveCause = "tick" | "step" | "seek" | "reset";

export interface PlayerEvents {
  loaded: readonly Lane[];
  moved: { cause: MoveCause; changed: readonly Lane[] };
  /** `celebrate` is true when the lane finished by playing or stepping, not by seeking. */
  laneFinished: { lane: Lane; laneIndex: number; celebrate: boolean };
  statusChanged: PlayerStatus;
}

/** Timing of the latest move, used by the renderer to animate swaps. */
export interface Motion {
  at: number;
  durationMs: number;
}

export const MIN_SPEED = 1;
export const MAX_SPEED = 2000;

/**
 * Plays one or more lanes on a shared step counter. All lanes advance
 * together, so in race mode the algorithm with fewer steps finishes first.
 */
export class Player {
  readonly events = new Emitter<PlayerEvents>();
  private readonly clock: Clock;
  private laneList: Lane[] = [];
  private pos = 0;
  private stepsPerSecond = 40;
  private carry = 0;
  private lastFrameAt = 0;
  private cancelFrame: (() => void) | null = null;
  private state: PlayerState = PLAYER_STATES.ready;
  private lastMotion: Motion = { at: -Infinity, durationMs: 0 };

  /** Internal API for the states, kept off the public surface. */
  private readonly ctx: PlayerContext = {
    transition: (status) => this.transition(status),
    startTicking: () => this.startTicking(),
    stopTicking: () => this.stopTicking(),
    rewind: () => this.moveTo(0, "reset"),
  };

  constructor(clock: Clock) {
    this.clock = clock;
  }

  get status(): PlayerStatus {
    return this.state.status;
  }
  get position(): number {
    return this.pos;
  }
  /** Steps until every lane has finished. */
  get total(): number {
    return this.laneList.reduce((m, lane) => Math.max(m, lane.length), 0);
  }
  get speed(): number {
    return this.stepsPerSecond;
  }
  get lanes(): readonly Lane[] {
    return this.laneList;
  }
  get motion(): Motion {
    return this.lastMotion;
  }
  now(): number {
    return this.clock.now();
  }

  load(lanes: Lane[]): void {
    this.transition("ready");
    this.laneList = lanes;
    this.pos = 0;
    this.lastMotion = { at: -Infinity, durationMs: 0 };
    this.events.emit("loaded", lanes);
  }

  play(): void {
    if (this.laneList.length > 0) this.state.play(this.ctx);
  }

  pause(): void {
    this.state.pause(this.ctx);
  }

  toggle(): void {
    if (this.status === "playing") this.pause();
    else this.play();
  }

  stepForward(count = 1): void {
    this.pause();
    this.moveTo(this.pos + count, "step");
    this.settle();
  }

  stepBack(count = 1): void {
    this.pause();
    this.moveTo(this.pos - count, "step");
    this.settle();
  }

  /** Jumps to a step; keeps playing if it was playing. */
  seek(position: number): void {
    this.moveTo(position, "seek");
    this.settle();
  }

  reset(): void {
    this.pause();
    this.moveTo(0, "reset");
    this.settle();
  }

  setSpeed(stepsPerSecond: number): void {
    this.stepsPerSecond = Math.min(MAX_SPEED, Math.max(MIN_SPEED, stepsPerSecond));
  }

  // State plumbing.

  private transition(status: PlayerStatus): void {
    const next = PLAYER_STATES[status];
    if (next === this.state) return;
    this.state.exit(this.ctx);
    this.state = next;
    next.enter(this.ctx);
    this.events.emit("statusChanged", status);
  }

  /** Picks the resting state after a manual move. */
  private settle(): void {
    if (this.pos >= this.total) this.transition("finished");
    else if (this.status === "playing") return;
    else this.transition(this.pos === 0 ? "ready" : "paused");
  }

  private startTicking(): void {
    this.lastFrameAt = this.clock.now();
    this.carry = 0;
    this.scheduleFrame();
  }

  private stopTicking(): void {
    this.cancelFrame?.();
    this.cancelFrame = null;
  }

  private scheduleFrame(): void {
    this.cancelFrame = this.clock.requestFrame(this.onFrame);
  }

  private readonly onFrame = (now: number): void => {
    this.cancelFrame = null;
    // Cap the gap so a backgrounded tab does not jump ahead on return.
    const elapsed = Math.min(now - this.lastFrameAt, 100);
    this.lastFrameAt = now;
    this.carry += (elapsed * this.stepsPerSecond) / 1000;
    const steps = Math.floor(this.carry);
    if (steps > 0) {
      this.carry -= steps;
      this.moveTo(this.pos + steps, "tick");
    }
    if (this.pos >= this.total) this.transition("finished");
    else this.scheduleFrame();
  };

  private moveTo(target: number, cause: MoveCause): void {
    const k = Math.max(0, Math.min(Math.round(target), this.total));
    if (k === this.pos && cause !== "reset") return;
    this.pos = k;
    const now = this.clock.now();
    const changed: Lane[] = [];
    const finished: number[] = [];

    this.laneList.forEach((lane, index) => {
      const before = lane.cursor.position;
      lane.cursor.seek(k);
      if (lane.cursor.position !== before) changed.push(lane);
      if (lane.cursor.done && before < lane.length) finished.push(index);
    });

    const durationMs =
      cause === "tick" ? Math.min(1000 / this.stepsPerSecond, 260) : cause === "step" ? 180 : 0;
    this.lastMotion = { at: now, durationMs };
    this.events.emit("moved", { cause, changed });

    const celebrate = cause === "tick" || cause === "step";
    for (const laneIndex of finished) {
      this.events.emit("laneFinished", { lane: this.laneList[laneIndex], laneIndex, celebrate });
    }
  }
}
