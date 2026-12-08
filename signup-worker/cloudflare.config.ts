import { defineConfig, bindings } from "cf/config";
import * as entrypoint from "./src/index.js" with { type: "cf-worker" };
export default defineConfig({
  accountId: "5f470639a4d4173b9e7d391cdf83e0c0",
  worker: {
    name: "sopavo-signup",
    entrypoint,
    compatibilityDate: "2026-11-01",
    workersDev: true,
    env: { SIGNUPS: bindings.kv() },
  },
});
