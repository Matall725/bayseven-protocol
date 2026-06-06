import { generateMockResponse } from "@/lib/providers/mock";
import { generateOpenAICompatibleResponse } from "@/lib/providers/openai-compatible";
import type { ModelResponse, PromptInput } from "@/lib/types";

export type CharacterResponseProvider = "mock" | "openai-compatible";

export type GenerateCharacterResponseInput = PromptInput & {
  prompt: string;
  provider?: CharacterResponseProvider;
  modelName?: string;
};

export async function generateCharacterResponse(input: GenerateCharacterResponseInput): Promise<ModelResponse> {
  const provider = input.provider ?? "mock";

  switch (provider) {
    case "mock":
      return generateMockResponse(input);
    case "openai-compatible":
      return generateOpenAICompatibleResponse(input.prompt, input.modelName);
    default:
      throw new Error(`Unsupported character response provider: ${provider satisfies never}`);
  }
}
