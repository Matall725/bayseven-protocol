import type { VisibilityType } from "@/lib/types";

type VisibleMessage = {
  visibility: VisibilityType;
  characterId: string | null;
  scene?: { participants?: readonly { characterId: string }[] } | null;
};

export function canCharacterSeeMessage(message: VisibleMessage, characterId: string): boolean {
  switch (message.visibility) {
    case "PUBLIC":
      return true;
    case "PRODUCER_ONLY":
      return false;
    case "PRIVATE_TO_CHARACTER":
      return message.characterId === characterId;
    case "PRIVATE_TO_SCENE_PARTICIPANTS":
      return message.scene?.participants?.some((participant) => participant.characterId === characterId) ?? false;
  }
}

export function filterVisibleMessages<T extends VisibleMessage>(messages: readonly T[], characterId: string): T[] {
  return messages.filter((message) => canCharacterSeeMessage(message, characterId));
}
