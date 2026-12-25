export type PlayerStatus = "ready" | "playing" | "paused" | "finished";

/** The part of the player that states are allowed to drive. */
export interface PlayerContext {
  transition(status: PlayerStatus): void;
  startTicking(): void;
  stopTicking(): void;
  rewind(): void;
}

/**
 * State pattern: what play and pause mean depends on the player's state
 * (play when finished replays from the start, pause when ready does
 * nothing, entering "playing" starts the frame loop). Each state owns its
 * rules instead of one method full of status checks.
 */
export interface PlayerState {
  readonly status: PlayerStatus;
  enter(ctx: PlayerContext): void;
  exit(ctx: PlayerContext): void;
  play(ctx: PlayerContext): void;
  pause(ctx: PlayerContext): void;
}

abstract class BaseState implements PlayerState {
  abstract readonly status: PlayerStatus;
  enter(_ctx: PlayerContext): void {}
  exit(_ctx: PlayerContext): void {}
  play(ctx: PlayerContext): void {
    ctx.transition("playing");
  }
  pause(_ctx: PlayerContext): void {}
}

class ReadyState extends BaseState {
  readonly status = "ready";
}

class PausedState extends BaseState {
  readonly status = "paused";
}

class PlayingState extends BaseState {
  readonly status = "playing";
  enter(ctx: PlayerContext): void {
    ctx.startTicking();
  }
  exit(ctx: PlayerContext): void {
    ctx.stopTicking();
  }
  play(): void {}
  pause(ctx: PlayerContext): void {
    ctx.transition("paused");
  }
}

class FinishedState extends BaseState {
  readonly status = "finished";
  play(ctx: PlayerContext): void {
    ctx.rewind();
    ctx.transition("playing");
  }
}

/** States hold no data, so one shared instance of each is enough. */
export const PLAYER_STATES: Readonly<Record<PlayerStatus, PlayerState>> = {
  ready: new ReadyState(),
  playing: new PlayingState(),
  paused: new PausedState(),
  finished: new FinishedState(),
};
