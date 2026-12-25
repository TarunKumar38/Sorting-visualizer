import { SoundEngine } from "../audio/SoundEngine";
import { WebAudioSynth } from "../audio/Synth";
import { createAlgorithmRegistry } from "../core/algorithms";
import { createInputRegistry } from "../core/inputs";
import { AnimationFrameClock, type Clock } from "../core/player/Clock";
import { ThemeManager } from "../theme/ThemeManager";
import { THEMES } from "../theme/themes";
import { browserStorage, PreferencesRepository } from "./PreferencesRepository";
import { decodeConfig, encodeConfig } from "./urlState";
import { Visualizer } from "./Visualizer";

export interface AppServices {
  visualizer: Visualizer;
  sound: SoundEngine;
  theme: ThemeManager;
  clock: Clock;
}

/**
 * Composition root: the only place that knows the concrete classes. It
 * builds the object graph once and wires the cross-cutting observers
 * (URL sync, saved speed, audio unlock). Nothing else uses `new` on a
 * service or reaches for a global.
 */
export function createApp(): AppServices {
  const prefs = new PreferencesRepository(browserStorage());
  const clock = new AnimationFrameClock();

  const visualizer = new Visualizer({
    algorithms: createAlgorithmRegistry(),
    inputs: createInputRegistry(),
    clock,
    config: decodeConfig(window.location.search),
    speed: prefs.load().speed,
  });
  const sound = new SoundEngine(new WebAudioSynth(), visualizer.player, prefs);
  const theme = new ThemeManager(
    THEMES,
    prefs,
    document.documentElement,
    window.matchMedia("(prefers-color-scheme: dark)").matches,
  );

  let lastConfig = visualizer.snapshot.get().config;
  let lastSpeed = visualizer.snapshot.get().speed;
  window.history.replaceState(null, "", encodeConfig(lastConfig));
  visualizer.snapshot.subscribe(() => {
    const { config, speed } = visualizer.snapshot.get();
    if (config !== lastConfig) {
      lastConfig = config;
      window.history.replaceState(null, "", encodeConfig(config));
    }
    if (speed !== lastSpeed) {
      lastSpeed = speed;
      prefs.save({ speed });
    }
  });

  // Browsers only start audio after a user gesture.
  const unlock = () => sound.unlock();
  window.addEventListener("pointerdown", unlock, { capture: true });
  window.addEventListener("keydown", unlock, { capture: true });

  return { visualizer, sound, theme, clock };
}
