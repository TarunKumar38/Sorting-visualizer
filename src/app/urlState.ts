import type { VisualizerConfig } from "./Visualizer";

/** Encodes the parts of the config that reproduce a run, for shareable links. */
export function encodeConfig(c: VisualizerConfig): string {
  const params = new URLSearchParams();
  params.set("mode", c.mode);
  if (c.mode === "race") params.set("race", c.raceIds.join(","));
  else params.set("algo", c.algorithmId);
  params.set("n", String(c.size));
  params.set("input", c.inputId);
  params.set("seed", String(c.seed));
  return `?${params.toString()}`;
}

/** Reads what it can from a query string. The Visualizer validates the result. */
export function decodeConfig(search: string): Partial<VisualizerConfig> {
  const p = new URLSearchParams(search);
  const out: Partial<VisualizerConfig> = {};
  const mode = p.get("mode");
  if (mode === "single" || mode === "race") out.mode = mode;
  const algo = p.get("algo");
  if (algo) out.algorithmId = algo;
  const race = p.get("race");
  if (race) out.raceIds = race.split(",").filter(Boolean);
  const n = Number(p.get("n"));
  if (p.has("n") && Number.isFinite(n)) out.size = n;
  const input = p.get("input");
  if (input) out.inputId = input;
  const seed = Number(p.get("seed"));
  if (p.has("seed") && Number.isFinite(seed)) out.seed = seed;
  return out;
}
