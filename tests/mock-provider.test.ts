import { afterEach, describe, expect, it, vi } from "vitest";
import { generateCharacterResponse } from "@/lib/providers";
import { generateOpenAICompatibleResponse } from "@/lib/providers/openai-compatible";
import { generateMockResponse, parseModelResponse } from "@/lib/providers/mock";
import { buildCharacterPrompt } from "@/lib/prompt";
import type { PromptInput } from "@/lib/types";

const baseInput: PromptInput = {
  show: { name: "Seventh Cabin", premise: "Ship damaged", tone: "dark comedy", hostVoice: "dry", worldRules: "No model identity leaks" },
  character: {
    id: "alice",
    name: "Alice",
    publicRole: "Engineer",
    personalityHook: "repairs first",
    publicBio: "Fixes the ship",
    privateSecret: "Alice caused the coolant incident",
    hiddenGoal: "restore control",
    speakingStyle: "short and direct",
    catchphrase: "Test tic",
    vulnerability: "Test vulnerability",
    taboo: "Test taboo"
  },
  episode: { title: "Wake", premise: "Crew wakes", recap: "No recap" },
  resources: { oxygen: 90, energy: 80, food: 70, medical: 60, notes: "stable" },
  visibleEvents: ["Public alarm"],
  visiblePrivateSummaries: ["Bob privately asked Alice for help"],
  relationshipNotes: ["Alice distrusts Bob"],
  scene: { type: "PUBLIC_MEETING", title: "First meeting", objective: "Decide next action", prompt: "The oxygen alarm sounds." }
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("generateMockResponse", () => {
  it("returns a deterministic character response for the same input", async () => {
    const first = await generateMockResponse(baseInput);
    const second = await generateMockResponse(baseInput);

    expect(second).toEqual(first);
    expect(first.dialogue).toContain("Alice");
    expect(first.dialogue).toContain("The oxygen alarm sounds.");
    expect(first.intention).toContain("restore control");
    expect(first.raw).toContain("DIALOGUE:");
    expect(first.raw).toContain("INTENTION:");
  });

  it("changes the deterministic response when scene context changes", async () => {
    const first = await generateMockResponse(baseInput);
    const second = await generateMockResponse({
      ...baseInput,
      scene: { ...baseInput.scene, prompt: "A sealed hatch starts tapping back." }
    });

    expect(second).not.toEqual(first);
    expect(second.dialogue).toContain("A sealed hatch starts tapping back.");
  });
});

describe("generateCharacterResponse", () => {
  it("dispatches to the mock provider", async () => {
    const response = await generateCharacterResponse({ ...baseInput, prompt: buildCharacterPrompt(baseInput), provider: "mock" });

    expect(response.dialogue).toContain("Alice");
    expect(response.dialogue).toContain("The oxygen alarm sounds.");
    expect(response.intention).toContain("restore control");
  });

  it("rejects unsupported providers", async () => {
    await expect(generateCharacterResponse({ ...baseInput, prompt: buildCharacterPrompt(baseInput), provider: "missing" as never })).rejects.toThrow(
      "Unsupported character response provider: missing"
    );
  });

  it("passes character modelName to the OpenAI-compatible provider", async () => {
    vi.stubEnv("OPENAI_COMPATIBLE_API_KEY", "test-key");
    vi.stubEnv("OPENAI_COMPATIBLE_BASE_URL", "https://example.test/v1");
    vi.stubEnv("OPENAI_COMPATIBLE_MODEL", "env-model");
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({ choices: [{ message: { content: "DIALOGUE: Hello.\nINTENTION: Test model routing." } }] })
    });
    vi.stubGlobal("fetch", fetchMock);

    await generateCharacterResponse({
      ...baseInput,
      prompt: buildCharacterPrompt(baseInput),
      provider: "openai-compatible",
      modelName: "character-model"
    });

    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual(
      expect.objectContaining({ model: "character-model" })
    );
  });
});

describe("generateOpenAICompatibleResponse", () => {
  it("rejects missing API key configuration", async () => {
    vi.stubEnv("OPENAI_COMPATIBLE_BASE_URL", "https://example.test/v1");
    vi.stubEnv("OPENAI_COMPATIBLE_MODEL", "test-model");

    await expect(generateOpenAICompatibleResponse("prompt")).rejects.toThrow(
      "OPENAI_COMPATIBLE_API_KEY is not configured"
    );
  });

  it("throws sanitized non-OK response errors", async () => {
    vi.stubEnv("OPENAI_COMPATIBLE_API_KEY", "test-key");
    vi.stubEnv("OPENAI_COMPATIBLE_BASE_URL", "https://example.test/v1");
    vi.stubEnv("OPENAI_COMPATIBLE_MODEL", "test-model");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        text: vi.fn().mockResolvedValue("sensitive upstream body")
      })
    );

    await expect(generateOpenAICompatibleResponse("prompt")).rejects.toThrow(/OpenAI-compatible provider failed with status 500/);
    await expect(generateOpenAICompatibleResponse("prompt")).rejects.not.toThrow(/sensitive upstream body/);
  });

  it("uses the env default model when the character model is blank", async () => {
    vi.stubEnv("OPENAI_COMPATIBLE_API_KEY", "test-key");
    vi.stubEnv("OPENAI_COMPATIBLE_BASE_URL", "https://example.test/v1");
    vi.stubEnv("OPENAI_COMPATIBLE_MODEL", "env-model");
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({ choices: [{ message: { content: "DIALOGUE: Hello.\nINTENTION: Test fallback." } }] })
    });
    vi.stubGlobal("fetch", fetchMock);

    await generateOpenAICompatibleResponse("prompt", "   ");

    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual(expect.objectContaining({ model: "env-model" }));
  });

  it("throws a clear error for invalid JSON", async () => {
    vi.stubEnv("OPENAI_COMPATIBLE_API_KEY", "test-key");
    vi.stubEnv("OPENAI_COMPATIBLE_BASE_URL", "https://example.test/v1");
    vi.stubEnv("OPENAI_COMPATIBLE_MODEL", "test-model");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: vi.fn().mockRejectedValue(new SyntaxError("Unexpected token"))
      })
    );

    await expect(generateOpenAICompatibleResponse("prompt")).rejects.toThrow(
      "OpenAI-compatible provider returned invalid JSON."
    );
  });

  it("throws a clear error for missing message content", async () => {
    vi.stubEnv("OPENAI_COMPATIBLE_API_KEY", "test-key");
    vi.stubEnv("OPENAI_COMPATIBLE_BASE_URL", "https://example.test/v1");
    vi.stubEnv("OPENAI_COMPATIBLE_MODEL", "test-model");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue({ choices: [{ message: {} }] })
      })
    );

    await expect(generateOpenAICompatibleResponse("prompt")).rejects.toThrow(
      "OpenAI-compatible provider returned no message content."
    );
  });

  it("throws a clear error for non-string message content", async () => {
    vi.stubEnv("OPENAI_COMPATIBLE_API_KEY", "test-key");
    vi.stubEnv("OPENAI_COMPATIBLE_BASE_URL", "https://example.test/v1");
    vi.stubEnv("OPENAI_COMPATIBLE_MODEL", "test-model");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue({ choices: [{ message: { content: 42 } }] })
      })
    );

    await expect(generateOpenAICompatibleResponse("prompt")).rejects.toThrow(
      "OpenAI-compatible provider returned no message content."
    );
  });

  it("throws a clear error for blank message content", async () => {
    vi.stubEnv("OPENAI_COMPATIBLE_API_KEY", "test-key");
    vi.stubEnv("OPENAI_COMPATIBLE_BASE_URL", "https://example.test/v1");
    vi.stubEnv("OPENAI_COMPATIBLE_MODEL", "test-model");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue({ choices: [{ message: { content: "   " } }] })
      })
    );

    await expect(generateOpenAICompatibleResponse("prompt")).rejects.toThrow(
      "OpenAI-compatible provider returned no message content."
    );
  });
});

describe("parseModelResponse", () => {
  it("extracts dialogue and intention from labeled text", () => {
    expect(parseModelResponse("DIALOGUE: We move now.\nINTENTION: Keep suspicion away from me.")).toEqual({
      dialogue: "We move now.",
      intention: "Keep suspicion away from me.",
      raw: "DIALOGUE: We move now.\nINTENTION: Keep suspicion away from me."
    });
  });

  it("falls back to raw text as dialogue when labels are missing", () => {
    expect(parseModelResponse("We move now.")).toEqual({
      dialogue: "We move now.",
      intention: "No explicit intention provided.",
      raw: "We move now."
    });
  });
});
