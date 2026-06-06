# AI Reality Show Production Platform Design

## Overview

This project is a local production platform for creating an AI-driven suspense survival reality show. The first show concept is a dark-comedy sci-fi ensemble: six AI-played survivors wake up on a damaged spacecraft, while a hidden seventh chamber becomes the central mystery.

The platform is not an audience-facing app in the first version. It is a director and producer console used to define characters, run scenes, preserve information boundaries, call multiple model APIs, track world state, and export material for video editing.

## Goals

- Let the producer create and manage one show world, one season, episodes, characters, scenes, and state.
- Support multiple model providers so different characters can be played by GPT, Gemini, Claude, DeepSeek, Qwen, Grok, or other models.
- Preserve information asymmetry across public meetings, private chats, personal interviews, system broadcasts, and secret memories.
- Generate usable scene transcripts through model API calls.
- Track resources, relationships, suspicion, mental stability, and timeline events.
- Export episode material as Markdown and structured JSON for editing, narration, and visualization.

## Non-Goals For Version 1

- No public audience frontend.
- No live streaming workflow.
- No user accounts or multi-user collaboration.
- No automated video generation or video editing.
- No fully autonomous long-running simulation loop without producer review.
- No payment, deployment, or cloud hosting requirement.

## Product Shape

The platform is a local web app. The producer uses it as a control room:

1. Configure the show bible and host voice.
2. Create six character cards and assign model providers.
3. Start an episode.
4. Create scenes such as public meeting, private chat, personal interview, or ship broadcast.
5. Select participating characters and scene objective.
6. Run model calls to generate character responses.
7. Review, accept, regenerate, or annotate outputs.
8. Update resources, relationships, suspicion, and mental stability.
9. Export episode script and visualization data.

## Recommended Tech Stack

- Framework: Next.js with React and TypeScript.
- Styling: Tailwind CSS.
- Database: SQLite for local persistence.
- ORM: Prisma.
- Runtime: Node.js.
- Model APIs: server-side provider adapters.
- Configuration: `.env` for API keys and default model settings.

This stack keeps the first version local, inspectable, and easy to extend into a deployed app later.

## Core Data Model

### Show

Represents the overall production.

Fields:
- `id`
- `name`
- `premise`
- `tone`
- `hostVoice`
- `worldRules`
- `createdAt`
- `updatedAt`

### Season

Fields:
- `id`
- `showId`
- `title`
- `summary`
- `status`
- `createdAt`
- `updatedAt`

### Episode

Fields:
- `id`
- `seasonId`
- `number`
- `title`
- `premise`
- `recap`
- `status`
- `createdAt`
- `updatedAt`

### Character

Fields:
- `id`
- `showId`
- `name`
- `publicRole`
- `personalityHook`
- `publicBio`
- `privateSecret`
- `hiddenGoal`
- `speakingStyle`
- `modelProvider`
- `modelName`
- `temperature`
- `status`
- `createdAt`
- `updatedAt`

### CharacterState

Stores changing character state.

Fields:
- `id`
- `characterId`
- `episodeId`
- `mentalStability`
- `suspicionScore`
- `currentMood`
- `publicMemorySummary`
- `privateMemorySummary`
- `producerNotes`
- `updatedAt`

### Scene

Fields:
- `id`
- `episodeId`
- `type`
- `title`
- `objective`
- `visibleTo`
- `prompt`
- `summary`
- `status`
- `createdAt`
- `updatedAt`

Scene types:
- `PUBLIC_MEETING`
- `PRIVATE_CHAT`
- `PERSONAL_INTERVIEW`
- `SYSTEM_BROADCAST`

### SceneParticipant

Fields:
- `id`
- `sceneId`
- `characterId`
- `roleInScene`

### Message

Fields:
- `id`
- `sceneId`
- `characterId`
- `speakerType`
- `content`
- `visibility`
- `createdAt`

Speaker types:
- `CHARACTER`
- `HOST`
- `SYSTEM`
- `PRODUCER_NOTE`

Visibility types:
- `PUBLIC`
- `PRIVATE_TO_SCENE_PARTICIPANTS`
- `PRIVATE_TO_CHARACTER`
- `PRODUCER_ONLY`

### Relationship

Fields:
- `id`
- `episodeId`
- `fromCharacterId`
- `toCharacterId`
- `trust`
- `suspicion`
- `affinity`
- `notes`
- `updatedAt`

### ResourceState

Fields:
- `id`
- `episodeId`
- `oxygen`
- `energy`
- `food`
- `medical`
- `notes`
- `updatedAt`

### TimelineEvent

Fields:
- `id`
- `episodeId`
- `sceneId`
- `title`
- `description`
- `visibility`
- `createdAt`

## Information Visibility Rules

The platform must enforce character knowledge boundaries when building prompts.

For each character response, the prompt may include:
- Show premise and world rules.
- Character public card.
- Character private secret and hidden goal for that character only.
- Current episode premise.
- Public timeline summary.
- Public scene transcript visible to all.
- Private scene summaries only for scenes the character participated in.
- Character-specific memory summaries.
- Relationship state from that character's point of view.
- Current scene objective and constraints.

The prompt must not include:
- Other characters' private secrets.
- Private chats the character did not participate in.
- Producer-only notes.
- Hidden model identity if the producer wants model identities concealed in exported material.

## Prompt Composition

Prompt generation should be deterministic and inspectable. A character prompt is assembled from clear sections:

1. System instruction for staying in character.
2. Show premise and tone.
3. Character card.
4. Character-only secrets and goals.
5. Relevant memory.
6. Current world and resource state.
7. Visible recent events.
8. Current scene setup.
9. Output format instruction.

The output format for version 1 should be plain dialogue plus optional short inner intention. Example:

```text
DIALOGUE: ...
INTENTION: ...
```

The producer can choose whether the intention is saved as producer-only metadata or used in exports.

## Model Provider Layer

The provider layer exposes one internal interface:

```ts
generateCharacterResponse(input): Promise<ModelResponse>
```

Provider adapters handle API differences for OpenAI, Gemini, Anthropic, and future providers.

Version 1 should include a `mock` provider that produces deterministic local responses without external API keys. This lets the producer test scenes, private chat visibility, state updates, and exports before API channels are ready.

Version 1 should also include at least one real provider adapter if an API key is available. The provider boundary must make it straightforward to add OpenAI, Gemini, Anthropic, DeepSeek, Qwen, Grok, or OpenAI-compatible endpoints later. Missing provider keys should produce clear UI errors and should not crash scene creation.

## Main Screens

### Dashboard

Shows the active show, current episode, resource state, recent timeline events, and quick actions.

### Characters

Lets the producer create and edit character cards, private secrets, hidden goals, speaking style, model provider, model name, and current state.

### Episodes

Lets the producer create episodes, set an episode premise, review scenes, and move episodes through draft, active, and complete states.

### Scene Runner

The core production screen. It lets the producer:
- Choose scene type.
- Select participants.
- Define objective and constraints.
- Preview the prompt context for each character.
- Run model calls.
- Review generated messages.
- Accept, regenerate, or discard outputs.
- Save scene summary.

### Timeline

Shows public and private event history with visibility labels.

### State Board

Shows and edits oxygen, energy, food, medical supplies, suspicion, mental stability, and relationships.

### Exports

Exports Markdown and JSON for episode scripts, host narration drafts, scene transcripts, relationship data, resource data, and timeline data.

### Settings

Shows configured providers and model defaults. API keys are read from environment variables and are not displayed in full.

## Error Handling

- Missing API key: show a clear provider setup error and allow saving the scene as draft.
- Missing real provider during development: allow switching the character to the `mock` provider.
- Model call failure: save the failure status, error summary, and allow retry.
- Partial scene generation failure: keep successful outputs and mark failed participants for retry.
- Invalid visibility state: block scene run and show which participant or visibility rule is invalid.
- Database write failure: keep generated output in the UI until the producer can retry saving.

## Testing Strategy

- Unit tests for prompt visibility rules.
- Unit tests for provider adapter normalization.
- Unit tests for export generation.
- Integration tests for creating a show, character, episode, scene, and message.
- Manual smoke test for running the local app, creating sample characters, and saving a scene.

The highest-risk tests are prompt visibility rules because private chat leakage would break the core premise.

## First-Version Seed Content

The app should include optional seed data for the show concept:

Show title: `第七舱室`

Tone: dark-comedy suspense survival reality show.

Premise: Six survivors wake on a damaged spacecraft. The ship records say all six crew members are accounted for, but a sealed seventh chamber intermittently reports life signs.

Characters:
- Engineer: over-practical repair obsessive.
- Doctor: gentle but frightening risk manager.
- Security officer: order-addicted enforcer.
- Psychological evaluator: treats everyone as a sample.
- Ecology specialist: soft-spoken doomsday gardener.
- Archivist: truth-seeker with unreliable memory.

Initial resources:
- Oxygen: 100
- Energy: 100
- Food: 100
- Medical: 100

## Implementation Boundaries

Version 1 should build a complete local production workflow, not a polished public entertainment product. The minimum successful outcome is:

1. The producer can create or load the seeded show.
2. The producer can edit six characters.
3. The producer can create an episode.
4. The producer can run at least one scene through a configured model provider.
5. The system preserves private chat visibility.
6. The producer can export the episode material.

## Open Decisions Resolved For Version 1

- The first version is local-only.
- The first version is producer-facing only.
- The first version uses a web console, not a chat-room clone.
- Scenes are producer-triggered and reviewable, not fully autonomous.
- Private chats are modeled as visibility-scoped scenes.
- Model identity can be stored internally while remaining hidden from audience-facing exports.
