import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "refactoring",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-17",
    domains: ["r.nandan.fyi"],
    observability: { enabled: true },
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      OPENAI_API_KEY: bindings.secret(),
      GOOGLE_GENERATIVE_AI_API_KEY: bindings.secret(),
    },
  }),
});
