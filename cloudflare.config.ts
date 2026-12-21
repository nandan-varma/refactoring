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
      // /api/refactor bills OpenAI and Google per call and needs no sign-in: cap it per client.
      REFACTOR_RATE_LIMIT: bindings.rateLimit({
        namespace: "1003",
        simple: { limit: 5, period: 60 },
      }),
      OPENAI_API_KEY: bindings.secret(),
      GOOGLE_GENERATIVE_AI_API_KEY: bindings.secret(),
    },
  }),
});
