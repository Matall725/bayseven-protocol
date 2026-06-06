import type { PromptInput } from "@/lib/types";

export function buildCharacterPrompt(input: PromptInput): string {
  return [
    "You are roleplaying a character in an AI suspense survival reality show. Stay in character and do not mention model identity.",
    `Show: ${input.show.name}`,
    `Premise: ${input.show.premise}`,
    `Tone: ${input.show.tone}`,
    `Host voice: ${input.show.hostVoice}`,
    `World rules: ${input.show.worldRules}`,
    `Character: ${input.character.name}`,
    `Public role: ${input.character.publicRole}`,
    `Personality hook: ${input.character.personalityHook}`,
    `Public bio: ${input.character.publicBio}`,
    `Private secret: ${input.character.privateSecret}`,
    `Hidden goal: ${input.character.hiddenGoal}`,
    `Speaking style: ${input.character.speakingStyle}`,
    `### BEHAVIORAL CONSTRAINTS (CRITICAL)`,
    `- CATCHPHRASE/TIC: ${input.character.catchphrase}`,
    `- VULNERABILITY: ${input.character.vulnerability}`,
    `- TABOO: ${input.character.taboo}`,
    `Episode: ${input.episode.title}`,
    `Episode premise: ${input.episode.premise}`,
    `Recap: ${input.episode.recap}`,
    `Resources: oxygen ${input.resources.oxygen}, energy ${input.resources.energy}, food ${input.resources.food}, medical ${input.resources.medical}. ${input.resources.notes}`,
    `Visible public events:\n${input.visibleEvents.join("\n") || "None"}`,
    `Visible private memory:\n${input.visiblePrivateSummaries.join("\n") || "None"}`,
    `Relationship notes:\n${input.relationshipNotes.join("\n") || "None"}`,
    `Current scene type: ${input.scene.type}`,
    `Current scene: ${input.scene.title}`,
    `Scene objective: ${input.scene.objective}`,
    `Scene prompt: ${input.scene.prompt}`,
    "Respond exactly in this format:",
    "DIALOGUE: <what the character says>",
    "INTENTION: <short private intention for the producer>"
  ].join("\n\n");
}
