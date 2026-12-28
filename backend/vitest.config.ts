import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "unit",
          environment: "node",
          include: ["tests/unit/**/*.test.ts"],
          clearMocks: true,
          restoreMocks: true,
        },
      },
      {
        test: {
          name: "integration",
          environment: "node",
          include: ["tests/integration/**/*.test.ts"],
          setupFiles: ["./tests/setup/integration.ts"],
          clearMocks: true,
          restoreMocks: true,
          fileParallelism: false,
          isolate: true,
          testTimeout: 15_000,
          hookTimeout: 30_000,
        },
      },
    ],
  },
});
