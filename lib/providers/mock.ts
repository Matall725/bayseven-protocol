import type { ModelResponse, PromptInput } from "@/lib/types";

export function parseModelResponse(raw: string): ModelResponse {
  const trimmedRaw = raw.trim();
  const dialogueMatch = trimmedRaw.match(/DIALOGUE:\s*([\s\S]*?)(?:\n\s*INTENTION:|$)/i);
  const intentionMatch = trimmedRaw.match(/INTENTION:\s*([\s\S]*)$/i);

  return {
    dialogue: dialogueMatch?.[1]?.trim() || trimmedRaw,
    intention: intentionMatch?.[1]?.trim() || "No explicit intention provided.",
    raw: trimmedRaw
  };
}

export async function generateMockResponse(input: PromptInput): Promise<ModelResponse> {
  const fingerprint = hashInput(input);
  const raw = [
    `DIALOGUE: ${input.character.name}: ${input.scene.prompt} I will handle this like ${input.character.publicRole.toLowerCase()}, and I am watching the room. [mock-${fingerprint}]`,
    `INTENTION: ${input.character.hiddenGoal} while advancing the scene objective: ${input.scene.objective}.`
  ].join("\n");

  return parseModelResponse(raw);
}

function hashInput(input: PromptInput): string {
  const value = JSON.stringify(input);
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }

  return hash.toString(36).padStart(6, "0").slice(0, 6);
}
