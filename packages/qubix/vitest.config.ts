import path from "path";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: "happy-dom",
    setupFiles: ["./src/test/setup.ts"],
    pool: "threads",
    singleThread: true,
    onConsoleLog(log, type) {
      // Suppress happy-dom warnings when loading iframes
      if (
        type === "stderr" &&
        (log.includes("AsyncTaskManager") ||
          log.includes("AbortError") ||
          log.includes("NetworkError") ||
          log.includes("Failed to execute"))
      ) {
        return false;
      }
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@/lib": path.resolve(__dirname, "./src/lib"),
      "@/features": path.resolve(__dirname, "./src/features"),
      "@/ui": path.resolve(__dirname, "./src/ui"),
    },
  },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any);
