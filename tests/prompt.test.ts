import { describe, expect, it } from "vitest";
import { buildCharacterPrompt } from "@/lib/prompt";

describe("buildCharacterPrompt", () => {
  it("includes the active character's private secret and visible private summaries", () => {
    const prompt = buildCharacterPrompt({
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
    });

    expect(prompt).toContain("Alice caused the coolant incident");
    expect(prompt).toContain("Bob privately asked Alice for help");
    expect(prompt).toContain("BEHAVIORAL CONSTRAINTS (CRITICAL)");
    expect(prompt).toContain("Test vulnerability");
    expect(prompt).not.toContain("Cara secret");
  });
});
