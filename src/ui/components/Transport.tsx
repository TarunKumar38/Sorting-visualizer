import { Pause, Play, SkipBack, SkipForward, StepBack, StepForward } from "lucide-react";
import { MAX_SPEED, MIN_SPEED } from "../../core/player/Player";
import { useServices, useSnapshot } from "../services";
import { IconButton, Slider } from "./primitives";

// Logarithmic so 1–20 steps/s gets as much slider travel as 200–2000.
const SPEED_STEPS = 1000;
const toSlider = (speed: number) =>
  Math.round((Math.log(speed / MIN_SPEED) / Math.log(MAX_SPEED / MIN_SPEED)) * SPEED_STEPS);
const fromSlider = (v: number) =>
  Math.round(MIN_SPEED * Math.pow(MAX_SPEED / MIN_SPEED, v / SPEED_STEPS));

export function Transport() {
  const { visualizer } = useServices();
  const snap = useSnapshot();
  const playing = snap.status === "playing";
  const atStart = snap.position === 0;
  const atEnd = snap.position >= snap.total;

  return (
    <section className="panel flex flex-col gap-4 px-4 py-4 sm:px-5 xl:flex-row xl:items-center">
      <div className="flex items-center justify-center gap-1">
        <IconButton
          label="Back to start (Home)"
          disabled={atStart}
          onClick={() => visualizer.reset()}
        >
          <SkipBack size={19} />
        </IconButton>
        <IconButton label="Step back (←)" disabled={atStart} onClick={() => visualizer.stepBack()}>
          <StepBack size={19} />
        </IconButton>
        <IconButton
          primary
          label={playing ? "Pause (Space)" : atEnd ? "Replay (Space)" : "Play (Space)"}
          onClick={() => visualizer.toggle()}
          className="mx-1"
        >
          {playing ? (
            <Pause size={24} fill="currentColor" />
          ) : (
            <Play size={24} fill="currentColor" className="ml-0.5" />
          )}
        </IconButton>
        <IconButton
          label="Step forward (→)"
          disabled={atEnd}
          onClick={() => visualizer.stepForward()}
        >
          <StepForward size={19} />
        </IconButton>
        <IconButton
          label="Jump to end (End)"
          disabled={atEnd}
          onClick={() => visualizer.jumpToEnd()}
        >
          <SkipForward size={19} />
        </IconButton>
      </div>

      <Slider
        className="flex-1"
        label="Timeline"
        value={snap.position}
        min={0}
        max={snap.total}
        onChange={(v) => visualizer.seek(v)}
        display={`${snap.position.toLocaleString()} / ${snap.total.toLocaleString()}`}
      />

      <Slider
        className="xl:w-56"
        label="Speed"
        value={toSlider(snap.speed)}
        min={0}
        max={SPEED_STEPS}
        onChange={(v) => visualizer.setSpeed(fromSlider(v))}
        display={`${snap.speed.toLocaleString()} steps/s`}
      />
    </section>
  );
}
