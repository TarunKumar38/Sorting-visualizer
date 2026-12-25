export type FrameCallback = (now: number) => void;

/**
 * Dependency inversion: the player needs "the current time" and "call me on
 * the next frame", not requestAnimationFrame itself. The browser uses
 * AnimationFrameClock; tests use ManualClock to drive time by hand.
 */
export interface Clock {
  now(): number;
  /** Schedules one callback and returns a function that cancels it. */
  requestFrame(callback: FrameCallback): () => void;
}

export class AnimationFrameClock implements Clock {
  now(): number {
    return performance.now();
  }

  requestFrame(callback: FrameCallback): () => void {
    const id = requestAnimationFrame(callback);
    return () => cancelAnimationFrame(id);
  }
}

export class ManualClock implements Clock {
  private time = 0;
  private queue = new Set<FrameCallback>();

  now(): number {
    return this.time;
  }

  requestFrame(callback: FrameCallback): () => void {
    this.queue.add(callback);
    return () => this.queue.delete(callback);
  }

  /** Advances time in frames of `frameMs`, running the callbacks due each frame. */
  advance(ms: number, frameMs = 16): void {
    for (let elapsed = 0; elapsed < ms; elapsed += frameMs) {
      this.time += Math.min(frameMs, ms - elapsed);
      const due = [...this.queue];
      this.queue.clear();
      due.forEach((callback) => callback(this.time));
    }
  }
}
