# Specification: Character Depth & Personality Constraints

## Overview
This specification details the addition of new personality and behavioral constraint fields to the `Character` system. The goal is to elevate the AI models from generating standard, overly-rational responses to producing highly recognizable, flawed, and emotionally engaging "Reality Show" interactions.

## Architecture

This feature extends the underlying `Character` database model and updates both the UI mapping (for the Producer) and the Prompt Construction logic (for the LLM).

### 1. Database Schema Additions
In `prisma/schema.prisma`:
```prisma
model Character {
  // ... existing fields
  catchphrase      String @default("") // Signature verbal tic, intro phrase, or action (e.g. "*taps console*")
  vulnerability    String @default("") // Fatal flaw causing irrational behavior when triggered
  taboo            String @default("") // A topic or approach that instantly causes emotional spikes (anger/withdrawal)
}
```

### 2. Prompt Composition Update
In `lib/types.ts` and `lib/prompt.ts`, these string fields will be piped into the assembly engine.
To ensure the LLM strictly adheres to these human-like constraints, they will be formatted under a specialized high-priority block in the final prompt.

```text
[Prior context sections...]

### BEHAVIORAL CONSTRAINTS (CRITICAL)
- Catchphrase / Tic: ${input.character.catchphrase} 
  (You must occasionally use this organically).
- Fatal Flaw / Vulnerability: ${input.character.vulnerability}
  (If the situation triggers this, your logic must falter or show weakness).
- Taboo / Trigger: ${input.character.taboo}
  (If another character brings this up, you must react with an intense emotional shift).
```

### 3. Settings UI Expansion
In `app/characters/page.tsx`:
Three new `TextArea` input components will be appended clearly to each character's editing form:
- "口头禅与小动作 (Catchphrase/Tic)"
- "软肋与弱点 (Breakdown Vulnerability)"
- "雷区与禁忌 (Taboo / Warning Triggers)"

The `app/actions.ts` logic will be updated to extract, validate, and write these new values safely through Prisma.

### 4. Seed Data Tuning
In `lib/seed.ts`, the default initialized database will introduce initial examples for the original 6 cast members so that their individual flair is visible immediately upon database reset.
For example, the doctor (沈珂) will have a taboo against "被指责谋杀 (Being accused of murder)".

## Spec Self-Review
1. **Placeholder scan:** No TBDs. Schema changes and prompt integration guidelines are exact.
2. **Internal consistency:** Fully consistent with the existing `Prisma` constraints. String handling matches previous `publicBio` / `privateSecret` layouts.
3. **Scope check:** Very clean and perfectly scoped to one plan.
4. **Ambiguity check:** The prompt insertion strategy clearly partitions the behavioral rules visually from standard world-state narrative instructions, which has proven effective in mitigating LLM safety-override traits.