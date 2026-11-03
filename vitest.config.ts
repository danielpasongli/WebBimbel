import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
    globalSetup: ["tests/global-setup.ts"],
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 120000,
    env: {
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/bimbel_test",
      MIDTRANS_SERVER_KEY: "SB-Mid-server-TEST",
      PAYMENT_MODE: "simulator",
    },
  },
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
});
