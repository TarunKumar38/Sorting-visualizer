import { useEffect, useRef } from "react";
import { CanvasBarRenderer } from "../../render/CanvasBarRenderer";
import { useServices } from "../services";
import { cx } from "./primitives";

const reducedMotionQuery =
  typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

/** React shell around CanvasBarRenderer; the renderer draws outside React's render cycle. */
export function BarCanvas({
  laneIndex,
  className,
  label,
}: {
  laneIndex: number;
  className?: string;
  label: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { visualizer, theme, clock } = useServices();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new CanvasBarRenderer({
      canvas,
      laneIndex,
      player: visualizer.player,
      theme: theme.current,
      clock,
      reducedMotion: () => reducedMotionQuery?.matches ?? false,
    });
    return () => renderer.dispose();
  }, [laneIndex, visualizer, theme, clock]);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={label}
      className={cx("block h-full w-full", className)}
    />
  );
}
