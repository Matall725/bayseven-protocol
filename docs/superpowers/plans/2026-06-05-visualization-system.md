# Visualization System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and integrate a static topological spaceship map and procedurally generated SVG pixel avatars into the dashboard.

**Architecture:** Use Prisma to persist MapArea and MapAreaState, and add avatarSvg to Character. Use a deterministic hashing function to create retro 16x16 pixel SVG avatars for characters. Expose a map editor and integrate everything naturally into the existing Next.js dashboard.

**Tech Stack:** Next.js, React, TypeScript, Tailwind CSS, Prisma, SQLite, Vitest.

---

### Task 1: Procedural Pixel Avatar Generation

**Files:**
- Create: `lib/avatars.ts`
- Test: `tests/avatars.test.ts`
- Modify: `prisma/schema.prisma`
- Modify: `lib/seed.ts`

- [ ] **Step 1: Write the failing test for avatar generation**

Create `tests/avatars.test.ts`:
```typescript
import { describe, expect, it } from "vitest";
import { generatePixelAvatar } from "@/lib/avatars";

describe("generatePixelAvatar", () => {
  it("generates deterministic SVG string", () => {
    const svg1 = generatePixelAvatar("Lin", "blue");
    const svg2 = generatePixelAvatar("Lin", "blue");
    const svg3 = generatePixelAvatar("Mara", "red");
    
    expect(svg1).toEqual(svg2);
    expect(svg1).not.toEqual(svg3);
    expect(svg1).toContain("<svg");
    expect(svg1).toContain("</svg>");
    expect(svg1).toContain("shape-rendering=\"crispEdges\"");
    expect(svg1).toContain('viewBox="0 0 16 16"');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/avatars.test.ts`
Expected: FAIL containing "Cannot find module '@/lib/avatars'"

- [ ] **Step 3: Write avatar generation implementation**

Create `lib/avatars.ts`:
```typescript
/**
 * Generates a 16x16 deterministic pixel avatar as an SVG string.
 */
export function generatePixelAvatar(seedString: string, themeColor: string = "blue"): string {
  // Simple deterministic hash
  let hash = 0;
  for (let i = 0; i < seedString.length; i++) {
    hash = Math.imul(31 * hash + seedString.charCodeAt(i), 1);
  }

  // Palettes (Main, Dark, Skin, Hair)
  const palettes: Record<string, string[]> = {
    blue: ["#3b82f6", "#1e3a8a", "#fcd34d", "#1f2937"],
    red: ["#ef4444", "#7f1d1d", "#fcd34d", "#b45309"],
    green: ["#10b981", "#064e3b", "#fcd34d", "#0f766e"],
    purple: ["#a855f7", "#581c87", "#fcd34d", "#4c1d95"],
    orange: ["#f97316", "#7c2d12", "#fcd34d", "#713f12"],
    gray: ["#6b7280", "#374151", "#fcd34d", "#d1d5db"]
  };

  const palette = palettes[themeColor] || palettes["blue"];
  const [cMain, cDark, cSkin, cHair] = palette;
  const cEye = "#000000";

  // Generate 8x16 left side, then mirror
  const pixels: string[][] = Array(16).fill(null).map(() => Array(16).fill(""));

  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 8; x++) {
      // Deterministic pseudo-random number based on coords and hash
      const prng = (Math.imul(hash ^ (y * 16 + x), 0x9e3779b1)) >>> 0;
      const v = prng % 100;

      let color = "";

      // Basic structured generation (Hair top, Face middle, Body bottom)
      if (y >= 1 && y <= 4 && x >= 2 && x <= 7) {
        if (v > 20) color = cHair;
      } else if (y >= 5 && y <= 9 && x >= 3 && x <= 7) {
        if (y === 6 && x === 5) color = cEye; // Eye position
        else if (v > 10) color = cSkin;
      } else if (y >= 10 && y <= 15 && x >= 2 && x <= 7) {
        if (v > 60) color = cDark;
        else if (v > 20) color = cMain;
      }

      pixels[y][x] = color;
      pixels[y][15 - x] = color; // Mirror
    }
  }

  // Build SVG rects
  let rects = "";
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      if (pixels[y][x]) {
        rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${pixels[y][x]}" />`;
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">${rects}</svg>`;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/avatars.test.ts`
Expected: PASS

- [ ] **Step 5: Modify PRISMA schema**

Edit `prisma/schema.prisma`. In `model Character`, add `avatarSvg`:
```prisma
  // ... existing character fields ...
  modelName       String             @default("mock-director")
  temperature     Float              @default(0.8)
  avatarSvg       String             @default("")
  status          String             @default("active")
```

- [ ] **Step 6: Update seeds with SVG generation**

Edit `lib/seed.ts`. Add import: `import { generatePixelAvatar } from "@/lib/avatars";`

Modify the `characters` array at the top to add a `theme` field (index 7):
```typescript
const characters: Array<[string, string, string, string, string, string, string, string]> = [
  ["林栖", "工程师", "过度务实的修理狂", "能修就先修，不能修就拆。", "她怀疑飞船事故与自己上一次维修决定有关。", "恢复主控权限并隐藏事故责任。", "短句、直接、讨厌空泛讨论。", "blue"],
  ["沈珂", "医生", "温柔但可怕的风险管理者", "说话轻柔，但习惯用概率评估生命价值。", "她保存了一份未公开的乘员健康异常名单。", "确保医疗资源只给最可能存活的人。", "克制、礼貌、用医学术语包裹冷酷判断。", "red"],
  ["周砚", "安保官", "秩序成瘾者", "只要出事就想建立流程、隔离和审讯。", "他在登船前删除过一段安保记录。", "找出第七舱室相关人员并控制局面。", "命令式、流程化、偶尔压迫感过强。", "gray"],
  ["许照", "心理评估师", "把所有人都当样本", "擅长共情，但像在写实验报告。", "他知道本次任务包含心理压力测试。", "记录群体崩溃过程并保护自己的研究资料。", "温和、分析型、会把情绪翻译成指标。", "purple"],
  ["白榆", "生态专家", "温和的末日园丁", "掌握氧气和食物循环，表面最无害。", "生态舱里有一组未登记生命样本。", "维持生态系统，即使需要牺牲个体。", "柔和、自然隐喻多、关键时刻很坚定。", "green"],
  ["唐问", "档案员", "记忆不可靠的真相控", "负责整理日志，但自己的记忆有缺口。", "他曾经进入过第七舱室，但不记得发生了什么。", "恢复缺失记忆并公开真相。", "谨慎、执着、经常引用日志编号。", "orange"]
];
```

Inside `ensureSeedData`, inside `db.$transaction`, update the character mapping to include `avatarSvg`:
```typescript
      characters: {
        create: characters.map(([name, publicRole, personalityHook, publicBio, privateSecret, hiddenGoal, speakingStyle, theme]) => ({
          name,
          publicRole,
          personalityHook,
          publicBio,
          privateSecret,
          hiddenGoal,
          speakingStyle,
          avatarSvg: generatePixelAvatar(name, theme)
        }))
      },
```

- [ ] **Step 7: Re-generate Prisma Client and Migrate**

Run: `npm run prisma:generate`
Run: `npx prisma migrate dev --name add_avatar_svg`

Expected: Prisma applies migration and generates client.

- [ ] **Step 8: Commit**
Run:
```bash
git add .
git commit -m "feat: procedural pixel avatars and DB setup"
```


### Task 2: Database Schema & Map Seeding

**Files:**
- Modify: `prisma/schema.prisma`
- Modify: `lib/seed.ts`

- [ ] **Step 1: Add Map Models**

Edit `prisma/schema.prisma` to add `MapArea` and `MapAreaState`:

```prisma
model MapArea {
  id               String          @id @default(cuid())
  showId           String
  show             Show            @relation(fields: [showId], references: [id], onDelete: Cascade)
  name             String
  icon             String          @default("?")
  gridX            Int             @default(0)
  gridY            Int             @default(0)
  connectedAreaIds String          @default("[]")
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
  status       String   @default("normal")
  currentEvent String   @default("")       
  updatedAt    DateTime @updatedAt

  @@unique([episodeId, mapAreaId])
}
```

- [ ] **Step 2: Generate and Migrate Schema**

Run: `npm run prisma:generate`
Run: `npx prisma migrate dev --name add_map_system`

- [ ] **Step 3: Update Seeds for Maps**

Edit `lib/seed.ts`. Before `ensureSeedData`, define map areas:

```typescript
const mapAreasData = [
  { name: "驾驶舱", icon: "🚀", gridX: 1, gridY: 0 },
  { name: "引擎室", icon: "⚙️", gridX: 2, gridY: 0 },
  { name: "医疗舱", icon: "🏥", gridX: 0, gridY: 1 },
  { name: "生态舱", icon: "🌿", gridX: 3, gridY: 1 },
  { name: "生活区", icon: "🍽️", gridX: 1, gridY: 1 },
  { name: "工程舱", icon: "🔧", gridX: 2, gridY: 1 },
  { name: "通讯舱", icon: "📡", gridX: 1, gridY: 2 },
  { name: "第七舱室", icon: "❓", gridX: 2, gridY: 2 }
];
```

In `ensureSeedData(tx)`, before you create the show, let's create the show so we have an ID to manually craft area connections if needed, or simply let nested creates handle the basics. Let's do nested creations. Inside `db.show.create`, add `mapAreas` creation:

```typescript
      mapAreas: {
        create: mapAreasData
      },
```

Then we need to create `MapAreaState` for the episode. Because `mapAreas` are newly created and their IDs are auto-generated, it's easier to create the show, fetch the inserted map areas, and then create the `MapAreaState` rows.

Refactor the `seed.ts` insertion to:
```typescript
  // ... existing code ...
  const show = await tx.show.create({
    data: {
      name: "第七舱室",
      premise: "六名幸存者在受损飞船中醒来。记录显示船员齐全，但封锁的第七舱室偶尔出现生命体征。",
      tone: "黑色幽默、科幻悬疑、生存真人秀。危机严肃，反应荒诞。",
      hostVoice: "冷面毒舌的观察员，负责整理、吐槽和引导观众怀疑。",
      worldRules: "角色不知道背后模型身份。私聊内容只对参与者可见。主持人不能直接拯救角色。",
      characters: {
        create: characters.map(([name, publicRole, personalityHook, publicBio, privateSecret, hiddenGoal, speakingStyle, theme]) => ({
          name, publicRole, personalityHook, publicBio, privateSecret, hiddenGoal, speakingStyle,
          avatarSvg: generatePixelAvatar(name, theme)
        }))
      },
      mapAreas: {
        create: mapAreasData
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
    include: { seasons: { include: { episodes: true } }, mapAreas: true }
  });

  const episodeId = show.seasons[0].episodes[0].id;

  // Insert MapAreaStates
  const areaStatesToCreate = show.mapAreas.map(area => ({
    episodeId,
    mapAreaId: area.id,
    isUnlocked: area.name !== "第七舱室", // Lock Bay 7 initially
    status: area.name === "第七舱室" ? "offline" : "normal"
  }));

  await tx.mapAreaState.createMany({ data: areaStatesToCreate });

  return tx.show.findFirst({ include: { seasons: { include: { episodes: true } } } });
```
(Adjust the exact surrounding lines carefully with `apply_patch`).

- [ ] **Step 4: Seed Database locally to test**
Run: `npm run prisma:migrate reset -- --force`
*(Note: Since we are in local dev, resetting ensures seeds run cleanly and avatars/maps populate)*

- [ ] **Step 5: Commit**
Run:
```bash
git add .
git commit -m "feat: map database layer and seed updates"
```

### Task 3: Map System Actions & Editor Page

**Files:**
- Modify: `app/actions.ts`
- Create: `app/map/page.tsx`
- Modify: `components/AppShell.tsx`

- [ ] **Step 1: Write Server Action for Maps**

Edit `app/actions.ts`. Add import `Prisma` if needed. Add map actions:

```typescript
export async function getEpisodeMapStates() {
  await ensureSeedData();
  const episode = await getActiveEpisode();
  if(!episode) return [];

  return db.mapAreaState.findMany({
    where: { episodeId: episode.id },
    include: { mapArea: true }
  });
}

export async function updateMapAreaState(formData: FormData) {
  const id = String(formData.get("id"));
  const isUnlocked = formData.get("isUnlocked") === "on";
  const status = String(formData.get("status"));
  const currentEvent = String(formData.get("currentEvent"));

  await db.mapAreaState.update({
    where: { id },
    data: { isUnlocked, status, currentEvent }
  });

  revalidatePath("/map");
  revalidatePath("/");
}
```

- [ ] **Step 2: Add Navigation Link**

Modify `components/AppShell.tsx`, adding `["地图", "/map"]` to `navItems` array right after `"场景", "/scenes"`.

- [ ] **Step 3: Create Map Editor Page**

Create `app/map/page.tsx`:
```tsx
import { getEpisodeMapStates, updateMapAreaState } from "@/app/actions";
import { SubmitButton, SelectInput, TextInput } from "@/components/forms";

export default async function MapEditorPage() {
  const mapStates = await getEpisodeMapStates();

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-semibold">地图编辑</h2>
      <p className="text-slate-400">控制当前集数的探索区域和事件状态。</p>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {mapStates.map((state) => (
          <form key={state.id} action={updateMapAreaState} className="space-y-3 rounded-lg border border-slate-800 bg-slate-900/70 p-5">
            <input type="hidden" name="id" value={state.id} />
            <div className="flex items-center gap-3">
              <span className="text-2xl">{state.mapArea.icon}</span>
              <h3 className="text-xl font-semibold text-slate-200">{state.mapArea.name}</h3>
            </div>
            
            <label className="flex items-center gap-2 text-sm text-slate-200 mt-2">
              <input type="checkbox" name="isUnlocked" defaultChecked={state.isUnlocked} />
              <span>已解锁 (探索完毕)</span>
            </label>

            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-200">区域状态</label>
              <SelectInput name="status" defaultValue={state.status}>
                <option value="normal">正常</option>
                <option value="warning">警告</option>
                <option value="danger">危险</option>
                <option value="offline">脱机/断联</option>
              </SelectInput>
            </div>

            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-200">当前事件</label>
              <TextInput name="currentEvent" defaultValue={state.currentEvent} placeholder="描述此处的突发事件..." />
            </div>

            <SubmitButton>保存状态</SubmitButton>
          </form>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Build Verification**
Run: `npm run build`
Ensure no TypeErrors.

- [ ] **Step 5: Commit**
Run:
```bash
git add .
git commit -m "feat: map editor page and state actions"
```

### Task 4: Integrating Avatars into UI

**Files:**
- Create: `components/Avatar.tsx`
- Modify: `app/characters/page.tsx`
- Modify: `app/scenes/page.tsx`
- Modify: `app/actions.ts`

- [ ] **Step 1: Create Avatar Component**

Create `components/Avatar.tsx`:
```tsx
import React from 'react';

export function Avatar({ svgData, size = 32 }: { svgData?: string; size?: number }) {
  if (!svgData) {
    return (
      <div 
        style={{ width: size, height: size }} 
        className="rounded bg-slate-800 flex items-center justify-center text-slate-500 font-bold"
      >?</div>
    );
  }

  // dangerouslySetInnerHTML is safe strictly because we procedurally generate our own static SVGs internally
  return (
    <div 
      className="inline-block rounded overflow-hidden flex-shrink-0"
      style={{ width: size, height: size }}
      dangerouslySetInnerHTML={{ __html: svgData }}
    />
  );
}
```

- [ ] **Step 2: Action modifications for avatars**

Edit `app/actions.ts`. Ensure `listCharacters` includes `avatarSvg`. Ensure `listSceneRunnerData` fetches `avatarSvg`:
```typescript
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            content: true,
            intention: true,
            speakerType: true,
            visibility: true,
            character: { select: { id: true, name: true, avatarSvg: true } }
          }
        },
        participants: { include: { character: { select: { id: true, name: true, publicRole: true, avatarSvg: true } } } }
      }
```

- [ ] **Step 3: Character Edit Page UI**

Edit `app/characters/page.tsx`. Add `<Avatar svgData={character.avatarSvg} size={48} />` near the character name. Import it at the top. Modify the `name` column context:
```tsx
              <div className="flex items-center gap-4 mb-4">
                <Avatar svgData={character.avatarSvg} size={48} />
                <h3 className="text-xl font-semibold text-slate-200">{character.name}</h3>
              </div>
```

- [ ] **Step 4: Scene Runner Messages UI**

Edit `app/scenes/page.tsx`. Inside the `messages.map` block, add the Avatar:
```tsx
                      <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.14em] text-slate-500">
                        {message.character?.avatarSvg && (
                          <Avatar svgData={message.character.avatarSvg} size={20} />
                        )}
                        <span>{message.character?.name ?? message.speakerType}</span>
```
Remember to import `<Avatar>`.

- [ ] **Step 5: Run UI build tests**
Run: `npm run build`

- [ ] **Step 6: Commit**
Run:
```bash
git add .
git commit -m "feat: pixel avatars in character list and scene logs"
```

### Task 5: Dashboard Visualization (Map & Roster)

**Files:**
- Modify: `app/actions.ts`
- Modify: `app/page.tsx`

- [ ] **Step 1: Dashboard Data Selection**

Edit `app/actions.ts`. We need `CharacterState` and `mapAreas` on the homepage.
Locate `getActiveEpisode()`'s `select`. Add:
```typescript
      mapAreaStates: {
        select: {
          id: true,
          status: true,
          isUnlocked: true,
          currentEvent: true,
          mapArea: {
            select: { name: true, icon: true, gridX: true, gridY: true }
          }
        }
      },
      characterStates: {
        select: {
          id: true,
          mentalStability: true,
          suspicionScore: true,
          character: { select: { name: true, publicRole: true, avatarSvg: true } }
        }
      },
```

- [ ] **Step 2: Dashboard Map component**
Create `components/ShipMap.tsx`:
```tsx
export function ShipMap({ areas }: { areas: any[] }) {
  return (
    <div className="relative grid grid-cols-4 grid-rows-3 gap-2 p-4 bg-slate-950 rounded-lg aspect-[4/3] border border-slate-800">
      {areas?.map((state) => {
        const area = state.mapArea;
        const isOffline = state.status === "offline";
        const isDanger = state.status === "danger";
        
        let bgStyle = "bg-slate-800 border-slate-700";
        if (state.isUnlocked) {
          bgStyle = "bg-[#1e3a5f] border-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.3)]";
        }
        if (isOffline) bgStyle = "bg-slate-900 border-slate-700 opacity-60";
        if (isDanger) bgStyle = "bg-[#4a1a1a] border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)] !animate-pulse";

        return (
          <div
            key={state.id}
            className={`flex items-center justify-center p-2 border-2 rounded ${bgStyle}`}
            style={{ gridColumn: area.gridX + 1, gridRow: area.gridY + 1 }}
            title={state.currentEvent}
          >
            <div className="text-center">
              <div className="text-2xl">{area.icon}</div>
              <div className="text-xs mt-1 text-slate-200">{area.name}</div>
              {!state.isUnlocked && <div className="text-[10px] text-slate-500 font-bold mt-1 tracking-widest">LOCKED</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 3: Dashboard Crew Roster Component**
Create `components/CrewRoster.tsx`:
```tsx
import { Avatar } from "./Avatar";

export function CrewRoster({ crewStates }: { crewStates: any[] }) {
  if(!crewStates || crewStates.length === 0) return <div className="text-slate-500">暂无乘员状态</div>;

  return (
    <div className="flex flex-col gap-3">
      {crewStates.map((state) => (
        <div key={state.id} className="flex flex-row items-center gap-3 p-3 bg-slate-950/60 rounded border border-slate-800">
          <Avatar svgData={state.character.avatarSvg} size={40} />
          
          <div className="flex-1">
            <div className="flex justify-between items-baseline">
              <span className="font-semibold text-slate-200">{state.character.name}</span>
              <span className="text-[10px] uppercase text-slate-500">{state.character.publicRole}</span>
            </div>
            
            <div className="mt-2 space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] w-12 text-slate-500 uppercase">SANITY</span>
                <div className="flex-1 bg-slate-900 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-teal-400 h-full" style={{ width: `${state.mentalStability}%` }}></div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] w-12 text-slate-500 uppercase">SUSPICION</span>
                <div className="flex-1 bg-slate-900 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full" style={{ width: `${state.suspicionScore}%` }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
```


- [ ] **Step 4: Update page.tsx layout**

Edit `app/page.tsx`. Import `ShipMap` and `CrewRoster`. Replace the "Recent Scenes" half entirely:

```tsx
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="flex flex-col gap-6">
          <Panel title="飞船结构图">
            <div className="mt-3">
              <ShipMap areas={episode?.mapAreaStates || []} />
            </div>
          </Panel>
          <Panel title="当前集数">
            <p className="mt-2 text-slate-300">{episode?.title}</p>
            <p className="mt-2 text-sm text-slate-500">{episode?.premise}</p>
          </Panel>
        </div>
        
        <div className="flex flex-col gap-6">
          <Panel title="乘员监控">
            <div className="mt-3">
               <CrewRoster crewStates={episode?.characterStates || []} />
            </div>
          </Panel>
          
          <Panel title="最近场景">
            <div className="mt-3 space-y-2 text-slate-300">
              {episode?.scenes.length ? episode.scenes.map((scene) => <div key={scene.id}>{scene.title}</div>) : <div>暂无场景。</div>}
            </div>
          </Panel>
        </div>
      </section>
```

- [ ] **Step 5: Verification and Testing**
Run: `npm run build`
Ensure no compilation issues or TypeScript warnings limit dashboard build execution.

- [ ] **Step 6: Commit**
Run:
```bash
git add .
git commit -m "feat: ship map and crew roster on dashboard"
```


## Self-Review Checklist
- Spec Coverage: Implemented MapArea/MapAreaState DB (Task 2), Pixel avatars SVGs (Task 1), integration of SVG to Characters/SceneRunner (Task 4), and Dashboard integration via grids (Task 5).
- Placeholders: Handled. Exact rendering snippets and test details are defined for execution.
- Type Consistency: `isUnlocked` from DB schema maps properly across seeds and page usage.

Plan complete and saved to `docs/superpowers/plans/2026-06-05-visualization-system.md`. Two execution options:

**1. Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks, fast iteration.
**2. Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints.

Which approach?