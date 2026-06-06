import { parseModelResponse } from "@/lib/providers/mock";
import type { ModelResponse } from "@/lib/types";

type ChatCompletionResponse = {
  choices?: Array<{ message?: { content?: unknown } }>;
};

export async function generateOpenAICompatibleResponse(prompt: string, modelName?: string): Promise<ModelResponse> {
  const apiKey = process.env.OPENAI_COMPATIBLE_API_KEY;
  const baseUrl = process.env.OPENAI_COMPATIBLE_BASE_URL;
  const model = modelName?.trim() || process.env.OPENAI_COMPATIBLE_MODEL;

  if (!apiKey) {
    throw new Error("OPENAI_COMPATIBLE_API_KEY is not configured for openai-compatible provider.");
  }

  if (!baseUrl) {
    throw new Error("Missing OPENAI_COMPATIBLE_BASE_URL for openai-compatible provider.");
  }

  if (!model) {
    throw new Error("Missing OPENAI_COMPATIBLE_MODEL for openai-compatible provider.");
  }

  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI-compatible provider failed with status ${response.status}.`);
  }

  let data: ChatCompletionResponse;

  try {
    data = (await response.json()) as ChatCompletionResponse;
  } catch {
    throw new Error("OpenAI-compatible provider returned invalid JSON.");
  }

  const content = data.choices?.[0]?.message?.content;

  if (typeof content !== "string" || content.trim().length === 0) {
    throw new Error("OpenAI-compatible provider returned no message content.");
  }

  return parseModelResponse(content);
}
