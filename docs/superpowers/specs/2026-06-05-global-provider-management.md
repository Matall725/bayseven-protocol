# Specification: Global Dynamic Provider Management

## Overview
This specification expands the AI Reality Show Platform to support generic, dynamic external API providers without relying strictly on `.env` fallback. It enables the producer to configure any OpenAI-compatible endpoints (e.g., DeepSeek, Claude via translation proxies, Ollama, Vllm, or OpenAI directly) globally via the UI. Characters connect to these global providers and override specific model names independently.

## Architecture & Data Flow

Removes the hardcoded `OPENAI_COMPATIBLE_API_KEY` expectation within the core business logic layer. The generic `generateCharacterResponse` handles dispatching the payload to whatever network location is stored in the database.

### 1. Database Schema Additions
In `prisma/schema.prisma`:
```prisma
model Provider {
  id        String   @id @default(cuid())
  showId    String
  show      Show     @relation(fields: [showId], references: [id], onDelete: Cascade)
  name      String   @unique  // e.g. "DeepSeek", "Local-Ollama"
  baseUrl   String   // The URL prefix, e.g. "https://api.deepseek.com/v1"
  apiKey    String   // The token, potentially masked in UI
  characters Character[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

Update `Character` model to reference `Provider`:
```prisma
model Character {
  // ... existing
  // Replace the old string default `modelProvider` with a relational link
  providerId      String?
  provider        Provider?  @relation(fields: [providerId], references: [id], onDelete: SetNull)
  // `modelName` stays on Character (e.g., "deepseek-chat")
}
```
*Backward-Compatibility/Fallback strategy*: If a character’s `providerId` is NULL, it falls back unconditionally to the deterministic `mock` provider.

### 2. UI Updates
#### Settings Page (`app/settings/page.tsx`)
Replaces read-only static text with a fully fleshed-out Provider Management interface.
- Renders an array of existing `Provider` forms containing text inputs for `baseUrl`, `apiKey`, and `name`. 
- Includes a primary “Create Provider” form.
- Values for `apiKey` can be masked or unmasked visually.

#### Characters Page (`app/characters/page.tsx`)
Changes the `<SelectInput name="modelProvider">` field.
Instead of:
```html
<option value="mock">mock</option>
<option value="openai-compatible">openai-compatible</option>
```
It builds dynamic `<option>` lists containing:
1. `mock` (Value `null` or `blank`)
2. `[Provider.id]` - `[Provider.name]` dynamically extracted from the `Provider` table.

### 3. Execution Pipeline Updates
Modify `lib/providers/index.ts` to accept the robust data directly rather than string keys referencing envs.
The unified `GenerateCharacterResponseInput` includes `{ providerDetails: { baseUrl, apiKey } | null }`. 
The `openai-compatible.ts` engine reads the dynamically provided `baseUrl` and `apiKey` directly when assembling its `fetch()` POST.

### 4. Spec Review Verification 
- The `Provider` entity ensures clean cascading drops.
- Because `Character.providerId` is nullable (with `SetNull` cascades), deleting a `Provider` safely degrades dependent characters to the `mock` response generator rather than dropping the characters or crashing the Scene Runner.

## Open Constraints
As a localized, secure server framework without robust front-end encryption layers for keys, adding custom providers is acceptable security-wise because the console is producer-only. The API keys are stored in plainly readable format in the local SQLite db allowing full flexibility and ease of porting configurations.