import type { Identifiable } from "../core/util/Registry";

/** Design tokens. ThemeManager writes them as CSS variables; the canvas reads them directly. */
export interface ThemeTokens {
  bg: string;
  blob1: string;
  blob2: string;
  surface: string;
  surfaceStrong: string;
  line: string;
  text: string;
  muted: string;
  accent: string;
  accentText: string;
  barFrom: string;
  barTo: string;
  compare: string;
  swap: string;
  write: string;
  marker: string;
  sorted: string;
  /** Whether highlighted bars glow (looks good on dark backgrounds only). */
  glow: boolean;
}

export interface Theme extends Identifiable {
  readonly name: string;
  readonly scheme: "dark" | "light";
  readonly tokens: ThemeTokens;
}

export const THEMES: readonly Theme[] = [
  {
    id: "midnight",
    name: "Midnight",
    scheme: "dark",
    tokens: {
      bg: "#090d1a",
      blob1: "rgba(124, 58, 237, 0.30)",
      blob2: "rgba(14, 165, 233, 0.22)",
      surface: "rgba(255, 255, 255, 0.045)",
      surfaceStrong: "rgba(255, 255, 255, 0.08)",
      line: "rgba(255, 255, 255, 0.09)",
      text: "#e7eaf6",
      muted: "#8d94b3",
      accent: "#8b5cf6",
      accentText: "#ffffff",
      barFrom: "#6366f1",
      barTo: "#22d3ee",
      compare: "#fbbf24",
      swap: "#fb3f6c",
      write: "#fb923c",
      marker: "#e879f9",
      sorted: "#34d399",
      glow: true,
    },
  },
  {
    id: "daylight",
    name: "Daylight",
    scheme: "light",
    tokens: {
      bg: "#f4f6fb",
      blob1: "rgba(129, 140, 248, 0.28)",
      blob2: "rgba(56, 189, 248, 0.22)",
      surface: "rgba(255, 255, 255, 0.72)",
      surfaceStrong: "rgba(255, 255, 255, 0.95)",
      line: "rgba(15, 23, 42, 0.09)",
      text: "#0f172a",
      muted: "#64748b",
      accent: "#4f46e5",
      accentText: "#ffffff",
      barFrom: "#818cf8",
      barTo: "#38bdf8",
      compare: "#f59e0b",
      swap: "#e11d48",
      write: "#ea580c",
      marker: "#c026d3",
      sorted: "#10b981",
      glow: false,
    },
  },
  {
    id: "synthwave",
    name: "Synthwave",
    scheme: "dark",
    tokens: {
      bg: "#12041f",
      blob1: "rgba(255, 42, 109, 0.30)",
      blob2: "rgba(5, 217, 232, 0.20)",
      surface: "rgba(255, 255, 255, 0.05)",
      surfaceStrong: "rgba(255, 255, 255, 0.09)",
      line: "rgba(255, 140, 220, 0.14)",
      text: "#fde7ff",
      muted: "#b48dca",
      accent: "#ff2a6d",
      accentText: "#ffffff",
      barFrom: "#7b2ff7",
      barTo: "#ff2a6d",
      compare: "#f9f871",
      swap: "#05d9e8",
      write: "#ff9e00",
      marker: "#ffffff",
      sorted: "#00f5a0",
      glow: true,
    },
  },
  {
    id: "aurora",
    name: "Aurora",
    scheme: "dark",
    tokens: {
      bg: "#03110e",
      blob1: "rgba(20, 184, 166, 0.24)",
      blob2: "rgba(99, 102, 241, 0.22)",
      surface: "rgba(255, 255, 255, 0.045)",
      surfaceStrong: "rgba(255, 255, 255, 0.08)",
      line: "rgba(167, 243, 208, 0.10)",
      text: "#e3fbf3",
      muted: "#7fa99b",
      accent: "#2dd4bf",
      accentText: "#03110e",
      barFrom: "#2563eb",
      barTo: "#2dd4bf",
      compare: "#fde047",
      swap: "#fb7185",
      write: "#f97316",
      marker: "#c084fc",
      sorted: "#a3e635",
      glow: true,
    },
  },
  {
    id: "sepia",
    name: "Sepia",
    scheme: "light",
    tokens: {
      bg: "#f5efe4",
      blob1: "rgba(234, 179, 120, 0.30)",
      blob2: "rgba(214, 150, 140, 0.22)",
      surface: "rgba(255, 252, 245, 0.72)",
      surfaceStrong: "rgba(255, 252, 245, 0.95)",
      line: "rgba(80, 50, 20, 0.11)",
      text: "#2b2118",
      muted: "#8a7660",
      accent: "#b4532a",
      accentText: "#ffffff",
      barFrom: "#e0b07a",
      barTo: "#8c4a2f",
      compare: "#1d7fa8",
      swap: "#be123c",
      write: "#7c3aed",
      marker: "#0f766e",
      sorted: "#4d7c0f",
      glow: false,
    },
  },
];
