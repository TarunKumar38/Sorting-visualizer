import type { PreferencesRepository } from "../app/PreferencesRepository";
import { Observable } from "../core/events/Observable";
import type { Player, PlayerEvents } from "../core/player/Player";
import type { Synth } from "./Synth";
import { ToneMapper } from "./ToneMapper";

/**
 * Observer of the player: turns each move into a tone and each finished
 * sort into a fanfare. In race mode lanes are spread across the stereo
 * field so you can hear which one is still working.
 */
export class SoundEngine {
  readonly enabled: Observable<boolean>;
  readonly volume: Observable<number>;
  private readonly synth: Synth;
  private readonly player: Player;
  private readonly prefs: PreferencesRepository;

  constructor(synth: Synth, player: Player, prefs: PreferencesRepository) {
    this.synth = synth;
    this.player = player;
    this.prefs = prefs;
    const saved = prefs.load();
    this.enabled = new Observable(saved.soundEnabled);
    this.volume = new Observable(saved.volume);
    synth.setVolume(saved.volume);
    player.events.on("moved", (e) => this.onMoved(e));
    player.events.on("laneFinished", (e) => this.onFinished(e));
  }

  /** Call from any user gesture so the browser lets audio start. */
  unlock(): void {
    if (this.enabled.get()) this.synth.unlock();
  }

  setEnabled(on: boolean): void {
    this.enabled.set(on);
    this.prefs.save({ soundEnabled: on });
    if (on) this.synth.unlock();
  }

  toggle(): void {
    this.setEnabled(!this.enabled.get());
  }

  setVolume(volume: number): void {
    const v = Math.min(1, Math.max(0, volume));
    this.volume.set(v);
    this.synth.setVolume(v);
    this.prefs.save({ volume: v });
  }

  private pan(laneIndex: number): number {
    const n = this.player.lanes.length;
    return n <= 1 ? 0 : -0.7 + (1.4 * laneIndex) / (n - 1);
  }

  private onMoved({ cause, changed }: PlayerEvents["moved"]): void {
    if (!this.enabled.get() || cause === "reset") return;
    const lanes = this.player.lanes;
    const scale = 1 / Math.sqrt(lanes.length);
    for (const lane of changed) {
      const tone = lane.cursor.lastStep?.accept(
        new ToneMapper(lane.cursor.view, lane.trace.maxValue),
      );
      if (tone)
        this.synth.play({ ...tone, gain: tone.gain * scale }, this.pan(lanes.indexOf(lane)));
    }
  }

  private onFinished({ laneIndex, celebrate }: PlayerEvents["laneFinished"]): void {
    if (this.enabled.get() && celebrate) this.synth.fanfare(this.pan(laneIndex));
  }
}
