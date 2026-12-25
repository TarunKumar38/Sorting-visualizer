import type { Tone } from "./ToneMapper";

/** What the sound engine needs from an audio backend. */
export interface Synth {
  /** Browsers only allow audio after a user gesture; call this from one. */
  unlock(): void;
  setVolume(volume: number): void;
  play(tone: Tone, pan: number): void;
  /** Rising sweep and a chord, played when a sort finishes. */
  fanfare(pan: number): void;
}

export class WebAudioSynth implements Synth {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private volume = 0.5;

  unlock(): void {
    if (typeof AudioContext === "undefined") return;
    if (!this.ctx) {
      this.ctx = new AudioContext();
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -18;
      compressor.ratio.value = 6;
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume * 0.4;
      this.master.connect(compressor).connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
  }

  setVolume(volume: number): void {
    this.volume = volume;
    if (this.ctx && this.master)
      this.master.gain.setTargetAtTime(volume * 0.4, this.ctx.currentTime, 0.02);
  }

  play(tone: Tone, pan: number, at?: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.master || ctx.state !== "running") return;
    const start = at ?? ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    const panner = ctx.createStereoPanner();
    osc.type = tone.waveform;
    osc.frequency.setValueAtTime(tone.frequency, start);
    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(tone.gain, start + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, start + tone.duration);
    panner.pan.value = pan;
    osc.connect(env).connect(panner).connect(this.master);
    osc.start(start);
    osc.stop(start + tone.duration + 0.02);
  }

  fanfare(pan: number): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== "running") return;
    const t0 = ctx.currentTime + 0.02;
    const notes = 24;
    for (let i = 0; i < notes; i++) {
      const frequency = 220 * Math.pow(2, (i / notes) * 2.5);
      this.play(
        { frequency, waveform: "triangle", duration: 0.08, gain: 0.35 },
        pan,
        t0 + i * 0.026,
      );
    }
    // C major chord once the sweep ends.
    for (const frequency of [523.25, 659.25, 783.99, 1046.5]) {
      this.play(
        { frequency, waveform: "sine", duration: 0.9, gain: 0.22 },
        pan,
        t0 + notes * 0.026,
      );
    }
  }
}
