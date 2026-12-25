import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { legacyPlugin } from "./tools/legacyPlugin.ts";

export default defineConfig(({ mode }) => {
  // LEGACY_PATH can come from the shell, CI secrets or .env.local.
  const env = loadEnv(mode, process.cwd(), "");
  return {
    // Relative base so the build works from any GitHub Pages path.
    base: "./",
    plugins: [react(), tailwindcss(), legacyPlugin(process.env.LEGACY_PATH ?? env.LEGACY_PATH)],
    test: {
      environment: "node",
      include: ["src/**/*.test.ts", "tools/**/*.test.ts"],
      coverage: {
        include: [
          "src/core/**",
          "src/app/Visualizer.ts",
          "src/app/PreferencesRepository.ts",
          "src/app/urlState.ts",
        ],
        exclude: ["**/*.test.ts"],
      },
    },
  };
});
