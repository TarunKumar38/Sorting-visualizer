import type { Observable } from "../core/events/Observable";
import type { Clock } from "../core/player/Clock";
import type { Lane } from "../core/player/Lane";
import type { Player } from "../core/player/Player";
import type { Theme } from "../theme/themes";
import { gradient } from "./color";
import { HighlightVisitor, type Highlight } from "./HighlightVisitor";

const FINALE_MS = 900;
const highlighter = new HighlightVisitor();
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export interface RendererOptions {
  canvas: HTMLCanvasElement;
  laneIndex: number;
  player: Player;
  theme: Observable<Theme>;
  clock: Clock;
  reducedMotion: () => boolean;
}

/**
 * Draws one lane as bars on a canvas. It observes the player and the theme
 * and only runs a frame loop while something is animating (a swap slide or
 * the finishing sweep); otherwise it redraws on change.
 */
export class CanvasBarRenderer {
  private readonly opts: RendererOptions;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly unsubscribers: (() => void)[] = [];
  private readonly resizeObserver: ResizeObserver;
  private cancelFrame: (() => void) | null = null;
  private finaleStart = -Infinity;
  private barColors: string[] = [];
  private barColorsKey = "";
  private width = 0;
  private height = 0;
  private dpr = 1;

  constructor(opts: RendererOptions) {
    this.opts = opts;
    const ctx = opts.canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D is not supported");
    this.ctx = ctx;

    const { player, theme } = opts;
    this.unsubscribers.push(
      player.events.on("moved", () => this.invalidate()),
      player.events.on("loaded", () => {
        this.finaleStart = -Infinity;
        this.invalidate();
      }),
      player.events.on("laneFinished", (e) => {
        if (e.laneIndex === opts.laneIndex && e.celebrate) this.finaleStart = opts.clock.now();
        this.invalidate();
      }),
      theme.subscribe(() => this.invalidate()),
    );
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(opts.canvas);
    this.resize();
  }

  dispose(): void {
    this.unsubscribers.forEach((off) => off());
    this.resizeObserver.disconnect();
    this.cancelFrame?.();
  }

  private get lane(): Lane | undefined {
    return this.opts.player.lanes[this.opts.laneIndex];
  }

  private resize(): void {
    const { canvas } = this.opts;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(1, Math.round(canvas.clientWidth * this.dpr));
    this.height = Math.max(1, Math.round(canvas.clientHeight * this.dpr));
    canvas.width = this.width;
    canvas.height = this.height;
    this.invalidate();
  }

  /** Requests one redraw on the next frame. */
  private invalidate(): void {
    if (!this.cancelFrame) this.cancelFrame = this.opts.clock.requestFrame(this.frame);
  }

  private readonly frame = (now: number): void => {
    this.cancelFrame = null;
    const animating = this.draw(now);
    if (animating) this.invalidate();
  };

  /** Draws the lane and returns true while an animation is still running. */
  private draw(now: number): boolean {
    const { ctx, width: W, height: H, dpr } = this;
    ctx.clearRect(0, 0, W, H);
    const lane = this.lane;
    if (!lane) return false;

    const tokens = this.opts.theme.get().tokens;
    const view = lane.cursor.view;
    const values = view.values;
    const n = values.length;
    if (n === 0) return false;
    const max = lane.trace.maxValue;
    const reduced = this.opts.reducedMotion();

    const key = `${tokens.barFrom}${tokens.barTo}${max}`;
    if (key !== this.barColorsKey) {
      this.barColors = gradient(tokens.barFrom, tokens.barTo, max + 1);
      this.barColorsKey = key;
    }

    const slot = W / n;
    const gap = slot > 6 * dpr ? Math.max(dpr, slot * 0.2) : slot > 3 * dpr ? 0.6 * dpr : 0;
    const barW = Math.max(0.5, slot - gap);
    const radius = barW > 3 * dpr ? Math.min(barW / 2, 6 * dpr) : 0;
    const showLabels = slot >= 22 * dpr;
    const top = showLabels ? 22 * dpr : 8 * dpr;
    const usable = H - top;

    const step = lane.cursor.lastStep;
    const highlight: Highlight | null = lane.cursor.done
      ? null
      : (step?.accept(highlighter) ?? null);
    const roleOf = new Map<number, string>();
    if (highlight) {
      const color = tokens[highlight.role];
      for (const i of highlight.indices) roleOf.set(i, color);
    }

    const motion = this.opts.player.motion;
    let slide = 1;
    if (highlight?.swap && motion.durationMs > 40 && !reduced) {
      slide = Math.min(1, (now - motion.at) / motion.durationMs);
    }
    const finaleT = reduced ? 1 : Math.min(1, (now - this.finaleStart) / FINALE_MS);
    const sweepHead = lane.cursor.done ? finaleT * (n + 4) : -1;

    const xOf = (i: number) => i * slot + gap / 2;
    let swapX: Map<number, number> | null = null;
    let lift = 0;
    if (highlight?.swap && slide < 1) {
      const [i, j] = highlight.swap;
      const e = easeInOut(slide);
      swapX = new Map([
        [i, xOf(j) + (xOf(i) - xOf(j)) * e],
        [j, xOf(i) + (xOf(j) - xOf(i)) * e],
      ]);
      lift = Math.sin(Math.PI * e) * 6 * dpr;
    }

    const glow = tokens.glow && !reduced;
    ctx.font = `${10 * dpr}px "JetBrains Mono Variable", ui-monospace, monospace`;
    ctx.textAlign = "center";

    for (let i = 0; i < n; i++) {
      const v = values[i];
      const h = Math.max(2 * dpr, (v / max) * usable);
      const x = swapX?.get(i) ?? xOf(i);
      const y = H - h - (swapX?.has(i) ? lift : 0);

      let color = this.barColors[v] ?? this.barColors[this.barColors.length - 1];
      let alpha = 1;
      const hot = roleOf.get(i);
      if (lane.cursor.done) {
        if (i < sweepHead) color = tokens.sorted;
        if (finaleT < 1 && Math.abs(i - sweepHead) < 2) color = tokens.text;
      } else if (hot) color = hot;
      else if (i === view.marker) color = tokens.marker;
      else if (view.isSorted(i)) color = tokens.sorted;
      else if (!view.inFocus(i)) alpha = 0.28;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      if (glow && (hot || i === view.marker)) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 16 * dpr;
      }
      ctx.beginPath();
      if (radius > 0) ctx.roundRect(x, y, barW, h, [radius, radius, 0, 0]);
      else ctx.rect(x, y, barW, h);
      ctx.fill();
      ctx.shadowBlur = 0;

      if (showLabels) {
        ctx.globalAlpha = hot ? 1 : 0.7;
        ctx.fillStyle = hot ?? tokens.muted;
        ctx.fillText(String(v), x + barW / 2, y - 6 * dpr);
      }
    }
    ctx.globalAlpha = 1;
    return slide < 1 || (lane.cursor.done && finaleT < 1);
  }
}
