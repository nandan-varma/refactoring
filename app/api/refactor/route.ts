import { env } from "cloudflare:workers";
import { APICallError, generateText, Output } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";
import type { GoogleModelId } from "@ai-sdk/google/internal";
import { z } from "zod";
import { models, isValidModelId, getModelById } from "@/lib/models";
import { DEFAULT_MODEL_ID } from "@/lib/constants";
import { system_prompt } from "@/lib/prompt";

const modelIds = models.map((m) => m.id);

// Every call is billed by the provider and the route is public: bound input and output.
const MAX_CODE_CHARS = 20_000;
const MAX_OUTPUT_TOKENS = 8_000;

const requestSchema = z.object({
  code: z.string().max(MAX_CODE_CHARS),
  model: z.enum(modelIds).optional().default(DEFAULT_MODEL_ID),
});

const codeSmellSchema = z.object({
  smell: z
    .string()
    .describe(
      'The type of code smell identified (e.g., "Long Function", "Magic Numbers", "Poor Naming")',
    ),
  description: z
    .string()
    .describe(
      "A brief description of how this smell was addressed in the refactored code",
    ),
});

const refactoringOutputSchema = z.object({
  refactoredCode: z.string().describe("The refactored code"),
  explanation: z
    .array(codeSmellSchema)
    .describe("List of code smells identified and how they were addressed"),
});

export type CodeSmell = z.infer<typeof codeSmellSchema>;
export type RefactoringOutput = z.infer<typeof refactoringOutputSchema>;

export async function POST(req: Request) {
  const { success } = await env.REFACTOR_RATE_LIMIT.limit({
    key: req.headers.get("cf-connecting-ip") ?? "unknown",
  });
  if (!success) {
    return Response.json(
      { error: "Too many requests. Try again in a minute." },
      { status: 429, headers: { "retry-after": "60" } },
    );
  }

  try {
    const body = await req.json();
    const { code, model: modelId } = requestSchema.parse(body);

    if (!isValidModelId(modelId)) {
      return Response.json({ error: "Invalid model ID" }, { status: 400 });
    }

    const modelConfig = getModelById(modelId);

    if (!modelConfig) {
      return Response.json({ error: "Model not found" }, { status: 400 });
    }

    // Select the appropriate provider and model
    let modelInstance;
    if (modelConfig.provider === "google") {
      const apiKey = env.GOOGLE_GENERATIVE_AI_API_KEY;
      if (!apiKey) {
        return Response.json(
          { error: "Missing GOOGLE_GENERATIVE_AI_API_KEY" },
          { status: 500 },
        );
      }
      const google = createGoogleGenerativeAI({ apiKey });
      modelInstance = google(modelConfig.ModelId as GoogleModelId);
    } else if (modelConfig.provider === "openai") {
      const apiKey = env.OPENAI_API_KEY;
      if (!apiKey) {
        return Response.json(
          { error: "Missing OPENAI_API_KEY" },
          { status: 500 },
        );
      }
      const openai = createOpenAI({ apiKey });
      modelInstance = openai(modelConfig.ModelId);
    } else {
      return Response.json(
        { error: "Unsupported model provider" },
        { status: 400 },
      );
    }

    const { output } = await generateText({
      model: modelInstance,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
      system: system_prompt,
      output: Output.object({
        schema: refactoringOutputSchema,
      }),
      prompt: `Refactor this code and explain the changes:

${code}`,
    });

    return Response.json(output);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json(
        { error: "Invalid request", issues: error.issues },
        { status: 400 },
      );
    }

    console.error("Refactoring error:", error);

    if (APICallError.isInstance(error)) {
      const status =
        error.statusCode && error.statusCode >= 400 && error.statusCode < 600
          ? error.statusCode
          : 502;
      const message =
        status === 401 || status === 403
          ? "AI provider authentication failed"
          : "AI provider request failed";
      return Response.json({ error: message }, { status });
    }

    return Response.json(
      { error: "Failed to process refactoring request" },
      { status: 500 },
    );
  }
}
