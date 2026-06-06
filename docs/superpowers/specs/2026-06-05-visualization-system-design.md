# Visualization System Design: Ship Map and Pixel Avatars

## Overview
This specification outlines the addition of visual elements to the AI Reality Show Platform's producer console. It introduces a structural map system for the fictional spacecraft and procedurally generated classic pixel-art avatars for the characters. These features serve to increase immersion and provide the producer with an immediate visual health check of the story world on the Dashboard.

## Architecture

The system extends the existing database schema to support spatial awareness and visual identity, while keeping rendering strictly inside the local Next.js React frontend.

### 1. Database Schema Additions

Adds two new models to `prisma/schema.prisma` to support the heavy-weight, automatically tracked map system:

```prisma
model MapArea {
  id               String          @id @default(cuid())
  showId           String
  show             Show            @relation(fields: [showId], references: [id], onDelete: Cascade)
  name             String
  icon             String          @default("?") // Emoji icon for UI
  gridX            Int             @default(0)
  gridY            Int             @default(0)
  connectedAreaIds String          @default("[]") // JSON string array of connected MapArea IDs
  states           MapAreaState[]
  createdAt        DateTime        @default(now())
  updatedAt        DateTime        @updatedAt
}

model MapAreaState {
  id           String   @id @default(cuid())
  episodeId    String
  episode      Episode  @relation(fields: [episodeId], references: [id], onDelete: Cascade)
  mapAreaId    String
  mapArea      MapArea  @relation(fields: [mapAreaId], references: [id], onDelete: Cascade)
  isUnlocked   Boolean  @default(false)
  status       String   @default("normal") // normal, warning, danger, offline
  currentEvent String   @default("")       // Short description of what's happening here
  updatedAt    DateTime @updatedAt

  @@unique([episodeId, mapAreaId])
}
```

Updates the existing `Character` model to support avatars:

```prisma
model Character {
  // ... existing fields ...
  avatarSvg String @default("") // SVG string for pixel avatar
}
```

### 2. Procedural Pixel Avatar Generation

To keep the system self-contained without needing external image hosting:
- Create `lib/avatars.ts` with a function `generatePixelAvatar(seedString, colorTheme)`.
- It generates a valid SVG string representing a 16x16 grid scaled up visually using `shape-rendering="crispEdges"`.
- It uses the character's `id` or `name` as a deterministic seed so regeneration is consistent.
- `lib/seed.ts` is updated to generate an SVG for each of the 6 starting characters during initialization.

### 3. Map Progression Mechanism

- `seedShow` creates the static `MapArea` nodes for the spaceship layout (e.g., Bridge, Engine, Medbay, Ecology, Living, Engineering, Bay 7).
- When a new episode is seeded or created, it generates `MapAreaState` for that episode. By default, core areas are unlocked, but "第七舱室" (Bay 7) is locked and marked "offline".
- Create `app/map/page.tsx` (Map Editor page) allowing the producer to toggle `isUnlocked` and update `currentEvent` for the current episode's map areas. We will add navigation links to `AppShell`.

### 4. UI Integrations

#### Dashboard (`app/page.tsx`)
Replaces the bottom "Recent Scenes" half with two new visual panels:
- **Ship Topology Map**: A CSS Grid layout mapping `MapArea` regions via `gridX` and `gridY`.
  - Unlocked regions show bright borders and blue backgrounds.
  - Locked regions render as dark grey blocks with dotted borders.
  - "danger" status triggers a CSS pulse/breathing animation in red.
  - Lines or logical proximity represent connectivity based on `connectedAreaIds`.
- **Crew Roster**: A list view rendering the 6 crew members.
  - Renders the stored `avatarSvg`.
  - Shows `<progress>`-style bars for `mentalStability` and `suspicionScore` pulled from the active episode's `CharacterState`.

#### Other Pages
- **Characters (`app/characters/page.tsx`)**: Display the SVG avatar next to the character edit form.
- **Scene Runner (`app/scenes/page.tsx`)**: In the message history log, display the speaker's miniature pixel avatar.

## Spec Self-Review
1. **Placeholder scan:** No TBDs. Schema updates, UI placement, and generation strategy are fully defined.
2. **Internal consistency:** Map schema matches the heavy-weight design approved. The distinction between immutable `MapArea` (per show) and mutable `MapAreaState` (per episode) ensures historical state tracking.
3. **Scope check:** Fits perfectly into a single implementation plan. No sub-projects needed.
4. **Ambiguity check:** "Procedural SVG" is explicit; it avoids image upload uploads or external service dependencies. Grid coordination allows robust layout without a canvas engine.

## Implementation Boundaries
This requires updating the database schema and running a migration. Existing seed data in development environments may be wiped or augmented via `prisma migrate reset` if schema changes conflict, which is acceptable at this stage.