import { describe, expect, it } from "vitest";
import { canCharacterSeeMessage, filterVisibleMessages } from "@/lib/visibility";

const alice = "alice";
const bob = "bob";
const cara = "cara";

const messages = [
  { id: "m1", visibility: "PUBLIC", characterId: alice, content: "Public alarm", scene: { participants: [{ characterId: alice }, { characterId: bob }] } },
  { id: "m2", visibility: "PRIVATE_TO_SCENE_PARTICIPANTS", characterId: bob, content: "Private bargain", scene: { participants: [{ characterId: alice }, { characterId: bob }] } },
  { id: "m3", visibility: "PRIVATE_TO_CHARACTER", characterId: cara, content: "Cara secret", scene: { participants: [{ characterId: cara }] } },
  { id: "m4", visibility: "PRODUCER_ONLY", characterId: null, content: "Producer note", scene: { participants: [] } }
] as const;

describe("visibility", () => {
  it("allows public messages for every character", () => {
    expect(canCharacterSeeMessage(messages[0], cara)).toBe(true);
  });

  it("allows private scene messages only for scene participants", () => {
    expect(canCharacterSeeMessage(messages[1], alice)).toBe(true);
    expect(canCharacterSeeMessage(messages[1], cara)).toBe(false);
  });

  it("allows character-private messages only for that character", () => {
    expect(canCharacterSeeMessage(messages[2], cara)).toBe(true);
    expect(canCharacterSeeMessage(messages[2], alice)).toBe(false);
  });

  it("never exposes producer-only messages", () => {
    expect(canCharacterSeeMessage(messages[3], alice)).toBe(false);
  });

  it("filters visible messages", () => {
    expect(filterVisibleMessages(messages, alice).map((message) => message.id)).toEqual(["m1", "m2"]);
  });
});
