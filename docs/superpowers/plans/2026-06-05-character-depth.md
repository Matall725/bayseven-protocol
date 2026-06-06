# Character Depth Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand character configurations with catchphrase, vulnerability, and taboo fields, injecting them as high-priority constraints into the generation prompts.

**Architecture:** Extend Prisma `Character` model. Expose fields on `/characters` UI via server actions. Enhance `buildCharacterPrompt` in `lib/prompt.ts` to append a strictly formatted behavioral constraints block for the LLM.

**Tech Stack:** Next.js, React, TypeScript, Prisma, SQLite, Vitest.

---

### Task 1: Schema Updates & Seed Initialization

**Files:**
- Modify: `prisma/schema.prisma`
- Modify: `lib/seed.ts`
- Modify: `tests/actions.test.ts`

- [ ] **Step 1: Amend Prisma Schema**
Edit `prisma/schema.prisma`. Add the new string fields to the `Character` model:
```prisma
  // ... existing fields ...
  speakingStyle   String
  catchphrase     String             @default("")
  vulnerability   String             @default("")
  taboo           String             @default("")
  providerId      String?
```

- [ ] **Step 2: Update Initial Seed Data**
Edit `lib/seed.ts`. Expand the `CharacterSeed` interface (which was refactored in a previous task) to include the new fields. Ensure the 6 seeded characters have engaging default values.
Find the character array creation and add the fields. Example:
```typescript
interface CharacterSeed {
  name: string;
  publicRole: string;
  personalityHook: string;
  publicBio: string;
  privateSecret: string;
  hiddenGoal: string;
  speakingStyle: string;
  theme: string;
  catchphrase: string;
  vulnerability: string;
  taboo: string;
}

const characters: CharacterSeed[] = [
  {
    name: "林栖", publicRole: "工程师", personalityHook: "过度务实的修理狂",
    publicBio: "能修就先修，不能修就拆。",
    privateSecret: "她怀疑飞船事故与自己上一次维修决定有关。",
    hiddenGoal: "恢复主控权限并隐藏事故责任。",
    speakingStyle: "短句、直接、讨厌空泛讨论。", theme: "blue",
    catchphrase: "“（敲击仪表的清脆声）看数据，别猜。”",
    vulnerability: "一旦面对无法用物理原理解释的现象，会陷入逻辑死循环并极度焦虑。",
    taboo: "被人质疑她的专业能力或先前的维修记录。"
  },
  {
    name: "沈珂", publicRole: "医生", personalityHook: "温柔但可怕的风险管理者",
    publicBio: "说话轻柔，但习惯用概率评估生命价值。",
    privateSecret: "她保存了一份未公开的乘员健康异常名单。",
    hiddenGoal: "确保医疗资源只给最可能存活的人。",
    speakingStyle: "克制、礼貌、用医学术语包裹冷酷判断。", theme: "red",
    catchphrase: "“从临床概率来看，这很遗憾。”",
    vulnerability: "当有人放下防备真诚恳求她时，她的冷酷评估法则会有短暂的动摇。",
    taboo: "被指控为“见死不救的谋杀者”。"
  },
  {
    name: "周砚", publicRole: "安保官", personalityHook: "秩序成瘾者",
    publicBio: "只要出事就想建立流程、隔离和审讯。",
    privateSecret: "他在登船前删除过一段安保记录。",
    hiddenGoal: "找出第七舱室相关人员并控制局面。",
    speakingStyle: "命令式、流程化、偶尔压迫感过强。", theme: "gray",
    catchphrase: "“请不要离开视野，这是出于安全考量。”",
    vulnerability: "极度幽闭恐惧症，在断电或狭小黑暗空间内会失去理智。",
    taboo: "别人质疑他的权威或无视他的安全警告。"
  },
  {
    name: "许照", publicRole: "心理评估师", personalityHook: "把所有人都当样本",
    publicBio: "擅长共情，但像在写实验报告。",
    privateSecret: "他知道本次任务包含心理压力测试。",
    hiddenGoal: "记录群体崩溃过程并保护自己的研究资料。",
    speakingStyle: "温和、分析型、会把情绪翻译成指标。", theme: "purple",
    catchphrase: "“你的心率似乎有些异常，需要谈谈吗？”",
    vulnerability: "对未知的极度好奇，有时为了观察别人的极限反应而故意不提供帮助，一旦玩脱就会惊慌。",
    taboo: "被批评为“没有感情的旁观者”或他的研究资料受损。"
  },
  {
    name: "白榆", publicRole: "生态专家", personalityHook: "温和的末日园丁",
    publicBio: "掌握氧气和食物循环，表面最无害。",
    privateSecret: "生态舱里有一组未登记生命样本。",
    hiddenGoal: "维持生态系统，即使需要牺牲个体。",
    speakingStyle: "柔和、自然隐喻多、关键时刻很坚定。", theme: "green",
    catchphrase: "“（修剪植物）生命总是会自己找到出路的。”",
    vulnerability: "对飞船生态植物有着超乎寻常的保护欲，任何破坏植物的行为都会让他暴走。",
    taboo: "提议为了节约能源而关闭生态系统的维生设备。"
  },
  {
    name: "唐问", publicRole: "档案员", personalityHook: "记忆不可靠的真相控",
    publicBio: "负责整理日志，但自己的记忆有缺口。",
    privateSecret: "他曾经进入过第七舱室，但不记得发生了什么。",
    hiddenGoal: "恢复缺失记忆并公开真相。",
    speakingStyle: "谨慎、执着、经常引用日志编号。", theme: "orange",
    catchphrase: "“根据日志D-741的记录……”",
    vulnerability: "对自己的记忆越来越不信任，容易被别人植入虚假记忆或陷入自我怀疑。",
    taboo: "逼迫他回忆“上一次航行”的细节，会让他头痛欲裂。"
  }
];
```

Ensure mapping passes these safely into `db.show.create` transaction.

- [ ] **Step 3: Fix TypeScript in Tests**
Edit `tests/actions.test.ts`. 
Inside `validCharacterFormData()`, add:
```typescript
  formData.set("catchphrase", "Test Tic");
  formData.set("vulnerability", "Test Weakness");
  formData.set("taboo", "Test Triggers");
```
Inside the `updateCharacter` expect block, add these three expectations correspondingly. Add them to mock default configurations as well if needed.

- [ ] **Step 4: Execute Schema Change**
Run: `npm run prisma:migrate reset -- --force`
*(If schema requires a fresh migration history run `npx prisma migrate dev --name add_character_depth` instead, but `reset` is ideal locally).*

- [ ] **Step 5: Commit**
```bash
git add .
git commit -m "feat: add character depth schema and rich seed data"
```

### Task 2: Action Modification & Form Editor UI

**Files:**
- Modify: `app/actions.ts`
- Modify: `app/characters/page.tsx`

- [ ] **Step 1: Patch `updateCharacter` Action**
Open `app/actions.ts`. Add the text names to `characterRequiredFields`:
```typescript
const characterRequiredFields = [
  "id", "name", "publicRole", "personalityHook", "publicBio",
  "privateSecret", "hiddenGoal", "speakingStyle",
  "catchphrase", "vulnerability", "taboo"
] as const;
```
Ensure the db `.update` payload directly aligns with these string captures.

- [ ] **Step 2: Add Forms into Editor Page**
Open `app/characters/page.tsx`. Below the `speakingStyle` text area, inject three identically styled `TextArea` input blocks using the form components.

```tsx
              <div className="space-y-1">
                <label htmlFor={fieldId("catchphrase")} className="block text-sm font-medium text-slate-200">
                  口头禅与小动作 (Catchphrase/Tic)
                </label>
                <TextArea id={fieldId("catchphrase")} name="catchphrase" defaultValue={character.catchphrase} />
              </div>
              <div className="space-y-1">
                <label htmlFor={fieldId("vulnerability")} className="block text-sm font-medium text-slate-200">
                  软肋与弱点 (Vulnerability)
                </label>
                <TextArea id={fieldId("vulnerability")} name="vulnerability" defaultValue={character.vulnerability} />
              </div>
              <div className="space-y-1">
                <label htmlFor={fieldId("taboo")} className="block text-sm font-medium text-slate-200">
                  雷区与禁忌 (Taboo)
                </label>
                <TextArea id={fieldId("taboo")} name="taboo" defaultValue={character.taboo} />
              </div>
```

- [ ] **Step 3: Test and Build Verification**
Run: `npx tsc --noEmit`
Run: `npm run build`

- [ ] **Step 4: Commit**
```bash
git add .
git commit -m "feat: UI forms for character depth configs"
```

### Task 3: Core Prompt Construction Sub-System

**Files:**
- Modify: `lib/types.ts`
- Modify: `lib/prompt.ts`
- Modify: `tests/prompt.test.ts`

- [ ] **Step 1: Add Fields to Type Interface**
Open `lib/types.ts`. Find `PromptInput['character']`. 
Append:
```typescript
    catchphrase: string;
    vulnerability: string;
    taboo: string;
```

- [ ] **Step 2: Rewrite `buildCharacterPrompt`**
Open `lib/prompt.ts`. Find the assembled string array inside `buildCharacterPrompt`.
After `Speaking style: ...`, and before the episode tracking contexts, inject a highly stressed formatting string explicitly constraining behavior:
```typescript
    `### BEHAVIORAL CONSTRAINTS (CRITICAL)`,
    `- Catchphrase / Tic: ${input.character.catchphrase}\n  (You must occasionally use this organically).`,
    `- Fatal Flaw / Vulnerability: ${input.character.vulnerability}\n  (If the situation triggers this, your logic must falter or show weakness).`,
    `- Taboo / Trigger: ${input.character.taboo}\n  (If another character brings this up, you must react with an intense emotional shift).`,
    `### WORLD STATE`,
```

- [ ] **Step 3: Update Test Coverage**
Open `tests/prompt.test.ts`. 
Inside the input dummy definition, assign mock texts for `catchphrase`, `vulnerability`, and `taboo` strings.
Ensure the `expect` block checks for the presence of these exact injection headers.
```typescript
    expect(prompt).toContain("BEHAVIORAL CONSTRAINTS (CRITICAL)");
    expect(prompt).toContain("Test vulnerability string");
```

- [ ] **Step 4: Test & Build Verify**
Run: `npm test`
Run: `npm run build`

- [ ] **Step 5: Commit**
```bash
git add .
git commit -m "feat: enforce character depth fields within LLM prompt constraints"
```
