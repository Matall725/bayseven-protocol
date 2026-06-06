# AI Reality Show Platform Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local web production console for running an AI suspense survival reality show with characters, scoped scene visibility, mock model generation, state tracking, and exports.

**Architecture:** Use a Next.js app with server actions and Prisma-backed SQLite persistence. Keep the domain logic in focused library modules so prompt visibility, model providers, exports, and seed content can be tested independently from the UI.

**Tech Stack:** Next.js, React, TypeScript, Tailwind CSS, Prisma, SQLite, Vitest, React Testing Library.

---

## Scope Notes

The current workspace is empty and is not a git repository. This plan does not include commit steps because commits require explicit user approval in this environment.

Version 1 implements a local producer console. It does not implement audience pages, live streaming, authentication, or automated video generation.

## File Structure

- Create: `package.json` - scripts and dependencies.
- Create: `tsconfig.json` - TypeScript configuration.
- Create: `next.config.mjs` - Next.js configuration.
- Create: `postcss.config.mjs` - Tailwind PostCSS configuration.
- Create: `tailwind.config.ts` - Tailwind content and theme configuration.
- Create: `vitest.config.ts` - unit test configuration.
- Create: `.env.example` - documented environment variables.
- Create: `.gitignore` - local generated files and secrets.
- Create: `app/globals.css` - global styles.
- Create: `app/layout.tsx` - root app shell.
- Create: `app/page.tsx` - dashboard route.
- Create: `app/characters/page.tsx` - character management route.
- Create: `app/episodes/page.tsx` - episode management route.
- Create: `app/scenes/page.tsx` - scene runner route.
- Create: `app/timeline/page.tsx` - timeline route.
- Create: `app/state/page.tsx` - state board route.
- Create: `app/exports/page.tsx` - export route.
- Create: `app/settings/page.tsx` - settings route.
- Create: `app/actions.ts` - server actions used by pages.
- Create: `components/AppShell.tsx` - navigation and page layout.
- Create: `components/StatCard.tsx` - small metric display.
- Create: `components/forms.tsx` - minimal shared form controls.
- Create: `lib/db.ts` - Prisma client singleton.
- Create: `lib/types.ts` - shared TypeScript types.
- Create: `lib/seed.ts` - seeded show, season, episode, characters, and resources.
- Create: `lib/visibility.ts` - prompt context filtering and visibility rules.
- Create: `lib/prompt.ts` - prompt assembly.
- Create: `lib/providers/index.ts` - provider registry.
- Create: `lib/providers/mock.ts` - deterministic mock provider.
- Create: `lib/providers/openai-compatible.ts` - real provider adapter for OpenAI-compatible APIs.
- Create: `lib/exports.ts` - Markdown and JSON export builders.
- Create: `prisma/schema.prisma` - database schema.
- Create: `tests/visibility.test.ts` - visibility unit tests.
- Create: `tests/prompt.test.ts` - prompt composition tests.
- Create: `tests/mock-provider.test.ts` - mock provider tests.
- Create: `tests/exports.test.ts` - export tests.

## Tasks

### Task 1: Project Scaffold

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.mjs`
- Create: `postcss.config.mjs`
- Create: `tailwind.config.ts`
- Create: `vitest.config.ts`
- Create: `.env.example`
- Create: `.gitignore`
- Create: `app/globals.css`
- Create: `app/layout.tsx`
- Create: `components/AppShell.tsx`

- [ ] **Step 1: Create package scripts and dependencies**

Create `package.json`:

```json
{
  "name": "ai-reality-show-platform",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "test": "vitest run",
    "test:watch": "vitest",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev",
    "prisma:studio": "prisma studio"
  },
  "dependencies": {
    "@prisma/client": "^5.22.0",
    "next": "^14.2.18",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "zod": "^3.24.1"
  },
  "devDependencies": {
    "@testing-library/react": "^16.1.0",
    "@types/node": "^22.10.2",
    "@types/react": "^18.3.18",
    "@types/react-dom": "^18.3.5",
    "autoprefixer": "^10.4.20",
    "eslint": "^8.57.1",
    "eslint-config-next": "^14.2.18",
    "jsdom": "^25.0.1",
    "postcss": "^8.4.49",
    "prisma": "^5.22.0",
    "tailwindcss": "^3.4.17",
    "typescript": "^5.7.2",
    "vitest": "^2.1.8"
  }
}
```

- [ ] **Step 2: Create TypeScript and framework config**

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "es2022"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"]
    },
    "plugins": [{ "name": "next" }]
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

Create `next.config.mjs`:

```js
/** @type {import('next').NextConfig} */
const nextConfig = {};

export default nextConfig;
```

Create `postcss.config.mjs`:

```js
const config = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {}
  }
};

export default config;
```

Create `tailwind.config.ts`:

```ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        hull: "#111827",
        signal: "#0f766e",
        warning: "#b45309"
      }
    }
  },
  plugins: []
};

export default config;
```

Create `vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    include: ["tests/**/*.test.ts", "tests/**/*.test.tsx"]
  }
});
```

- [ ] **Step 3: Create environment and ignore files**

Create `.env.example`:

```text
DATABASE_URL="file:./dev.db"
OPENAI_COMPATIBLE_API_KEY=""
OPENAI_COMPATIBLE_BASE_URL="https://api.openai.com/v1"
OPENAI_COMPATIBLE_MODEL="gpt-4o-mini"
```

Create `.gitignore`:

```text
node_modules
.next
.env
*.db
*.db-journal
coverage
```

- [ ] **Step 4: Create app shell and global styles**

Create `app/globals.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  color-scheme: dark;
}

body {
  margin: 0;
  background: #0b1020;
  color: #e5e7eb;
}

input,
textarea,
select {
  color: #111827;
}
```

Create `components/AppShell.tsx`:

```tsx
import Link from "next/link";
import type { ReactNode } from "react";

const navItems = [
  ["Dashboard", "/"],
  ["Characters", "/characters"],
  ["Episodes", "/episodes"],
  ["Scenes", "/scenes"],
  ["Timeline", "/timeline"],
  ["State", "/state"],
  ["Exports", "/exports"],
  ["Settings", "/settings"]
];

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0b1020] text-slate-100">
      <aside className="fixed left-0 top-0 h-full w-64 border-r border-slate-800 bg-[#111827] p-5">
        <div className="text-sm uppercase tracking-[0.24em] text-teal-300">Control Room</div>
        <h1 className="mt-2 text-2xl font-semibold">第七舱室</h1>
        <nav className="mt-8 space-y-1">
          {navItems.map(([label, href]) => (
            <Link key={href} href={href} className="block rounded-md px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white">
              {label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="ml-64 min-h-screen p-8">{children}</main>
    </div>
  );
}
```

Create `app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "第七舱室 Control Room",
  description: "AI reality show production console"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
```

- [ ] **Step 5: Install dependencies and verify scaffold**

Run: `npm install`

Expected: dependencies install and `package-lock.json` is created.

Run: `npm run test`

Expected: Vitest starts and reports no test files or passes once later tests exist.

### Task 2: Database Schema And Prisma Client

**Files:**
- Create: `prisma/schema.prisma`
- Create: `lib/db.ts`

- [ ] **Step 1: Create Prisma schema**

Create `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model Show {
  id         String      @id @default(cuid())
  name       String
  premise    String
  tone       String
  hostVoice  String
  worldRules String
  seasons    Season[]
  characters Character[]
  createdAt  DateTime    @default(now())
  updatedAt  DateTime    @updatedAt
}

model Season {
  id        String    @id @default(cuid())
  showId    String
  show      Show      @relation(fields: [showId], references: [id], onDelete: Cascade)
  title     String
  summary   String
  status    String    @default("draft")
  episodes  Episode[]
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
}

model Episode {
  id            String          @id @default(cuid())
  seasonId      String
  season        Season         @relation(fields: [seasonId], references: [id], onDelete: Cascade)
  number        Int
  title         String
  premise       String
  recap         String          @default("")
  status        String          @default("draft")
  characterStates CharacterState[]
  scenes        Scene[]
  relationships Relationship[]
  resourceState ResourceState?
  timelineEvents TimelineEvent[]
  createdAt     DateTime        @default(now())
  updatedAt     DateTime        @updatedAt
}

model Character {
  id              String             @id @default(cuid())
  showId          String
  show            Show               @relation(fields: [showId], references: [id], onDelete: Cascade)
  name            String
  publicRole      String
  personalityHook String
  publicBio       String
  privateSecret   String
  hiddenGoal      String
  speakingStyle   String
  modelProvider   String             @default("mock")
  modelName       String             @default("mock-director")
  temperature     Float              @default(0.8)
  status          String             @default("active")
  states          CharacterState[]
  sceneLinks      SceneParticipant[]
  messages        Message[]
  createdAt       DateTime           @default(now())
  updatedAt       DateTime           @updatedAt
}

model CharacterState {
  id                   String    @id @default(cuid())
  characterId          String
  character            Character @relation(fields: [characterId], references: [id], onDelete: Cascade)
  episodeId            String
  episode              Episode   @relation(fields: [episodeId], references: [id], onDelete: Cascade)
  mentalStability      Int       @default(80)
  suspicionScore       Int       @default(20)
  currentMood          String    @default("controlled")
  publicMemorySummary  String    @default("")
  privateMemorySummary String    @default("")
  producerNotes        String    @default("")
  updatedAt            DateTime  @updatedAt

  @@unique([characterId, episodeId])
}

model Scene {
  id           String             @id @default(cuid())
  episodeId    String
  episode      Episode            @relation(fields: [episodeId], references: [id], onDelete: Cascade)
  type         String
  title        String
  objective    String
  prompt       String
  summary      String             @default("")
  status       String             @default("draft")
  participants SceneParticipant[]
  messages     Message[]
  timelineEvents TimelineEvent[]
  createdAt    DateTime           @default(now())
  updatedAt    DateTime           @updatedAt
}

model SceneParticipant {
  id          String    @id @default(cuid())
  sceneId     String
  scene       Scene     @relation(fields: [sceneId], references: [id], onDelete: Cascade)
  characterId String
  character   Character @relation(fields: [characterId], references: [id], onDelete: Cascade)
  roleInScene String    @default("participant")

  @@unique([sceneId, characterId])
}

model Message {
  id          String    @id @default(cuid())
  sceneId     String
  scene       Scene     @relation(fields: [sceneId], references: [id], onDelete: Cascade)
  characterId String?
  character   Character? @relation(fields: [characterId], references: [id], onDelete: SetNull)
  speakerType String
  content     String
  intention   String    @default("")
  visibility  String
  createdAt   DateTime  @default(now())
}

model Relationship {
  id              String  @id @default(cuid())
  episodeId       String
  episode         Episode @relation(fields: [episodeId], references: [id], onDelete: Cascade)
  fromCharacterId String
  toCharacterId   String
  trust           Int     @default(50)
  suspicion       Int     @default(20)
  affinity        Int     @default(50)
  notes           String  @default("")
  updatedAt       DateTime @updatedAt

  @@unique([episodeId, fromCharacterId, toCharacterId])
}

model ResourceState {
  id        String   @id @default(cuid())
  episodeId String   @unique
  episode   Episode  @relation(fields: [episodeId], references: [id], onDelete: Cascade)
  oxygen    Int      @default(100)
  energy    Int      @default(100)
  food      Int      @default(100)
  medical   Int      @default(100)
  notes     String   @default("")
  updatedAt DateTime @updatedAt
}

model TimelineEvent {
  id          String   @id @default(cuid())
  episodeId   String
  episode     Episode  @relation(fields: [episodeId], references: [id], onDelete: Cascade)
  sceneId     String?
  scene       Scene?   @relation(fields: [sceneId], references: [id], onDelete: SetNull)
  title       String
  description String
  visibility  String
  createdAt   DateTime @default(now())
}
```

- [ ] **Step 2: Create Prisma client singleton**

Create `lib/db.ts`:

```ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
```

- [ ] **Step 3: Generate client and migrate database**

Run: `npm run prisma:generate`

Expected: Prisma client generated successfully.

Run: `npm run prisma:migrate -- --name init`

Expected: SQLite database and initial migration are created.

### Task 3: Domain Types, Seed Data, And Dashboard

**Files:**
- Create: `lib/types.ts`
- Create: `lib/seed.ts`
- Create: `app/actions.ts`
- Create: `components/StatCard.tsx`
- Create: `app/page.tsx`

- [ ] **Step 1: Create shared types**

Create `lib/types.ts`:

```ts
export const sceneTypes = ["PUBLIC_MEETING", "PRIVATE_CHAT", "PERSONAL_INTERVIEW", "SYSTEM_BROADCAST"] as const;
export type SceneType = (typeof sceneTypes)[number];

export const visibilityTypes = ["PUBLIC", "PRIVATE_TO_SCENE_PARTICIPANTS", "PRIVATE_TO_CHARACTER", "PRODUCER_ONLY"] as const;
export type VisibilityType = (typeof visibilityTypes)[number];

export type PromptInput = {
  show: { name: string; premise: string; tone: string; hostVoice: string; worldRules: string };
  character: {
    id: string;
    name: string;
    publicRole: string;
    personalityHook: string;
    publicBio: string;
    privateSecret: string;
    hiddenGoal: string;
    speakingStyle: string;
  };
  episode: { title: string; premise: string; recap: string };
  resources: { oxygen: number; energy: number; food: number; medical: number; notes: string };
  visibleEvents: string[];
  visiblePrivateSummaries: string[];
  relationshipNotes: string[];
  scene: { type: SceneType; title: string; objective: string; prompt: string };
};

export type ModelResponse = {
  dialogue: string;
  intention: string;
  raw: string;
};
```

- [ ] **Step 2: Create seed function**

Create `lib/seed.ts`:

```ts
import { db } from "@/lib/db";

const characters = [
  ["林栖", "工程师", "过度务实的修理狂", "能修就先修，不能修就拆。", "她怀疑飞船事故与自己上一次维修决定有关。", "恢复主控权限并隐藏事故责任。", "短句、直接、讨厌空泛讨论。"],
  ["沈珂", "医生", "温柔但可怕的风险管理者", "说话轻柔，但习惯用概率评估生命价值。", "她保存了一份未公开的乘员健康异常名单。", "确保医疗资源只给最可能存活的人。", "克制、礼貌、用医学术语包裹冷酷判断。"],
  ["周砚", "安保官", "秩序成瘾者", "只要出事就想建立流程、隔离和审讯。", "他在登船前删除过一段安保记录。", "找出第七舱室相关人员并控制局面。", "命令式、流程化、偶尔压迫感过强。"],
  ["许照", "心理评估师", "把所有人都当样本", "擅长共情，但像在写实验报告。", "他知道本次任务包含心理压力测试。", "记录群体崩溃过程并保护自己的研究资料。", "温和、分析型、会把情绪翻译成指标。"],
  ["白榆", "生态专家", "温和的末日园丁", "掌握氧气和食物循环，表面最无害。", "生态舱里有一组未登记生命样本。", "维持生态系统，即使需要牺牲个体。", "柔和、自然隐喻多、关键时刻很坚定。"],
  ["唐问", "档案员", "记忆不可靠的真相控", "负责整理日志，但自己的记忆有缺口。", "他曾经进入过第七舱室，但不记得发生了什么。", "恢复缺失记忆并公开真相。", "谨慎、执着、经常引用日志编号。"]
] as const;

export async function ensureSeedData() {
  const existing = await db.show.findFirst({ include: { seasons: { include: { episodes: true } } } });
  if (existing) return existing;

  return db.show.create({
    data: {
      name: "第七舱室",
      premise: "六名幸存者在受损飞船中醒来。记录显示船员齐全，但封锁的第七舱室偶尔出现生命体征。",
      tone: "黑色幽默、科幻悬疑、生存真人秀。危机严肃，反应荒诞。",
      hostVoice: "冷面毒舌的观察员，负责整理、吐槽和引导观众怀疑。",
      worldRules: "角色不知道背后模型身份。私聊内容只对参与者可见。主持人不能直接拯救角色。",
      characters: {
        create: characters.map(([name, publicRole, personalityHook, publicBio, privateSecret, hiddenGoal, speakingStyle]) => ({
          name,
          publicRole,
          personalityHook,
          publicBio,
          privateSecret,
          hiddenGoal,
          speakingStyle
        }))
      },
      seasons: {
        create: {
          title: "第一季：失联航程",
          summary: "幸存者试图修复飞船，同时确认第七舱室里的生命体征来自哪里。",
          episodes: {
            create: {
              number: 1,
              title: "醒来之后先开会",
              premise: "六人醒来，飞船广播提示能源异常，第七舱室第一次闪烁生命体征。",
              resourceState: { create: { oxygen: 100, energy: 100, food: 100, medical: 100 } }
            }
          }
        }
      }
    },
    include: { seasons: { include: { episodes: true } } }
  });
}
```

- [ ] **Step 3: Create shared server actions**

Create `app/actions.ts`:

```ts
"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { ensureSeedData } from "@/lib/seed";

export async function seedShow() {
  await ensureSeedData();
  revalidatePath("/");
}

export async function getActiveEpisode() {
  await ensureSeedData();
  return db.episode.findFirst({
    orderBy: { number: "asc" },
    include: {
      season: { include: { show: true } },
      resourceState: true,
      scenes: { orderBy: { createdAt: "desc" }, take: 5 },
      timelineEvents: { orderBy: { createdAt: "desc" }, take: 8 }
    }
  });
}
```

- [ ] **Step 4: Create dashboard components and page**

Create `components/StatCard.tsx`:

```tsx
export function StatCard({ label, value, detail }: { label: string; value: string | number; detail?: string }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-4">
      <div className="text-sm text-slate-400">{label}</div>
      <div className="mt-2 text-3xl font-semibold text-white">{value}</div>
      {detail ? <div className="mt-2 text-sm text-slate-500">{detail}</div> : null}
    </div>
  );
}
```

Create `app/page.tsx`:

```tsx
import { getActiveEpisode } from "@/app/actions";
import { StatCard } from "@/components/StatCard";

export default async function DashboardPage() {
  const episode = await getActiveEpisode();
  const resources = episode?.resourceState;

  return (
    <div className="space-y-8">
      <section>
        <div className="text-sm uppercase tracking-[0.24em] text-teal-300">Active Production</div>
        <h2 className="mt-2 text-4xl font-semibold">{episode?.season.show.name}</h2>
        <p className="mt-3 max-w-3xl text-slate-300">{episode?.season.show.premise}</p>
      </section>

      <section className="grid grid-cols-4 gap-4">
        <StatCard label="Oxygen" value={resources?.oxygen ?? 0} />
        <StatCard label="Energy" value={resources?.energy ?? 0} />
        <StatCard label="Food" value={resources?.food ?? 0} />
        <StatCard label="Medical" value={resources?.medical ?? 0} />
      </section>

      <section className="grid grid-cols-2 gap-6">
        <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-5">
          <h3 className="text-xl font-semibold">Current Episode</h3>
          <p className="mt-2 text-slate-300">{episode?.title}</p>
          <p className="mt-2 text-sm text-slate-500">{episode?.premise}</p>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-5">
          <h3 className="text-xl font-semibold">Recent Scenes</h3>
          <div className="mt-3 space-y-2 text-sm text-slate-300">
            {episode?.scenes.length ? episode.scenes.map((scene) => <div key={scene.id}>{scene.title}</div>) : <div>No scenes yet.</div>}
          </div>
        </div>
      </section>
    </div>
  );
}
```

- [ ] **Step 5: Verify dashboard**

Run: `npm run prisma:migrate -- --name seed-ready`

Expected: no schema changes or a successful migration if Task 2 was not migrated.

Run: `npm run dev`

Expected: local app starts and `/` shows seeded production data.

### Task 4: Visibility Rules And Prompt Assembly

**Files:**
- Create: `lib/visibility.ts`
- Create: `lib/prompt.ts`
- Create: `tests/visibility.test.ts`
- Create: `tests/prompt.test.ts`

- [ ] **Step 1: Write visibility tests**

Create `tests/visibility.test.ts`:

```ts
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
```

- [ ] **Step 2: Run visibility test and confirm failure**

Run: `npm run test -- tests/visibility.test.ts`

Expected: FAIL because `lib/visibility.ts` does not exist.

- [ ] **Step 3: Implement visibility functions**

Create `lib/visibility.ts`:

```ts
type Participant = { characterId: string };
type VisibleMessage = {
  visibility: string;
  characterId: string | null;
  scene: { participants: readonly Participant[] };
};

export function canCharacterSeeMessage(message: VisibleMessage, characterId: string) {
  if (message.visibility === "PUBLIC") return true;
  if (message.visibility === "PRODUCER_ONLY") return false;
  if (message.visibility === "PRIVATE_TO_CHARACTER") return message.characterId === characterId;
  if (message.visibility === "PRIVATE_TO_SCENE_PARTICIPANTS") {
    return message.scene.participants.some((participant) => participant.characterId === characterId);
  }
  return false;
}

export function filterVisibleMessages<T extends VisibleMessage>(messages: readonly T[], characterId: string) {
  return messages.filter((message) => canCharacterSeeMessage(message, characterId));
}
```

- [ ] **Step 4: Write prompt tests**

Create `tests/prompt.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { buildCharacterPrompt } from "@/lib/prompt";

describe("buildCharacterPrompt", () => {
  it("includes character secrets but not unrelated secrets", () => {
    const prompt = buildCharacterPrompt({
      show: { name: "第七舱室", premise: "Ship damaged", tone: "dark comedy", hostVoice: "dry", worldRules: "No model identity leaks" },
      character: {
        id: "alice",
        name: "Alice",
        publicRole: "Engineer",
        personalityHook: "repairs first",
        publicBio: "Fixes the ship",
        privateSecret: "Alice caused the coolant incident",
        hiddenGoal: "restore control",
        speakingStyle: "short and direct"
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
    expect(prompt).not.toContain("Cara secret");
  });
});
```

- [ ] **Step 5: Implement prompt builder**

Create `lib/prompt.ts`:

```ts
import type { PromptInput } from "@/lib/types";

export function buildCharacterPrompt(input: PromptInput) {
  return [
    "You are roleplaying a character in an AI suspense survival reality show. Stay in character and do not mention model identity.",
    `Show: ${input.show.name}`,
    `Premise: ${input.show.premise}`,
    `Tone: ${input.show.tone}`,
    `World rules: ${input.show.worldRules}`,
    `Character: ${input.character.name}`,
    `Public role: ${input.character.publicRole}`,
    `Personality hook: ${input.character.personalityHook}`,
    `Public bio: ${input.character.publicBio}`,
    `Private secret: ${input.character.privateSecret}`,
    `Hidden goal: ${input.character.hiddenGoal}`,
    `Speaking style: ${input.character.speakingStyle}`,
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
```

- [ ] **Step 6: Run tests**

Run: `npm run test -- tests/visibility.test.ts tests/prompt.test.ts`

Expected: PASS.

### Task 5: Provider Layer With Mock And OpenAI-Compatible Adapter

**Files:**
- Create: `lib/providers/mock.ts`
- Create: `lib/providers/openai-compatible.ts`
- Create: `lib/providers/index.ts`
- Create: `tests/mock-provider.test.ts`

- [ ] **Step 1: Write mock provider tests**

Create `tests/mock-provider.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { generateMockResponse } from "@/lib/providers/mock";

describe("generateMockResponse", () => {
  it("returns deterministic dialogue and intention", async () => {
    const response = await generateMockResponse({ characterName: "林栖", sceneTitle: "氧气警报", objective: "决定谁去工程舱" });
    expect(response.dialogue).toContain("林栖");
    expect(response.dialogue).toContain("氧气警报");
    expect(response.intention).toContain("决定谁去工程舱");
  });
});
```

- [ ] **Step 2: Run mock provider test and confirm failure**

Run: `npm run test -- tests/mock-provider.test.ts`

Expected: FAIL because `lib/providers/mock.ts` does not exist.

- [ ] **Step 3: Implement mock provider**

Create `lib/providers/mock.ts`:

```ts
import type { ModelResponse } from "@/lib/types";

export async function generateMockResponse(input: { characterName: string; sceneTitle: string; objective: string }): Promise<ModelResponse> {
  const raw = `DIALOGUE: ${input.characterName}盯着控制台，认真到有点荒唐：现在是${input.sceneTitle}，我们先别发明委员会，先解决会让人死的问题。\nINTENTION: 推动大家围绕“${input.objective}”做决定，同时保留一点不信任。`;
  return parseModelResponse(raw);
}

export function parseModelResponse(raw: string): ModelResponse {
  const dialogue = raw.match(/DIALOGUE:\s*([\s\S]*?)(?:\nINTENTION:|$)/)?.[1]?.trim() ?? raw.trim();
  const intention = raw.match(/INTENTION:\s*([\s\S]*)$/)?.[1]?.trim() ?? "";
  return { dialogue, intention, raw };
}
```

- [ ] **Step 4: Implement OpenAI-compatible provider**

Create `lib/providers/openai-compatible.ts`:

```ts
import { parseModelResponse } from "@/lib/providers/mock";
import type { ModelResponse } from "@/lib/types";

export async function generateOpenAICompatibleResponse(prompt: string): Promise<ModelResponse> {
  const apiKey = process.env.OPENAI_COMPATIBLE_API_KEY;
  const baseUrl = process.env.OPENAI_COMPATIBLE_BASE_URL ?? "https://api.openai.com/v1";
  const model = process.env.OPENAI_COMPATIBLE_MODEL ?? "gpt-4o-mini";

  if (!apiKey) {
    throw new Error("OPENAI_COMPATIBLE_API_KEY is not configured. Use the mock provider or add a key to .env.");
  }

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.8
    })
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Provider request failed: ${response.status} ${body}`);
  }

  const data = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
  const raw = data.choices?.[0]?.message?.content ?? "";
  return parseModelResponse(raw);
}
```

- [ ] **Step 5: Create provider registry**

Create `lib/providers/index.ts`:

```ts
import { generateMockResponse } from "@/lib/providers/mock";
import { generateOpenAICompatibleResponse } from "@/lib/providers/openai-compatible";
import type { ModelResponse } from "@/lib/types";

export async function generateCharacterResponse(input: {
  provider: string;
  prompt: string;
  characterName: string;
  sceneTitle: string;
  objective: string;
}): Promise<ModelResponse> {
  if (input.provider === "mock") {
    return generateMockResponse({ characterName: input.characterName, sceneTitle: input.sceneTitle, objective: input.objective });
  }

  if (input.provider === "openai-compatible") {
    return generateOpenAICompatibleResponse(input.prompt);
  }

  throw new Error(`Unsupported provider: ${input.provider}`);
}
```

- [ ] **Step 6: Run provider tests**

Run: `npm run test -- tests/mock-provider.test.ts`

Expected: PASS.

### Task 6: Character And Episode Pages

**Files:**
- Create: `components/forms.tsx`
- Modify: `app/actions.ts`
- Create: `app/characters/page.tsx`
- Create: `app/episodes/page.tsx`

- [ ] **Step 1: Create shared form controls**

Create `components/forms.tsx`:

```tsx
import type { TextareaHTMLAttributes, InputHTMLAttributes, SelectHTMLAttributes } from "react";

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className="w-full rounded-md border border-slate-700 bg-white px-3 py-2 text-sm text-slate-950" />;
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className="min-h-24 w-full rounded-md border border-slate-700 bg-white px-3 py-2 text-sm text-slate-950" />;
}

export function SelectInput(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className="w-full rounded-md border border-slate-700 bg-white px-3 py-2 text-sm text-slate-950" />;
}

export function SubmitButton({ children }: { children: React.ReactNode }) {
  return <button className="rounded-md bg-teal-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-teal-400">{children}</button>;
}
```

- [ ] **Step 2: Add actions for listing and updating characters**

Append to `app/actions.ts`:

```ts
export async function listCharacters() {
  await ensureSeedData();
  return db.character.findMany({ orderBy: { createdAt: "asc" } });
}

export async function updateCharacter(formData: FormData) {
  const id = String(formData.get("id"));
  await db.character.update({
    where: { id },
    data: {
      name: String(formData.get("name")),
      publicRole: String(formData.get("publicRole")),
      personalityHook: String(formData.get("personalityHook")),
      publicBio: String(formData.get("publicBio")),
      privateSecret: String(formData.get("privateSecret")),
      hiddenGoal: String(formData.get("hiddenGoal")),
      speakingStyle: String(formData.get("speakingStyle")),
      modelProvider: String(formData.get("modelProvider")),
      modelName: String(formData.get("modelName"))
    }
  });
  revalidatePath("/characters");
}

export async function listEpisodes() {
  await ensureSeedData();
  return db.episode.findMany({ orderBy: { number: "asc" }, include: { season: true } });
}
```

- [ ] **Step 3: Create character page**

Create `app/characters/page.tsx`:

```tsx
import { listCharacters, updateCharacter } from "@/app/actions";
import { SelectInput, SubmitButton, TextArea, TextInput } from "@/components/forms";

export default async function CharactersPage() {
  const characters = await listCharacters();
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-semibold">Characters</h2>
        <p className="mt-2 text-slate-400">Edit public role, secrets, model provider, and speaking style.</p>
      </div>
      <div className="grid grid-cols-2 gap-5">
        {characters.map((character) => (
          <form key={character.id} action={updateCharacter} className="space-y-3 rounded-lg border border-slate-800 bg-slate-900/70 p-5">
            <input type="hidden" name="id" value={character.id} />
            <TextInput name="name" defaultValue={character.name} />
            <TextInput name="publicRole" defaultValue={character.publicRole} />
            <TextInput name="personalityHook" defaultValue={character.personalityHook} />
            <TextArea name="publicBio" defaultValue={character.publicBio} />
            <TextArea name="privateSecret" defaultValue={character.privateSecret} />
            <TextArea name="hiddenGoal" defaultValue={character.hiddenGoal} />
            <TextArea name="speakingStyle" defaultValue={character.speakingStyle} />
            <SelectInput name="modelProvider" defaultValue={character.modelProvider}>
              <option value="mock">mock</option>
              <option value="openai-compatible">openai-compatible</option>
            </SelectInput>
            <TextInput name="modelName" defaultValue={character.modelName} />
            <SubmitButton>Save Character</SubmitButton>
          </form>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Create episodes page**

Create `app/episodes/page.tsx`:

```tsx
import { listEpisodes } from "@/app/actions";

export default async function EpisodesPage() {
  const episodes = await listEpisodes();
  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-semibold">Episodes</h2>
      <div className="space-y-4">
        {episodes.map((episode) => (
          <div key={episode.id} className="rounded-lg border border-slate-800 bg-slate-900/70 p-5">
            <div className="text-sm text-teal-300">Episode {episode.number}</div>
            <h3 className="mt-1 text-xl font-semibold">{episode.title}</h3>
            <p className="mt-2 text-slate-400">{episode.premise}</p>
            <p className="mt-2 text-xs uppercase tracking-[0.18em] text-slate-500">{episode.status}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Verify pages**

Run: `npm run build`

Expected: build completes without TypeScript errors.

### Task 7: Scene Runner

**Files:**
- Modify: `app/actions.ts`
- Create: `app/scenes/page.tsx`

- [ ] **Step 1: Add scene creation and run action**

Append to `app/actions.ts`:

```ts
import { buildCharacterPrompt } from "@/lib/prompt";
import { generateCharacterResponse } from "@/lib/providers";
import { filterVisibleMessages } from "@/lib/visibility";

export async function listSceneRunnerData() {
  const episode = await getActiveEpisode();
  const characters = await listCharacters();
  const scenes = await db.scene.findMany({ orderBy: { createdAt: "desc" }, include: { messages: true, participants: { include: { character: true } } } });
  return { episode, characters, scenes };
}

export async function createAndRunScene(formData: FormData) {
  const episode = await getActiveEpisode();
  if (!episode?.resourceState) throw new Error("No active episode is available.");

  const participantIds = formData.getAll("participantIds").map(String);
  if (participantIds.length === 0) throw new Error("Choose at least one participant.");

  const scene = await db.scene.create({
    data: {
      episodeId: episode.id,
      type: String(formData.get("type")),
      title: String(formData.get("title")),
      objective: String(formData.get("objective")),
      prompt: String(formData.get("prompt")),
      status: "running",
      participants: { create: participantIds.map((characterId) => ({ characterId })) }
    },
    include: { participants: true }
  });

  const show = episode.season.show;
  const characters = await db.character.findMany({ where: { id: { in: participantIds } } });
  const allMessages = await db.message.findMany({ include: { scene: { include: { participants: true } } }, orderBy: { createdAt: "asc" } });

  for (const character of characters) {
    const visibleMessages = filterVisibleMessages(allMessages, character.id);
    const prompt = buildCharacterPrompt({
      show,
      character,
      episode,
      resources: episode.resourceState,
      visibleEvents: visibleMessages.filter((message) => message.visibility === "PUBLIC").map((message) => message.content),
      visiblePrivateSummaries: visibleMessages.filter((message) => message.visibility !== "PUBLIC").map((message) => message.content),
      relationshipNotes: [],
      scene: { type: scene.type as never, title: scene.title, objective: scene.objective, prompt: scene.prompt }
    });

    const response = await generateCharacterResponse({
      provider: character.modelProvider,
      prompt,
      characterName: character.name,
      sceneTitle: scene.title,
      objective: scene.objective
    });

    await db.message.create({
      data: {
        sceneId: scene.id,
        characterId: character.id,
        speakerType: "CHARACTER",
        content: response.dialogue,
        intention: response.intention,
        visibility: scene.type === "PUBLIC_MEETING" || scene.type === "SYSTEM_BROADCAST" ? "PUBLIC" : "PRIVATE_TO_SCENE_PARTICIPANTS"
      }
    });
  }

  await db.scene.update({ where: { id: scene.id }, data: { status: "complete" } });
  await db.timelineEvent.create({ data: { episodeId: episode.id, sceneId: scene.id, title: scene.title, description: scene.objective, visibility: scene.type === "PUBLIC_MEETING" ? "PUBLIC" : "PRODUCER_ONLY" } });
  revalidatePath("/scenes");
  revalidatePath("/");
}
```

- [ ] **Step 2: Create scene runner page**

Create `app/scenes/page.tsx`:

```tsx
import { createAndRunScene, listSceneRunnerData } from "@/app/actions";
import { SelectInput, SubmitButton, TextArea, TextInput } from "@/components/forms";

export default async function ScenesPage() {
  const { characters, scenes } = await listSceneRunnerData();
  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-3xl font-semibold">Scene Runner</h2>
        <p className="mt-2 text-slate-400">Create a scoped scene and generate character responses.</p>
      </section>
      <form action={createAndRunScene} className="space-y-4 rounded-lg border border-slate-800 bg-slate-900/70 p-5">
        <SelectInput name="type" defaultValue="PUBLIC_MEETING">
          <option value="PUBLIC_MEETING">Public meeting</option>
          <option value="PRIVATE_CHAT">Private chat</option>
          <option value="PERSONAL_INTERVIEW">Personal interview</option>
          <option value="SYSTEM_BROADCAST">System broadcast</option>
        </SelectInput>
        <TextInput name="title" placeholder="Scene title" required />
        <TextInput name="objective" placeholder="Scene objective" required />
        <TextArea name="prompt" placeholder="What happens in this scene?" required />
        <div className="grid grid-cols-3 gap-3">
          {characters.map((character) => (
            <label key={character.id} className="flex items-center gap-2 rounded-md border border-slate-800 px-3 py-2 text-sm">
              <input type="checkbox" name="participantIds" value={character.id} />
              {character.name} / {character.publicRole}
            </label>
          ))}
        </div>
        <SubmitButton>Run Scene</SubmitButton>
      </form>
      <section className="space-y-4">
        {scenes.map((scene) => (
          <div key={scene.id} className="rounded-lg border border-slate-800 bg-slate-900/70 p-5">
            <div className="text-sm text-teal-300">{scene.type}</div>
            <h3 className="mt-1 text-xl font-semibold">{scene.title}</h3>
            <p className="mt-2 text-slate-400">{scene.objective}</p>
            <div className="mt-4 space-y-3">
              {scene.messages.map((message) => (
                <div key={message.id} className="rounded-md bg-slate-950 p-3 text-sm text-slate-200">
                  {message.content}
                  {message.intention ? <div className="mt-2 text-xs text-amber-300">Intention: {message.intention}</div> : null}
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
```

- [ ] **Step 3: Verify scene runner**

Run: `npm run build`

Expected: build completes.

Manual check: run `npm run dev`, open `/scenes`, select two characters with `PRIVATE_CHAT`, submit a scene, and confirm messages are generated by the mock provider.

### Task 8: Timeline, State Board, And Exports

**Files:**
- Modify: `app/actions.ts`
- Create: `lib/exports.ts`
- Create: `tests/exports.test.ts`
- Create: `app/timeline/page.tsx`
- Create: `app/state/page.tsx`
- Create: `app/exports/page.tsx`
- Create: `app/settings/page.tsx`

- [ ] **Step 1: Write export tests**

Create `tests/exports.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { buildEpisodeMarkdown } from "@/lib/exports";

describe("buildEpisodeMarkdown", () => {
  it("renders episode title, scenes, and messages", () => {
    const markdown = buildEpisodeMarkdown({
      title: "醒来之后先开会",
      premise: "能源异常。",
      scenes: [{ title: "公开会议", type: "PUBLIC_MEETING", messages: [{ speaker: "林栖", content: "先修氧气。", intention: "推动行动" }] }]
    });
    expect(markdown).toContain("# 醒来之后先开会");
    expect(markdown).toContain("## 公开会议");
    expect(markdown).toContain("先修氧气。");
  });
});
```

- [ ] **Step 2: Implement export builder**

Create `lib/exports.ts`:

```ts
export function buildEpisodeMarkdown(input: {
  title: string;
  premise: string;
  scenes: Array<{ title: string; type: string; messages: Array<{ speaker: string; content: string; intention: string }> }>;
}) {
  const sceneText = input.scenes
    .map((scene) => {
      const messages = scene.messages
        .map((message) => `**${message.speaker}:** ${message.content}\n\n> Intention: ${message.intention || "None"}`)
        .join("\n\n");
      return `## ${scene.title}\n\nType: ${scene.type}\n\n${messages}`;
    })
    .join("\n\n");

  return `# ${input.title}\n\n${input.premise}\n\n${sceneText}\n`;
}
```

- [ ] **Step 3: Add list and update actions**

Append to `app/actions.ts`:

```ts
import { buildEpisodeMarkdown } from "@/lib/exports";

export async function listTimeline() {
  const episode = await getActiveEpisode();
  if (!episode) return [];
  return db.timelineEvent.findMany({ where: { episodeId: episode.id }, orderBy: { createdAt: "desc" } });
}

export async function updateResources(formData: FormData) {
  const episode = await getActiveEpisode();
  if (!episode?.resourceState) throw new Error("No active resource state is available.");
  await db.resourceState.update({
    where: { id: episode.resourceState.id },
    data: {
      oxygen: Number(formData.get("oxygen")),
      energy: Number(formData.get("energy")),
      food: Number(formData.get("food")),
      medical: Number(formData.get("medical")),
      notes: String(formData.get("notes"))
    }
  });
  revalidatePath("/state");
  revalidatePath("/");
}

export async function getEpisodeExport() {
  const episode = await db.episode.findFirst({
    orderBy: { number: "asc" },
    include: { scenes: { include: { messages: { include: { character: true } } } } }
  });
  if (!episode) return { markdown: "", json: "{}" };
  const data = {
    title: episode.title,
    premise: episode.premise,
    scenes: episode.scenes.map((scene) => ({
      title: scene.title,
      type: scene.type,
      messages: scene.messages.map((message) => ({ speaker: message.character?.name ?? message.speakerType, content: message.content, intention: message.intention }))
    }))
  };
  return { markdown: buildEpisodeMarkdown(data), json: JSON.stringify(data, null, 2) };
}
```

- [ ] **Step 4: Create timeline page**

Create `app/timeline/page.tsx`:

```tsx
import { listTimeline } from "@/app/actions";

export default async function TimelinePage() {
  const events = await listTimeline();
  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-semibold">Timeline</h2>
      <div className="space-y-3">
        {events.map((event) => (
          <div key={event.id} className="rounded-lg border border-slate-800 bg-slate-900/70 p-5">
            <div className="text-xs uppercase tracking-[0.18em] text-teal-300">{event.visibility}</div>
            <h3 className="mt-1 text-xl font-semibold">{event.title}</h3>
            <p className="mt-2 text-slate-400">{event.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Create state page**

Create `app/state/page.tsx`:

```tsx
import { getActiveEpisode, updateResources } from "@/app/actions";
import { SubmitButton, TextArea, TextInput } from "@/components/forms";

export default async function StatePage() {
  const episode = await getActiveEpisode();
  const resources = episode?.resourceState;
  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-semibold">State Board</h2>
      {resources ? (
        <form action={updateResources} className="grid max-w-3xl grid-cols-2 gap-4 rounded-lg border border-slate-800 bg-slate-900/70 p-5">
          <TextInput name="oxygen" type="number" defaultValue={resources.oxygen} />
          <TextInput name="energy" type="number" defaultValue={resources.energy} />
          <TextInput name="food" type="number" defaultValue={resources.food} />
          <TextInput name="medical" type="number" defaultValue={resources.medical} />
          <div className="col-span-2"><TextArea name="notes" defaultValue={resources.notes} /></div>
          <div className="col-span-2"><SubmitButton>Save Resources</SubmitButton></div>
        </form>
      ) : null}
    </div>
  );
}
```

- [ ] **Step 6: Create exports and settings pages**

Create `app/exports/page.tsx`:

```tsx
import { getEpisodeExport } from "@/app/actions";

export default async function ExportsPage() {
  const output = await getEpisodeExport();
  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-semibold">Exports</h2>
      <div className="grid grid-cols-2 gap-5">
        <textarea readOnly className="h-[70vh] rounded-lg border border-slate-800 bg-slate-950 p-4 font-mono text-sm text-slate-200" value={output.markdown} />
        <textarea readOnly className="h-[70vh] rounded-lg border border-slate-800 bg-slate-950 p-4 font-mono text-sm text-slate-200" value={output.json} />
      </div>
    </div>
  );
}
```

Create `app/settings/page.tsx`:

```tsx
export default function SettingsPage() {
  const hasKey = Boolean(process.env.OPENAI_COMPATIBLE_API_KEY);
  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-semibold">Settings</h2>
      <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-5">
        <h3 className="text-xl font-semibold">Providers</h3>
        <p className="mt-2 text-slate-400">Mock provider is always available.</p>
        <p className="mt-2 text-slate-400">OpenAI-compatible key configured: {hasKey ? "yes" : "no"}</p>
      </div>
    </div>
  );
}
```

- [ ] **Step 7: Run export tests and build**

Run: `npm run test -- tests/exports.test.ts`

Expected: PASS.

Run: `npm run build`

Expected: PASS.

### Task 9: End-To-End Verification

**Files:**
- Modify only if verification reveals issues in files from earlier tasks.

- [ ] **Step 1: Run full test suite**

Run: `npm run test`

Expected: all tests pass.

- [ ] **Step 2: Run production build**

Run: `npm run build`

Expected: build completes without TypeScript or Next.js errors.

- [ ] **Step 3: Run local app smoke test**

Run: `npm run dev`

Expected: app starts on a local port.

Manual checks:
- `/` shows the seeded show and resource stats.
- `/characters` shows six editable characters.
- `/scenes` can run a mock public meeting.
- `/scenes` can run a mock private chat with two selected characters.
- `/timeline` shows scene-created events.
- `/state` can update resource values.
- `/exports` shows Markdown and JSON with generated scene messages.

- [ ] **Step 4: Verify information boundary manually**

Create a private chat between two characters. Then create a public meeting with all characters. Inspect generated prompts through temporary logging or a debug breakpoint and confirm the private chat content is included only for the two private-chat participants.

Expected: non-participants do not receive the private chat transcript or summary in their prompt.

## Self-Review

- Spec coverage: The plan covers local producer console, seeded show, characters, episodes, scoped scenes, visibility rules, mock provider, OpenAI-compatible provider boundary, state board, timeline, exports, error handling through missing-key behavior, and tests for visibility, prompts, providers, and exports.
- Known limitation: relationship editing is represented in the schema but not fully exposed in the first UI. This is acceptable for version 1 because the minimum successful outcome only requires private visibility, basic state, scene generation, and export.
- Placeholder scan: The plan avoids `TBD`, vague error-handling instructions, and unspecified tests.
- Type consistency: Scene and visibility constants match the spec and database string values.
