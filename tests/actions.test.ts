import { beforeEach, describe, expect, it, vi } from "vitest";
import { createAndRunScene, getEpisodeExport, listCharacters, listEpisodes, listSceneRunnerData, updateCharacter } from "@/app/actions";
import { ensureSeedData } from "@/lib/seed";
import { generateCharacterResponse } from "@/lib/providers";
import { revalidatePath } from "next/cache";

const dbMocks = vi.hoisted(() => ({
  db: {
    character: {
      findMany: vi.fn(),
      update: vi.fn()
    },
    episode: {
      findFirst: vi.fn(),
      findMany: vi.fn()
    },
    scene: {
      create: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn()
    },
    message: {
      create: vi.fn(),
      findMany: vi.fn()
    },
    resourceState: {
      update: vi.fn()
    },
    timelineEvent: {
      create: vi.fn()
    },
    $transaction: vi.fn()
  }
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn()
}));

vi.mock("@/lib/seed", () => ({
  ensureSeedData: vi.fn()
}));

vi.mock("@/lib/db", () => ({
  db: dbMocks.db
}));

vi.mock("@/lib/providers", () => ({
  generateCharacterResponse: vi.fn()
}));

const mockedDb = dbMocks.db;
const mockedEnsureSeedData = vi.mocked(ensureSeedData);
const mockedGenerateCharacterResponse = vi.mocked(generateCharacterResponse);
const mockedRevalidatePath = vi.mocked(revalidatePath);

function validCharacterFormData() {
  const formData = new FormData();
  formData.set("id", "char-1");
  formData.set("name", "Lin");
  formData.set("publicRole", "Engineer");
  formData.set("personalityHook", "Fixes first");
  formData.set("publicBio", "Public bio");
  formData.set("privateSecret", "Secret");
  formData.set("hiddenGoal", "Goal");
  formData.set("speakingStyle", "Direct");
  formData.set("catchphrase", "Test Tic");
  formData.set("vulnerability", "Test Weakness");
  formData.set("taboo", "Test Triggers");
  formData.set("providerId", "provider-1");
  formData.set("modelName", "gpt-test");

  return formData;
}

function expectNoCharacterMutation() {
  expect(mockedDb.character.update).not.toHaveBeenCalled();
  expect(mockedRevalidatePath).not.toHaveBeenCalled();
}

function validSceneFormData() {
  const formData = new FormData();
  formData.set("type", "PRIVATE_CHAT");
  formData.set("title", "Quiet corridor");
  formData.set("objective", "Trade information");
  formData.set("prompt", "A pressure door seals behind them.");
  formData.append("participantIds", "char-a");
  formData.append("participantIds", "char-b");

  return formData;
}

const richEpisode = {
  id: "episode-1",
  title: "Awake in Bay Seven",
  premise: "The crew wakes up with missing time.",
  recap: "The oxygen alarm sounded.",
  season: {
    show: {
      name: "Bay Seven",
      premise: "Contestants survive a broken orbital habitat.",
      tone: "tense",
      hostVoice: "calm but ominous",
      worldRules: "No one can leave the bay."
    }
  },
  resourceState: { oxygen: 80, energy: 70, food: 60, medical: 50, notes: "Power is unstable." }
};

const characters = [
  {
    id: "char-a",
    name: "Lin",
    publicRole: "Engineer",
    personalityHook: "Fixes first",
    publicBio: "Keeps systems running.",
    privateSecret: "Hid a spare access card.",
    hiddenGoal: "Control the generator.",
    speakingStyle: "precise",
    providerId: null,
    modelName: "mock-director"
  },
  {
    id: "char-b",
    name: "Mara",
    publicRole: "Medic",
    personalityHook: "Reads people",
    publicBio: "Protects the injured.",
    privateSecret: "Knows the quarantine code.",
    hiddenGoal: "Find the saboteur.",
    speakingStyle: "measured",
    providerId: null,
    modelName: "mock-director"
  }
];

beforeEach(() => {
  vi.clearAllMocks();
  mockedDb.$transaction.mockImplementation(async (callback) => callback(mockedDb as never));
});

describe("Task 6 actions", () => {
  it("lists seeded characters in creation order", async () => {
    mockedDb.character.findMany.mockResolvedValueOnce([]);

    await expect(listCharacters()).resolves.toEqual([]);

    expect(mockedEnsureSeedData).toHaveBeenCalledOnce();
    expect(mockedDb.character.findMany).toHaveBeenCalledWith({ orderBy: { createdAt: "asc" } });
  });

  it("updates a character from FormData and revalidates the characters page", async () => {
    mockedDb.character.update.mockResolvedValueOnce({} as never);
    const formData = validCharacterFormData();

    await updateCharacter(formData);

    expect(mockedDb.character.update).toHaveBeenCalledWith({
      where: { id: "char-1" },
      data: {
        name: "Lin",
        publicRole: "Engineer",
        personalityHook: "Fixes first",
        publicBio: "Public bio",
        privateSecret: "Secret",
        hiddenGoal: "Goal",
        speakingStyle: "Direct",
        catchphrase: "Test Tic",
        vulnerability: "Test Weakness",
        taboo: "Test Triggers",
        providerId: "provider-1",
        modelName: "gpt-test"
      }
    });
    expect(mockedRevalidatePath).toHaveBeenCalledWith("/characters");
  });

  it("rejects a missing character id before updating or revalidating", async () => {
    const formData = validCharacterFormData();
    formData.delete("id");

    await expect(updateCharacter(formData)).rejects.toThrow("id is required");

    expectNoCharacterMutation();
  });

  it("rejects a blank required character field before updating or revalidating", async () => {
    const formData = validCharacterFormData();
    formData.set("name", "   ");

    await expect(updateCharacter(formData)).rejects.toThrow("name is required");

    expectNoCharacterMutation();
  });

  it("rejects an invalid model provider before updating or revalidating", async () => {
    const formData = validCharacterFormData();
    formData.set("providerId", "invalid-id");
    
    mockedDb.character.update.mockRejectedValueOnce(new Error("Foreign key constraint failed"));
    
    await expect(updateCharacter(formData)).rejects.toThrow("Foreign key constraint failed");
    expect(mockedRevalidatePath).not.toHaveBeenCalled();
  });

  it("lists seeded episodes by episode number with season context", async () => {
    mockedDb.episode.findMany.mockResolvedValueOnce([]);

    await expect(listEpisodes()).resolves.toEqual([]);

    expect(mockedEnsureSeedData).toHaveBeenCalledOnce();
    expect(mockedDb.episode.findMany).toHaveBeenCalledWith({ orderBy: { number: "asc" }, include: { season: true } });
  });
});

describe("Task 7 scene runner actions", () => {
  it("rejects blank scene input before creating rows", async () => {
    const formData = validSceneFormData();
    formData.set("title", "   ");

    await expect(createAndRunScene(formData)).rejects.toThrow("title is required");

    expect(mockedDb.scene.create).not.toHaveBeenCalled();
    expect(mockedDb.message.create).not.toHaveBeenCalled();
    expect(mockedRevalidatePath).not.toHaveBeenCalled();
  });

  it("rejects a personal interview with multiple participants before creating rows", async () => {
    const formData = validSceneFormData();
    formData.set("type", "PERSONAL_INTERVIEW");

    await expect(createAndRunScene(formData)).rejects.toThrow("PERSONAL_INTERVIEW requires exactly one participant.");

    expect(mockedDb.scene.create).not.toHaveBeenCalled();
    expect(mockedDb.message.create).not.toHaveBeenCalled();
    expect(mockedRevalidatePath).not.toHaveBeenCalled();
  });

  it("rejects a private chat with one participant before creating rows", async () => {
    const formData = validSceneFormData();
    formData.delete("participantIds");
    formData.append("participantIds", "char-a");

    await expect(createAndRunScene(formData)).rejects.toThrow("PRIVATE_CHAT requires at least two participants.");

    expect(mockedDb.scene.create).not.toHaveBeenCalled();
    expect(mockedDb.message.create).not.toHaveBeenCalled();
    expect(mockedRevalidatePath).not.toHaveBeenCalled();
  });

  it("creates a private scene, scopes messages, and filters prior context per character", async () => {
    mockedDb.episode.findFirst.mockResolvedValueOnce(richEpisode as never);
    mockedDb.character.findMany.mockResolvedValueOnce(characters as never);
    mockedDb.scene.create.mockResolvedValueOnce({
      id: "scene-1",
      episodeId: "episode-1",
      type: "PRIVATE_CHAT",
      title: "Quiet corridor",
      objective: "Trade information",
      prompt: "A pressure door seals behind them.",
      status: "running",
      participants: [{ characterId: "char-a" }, { characterId: "char-b" }]
    } as never);
    mockedDb.message.findMany.mockResolvedValueOnce([
      {
        id: "public-message",
        characterId: "char-a",
        content: "The alarm is public.",
        visibility: "PUBLIC",
        scene: { participants: [{ characterId: "char-a" }] }
      },
      {
        id: "private-for-a",
        characterId: "char-a",
        content: "Lin saw the hidden relay.",
        visibility: "PRIVATE_TO_CHARACTER",
        scene: { participants: [{ characterId: "char-a" }] }
      },
      {
        id: "private-for-b",
        characterId: "char-b",
        content: "Mara found the code.",
        visibility: "PRIVATE_TO_CHARACTER",
        scene: { participants: [{ characterId: "char-b" }] }
      }
    ] as never);
    mockedGenerateCharacterResponse
      .mockResolvedValueOnce({ dialogue: "Lin answers.", intention: "Protect leverage.", raw: "raw-lin" })
      .mockResolvedValueOnce({ dialogue: "Mara replies.", intention: "Test Lin.", raw: "raw-mara" });
    mockedDb.message.create.mockResolvedValue({} as never);
    mockedDb.scene.update.mockResolvedValueOnce({} as never);
    mockedDb.timelineEvent.create.mockResolvedValueOnce({} as never);

    await createAndRunScene(validSceneFormData());

    expect(mockedDb.scene.create).toHaveBeenCalledWith({
      data: {
        episodeId: "episode-1",
        type: "PRIVATE_CHAT",
        title: "Quiet corridor",
        objective: "Trade information",
        prompt: "A pressure door seals behind them.",
        status: "running",
        participants: { create: [{ characterId: "char-a" }, { characterId: "char-b" }] }
      },
      include: { participants: true }
    });
    expect(mockedGenerateCharacterResponse).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        modelName: "mock-director",
        prompt: expect.stringContaining("Scene prompt: A pressure door seals behind them."),
        visibleEvents: ["The alarm is public."],
        visiblePrivateSummaries: ["Lin saw the hidden relay."]
      })
    );
    expect(mockedGenerateCharacterResponse).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        modelName: "mock-director",
        prompt: expect.stringContaining("Scene prompt: A pressure door seals behind them."),
        visibleEvents: ["The alarm is public."],
        visiblePrivateSummaries: ["Mara found the code."]
      })
    );
    expect(mockedDb.$transaction).toHaveBeenCalledOnce();
    expect(mockedDb.message.create).toHaveBeenNthCalledWith(1, {
      data: expect.objectContaining({ content: "Lin answers.", visibility: "PRIVATE_TO_SCENE_PARTICIPANTS" })
    });
    expect(mockedDb.message.create).toHaveBeenNthCalledWith(2, {
      data: expect.objectContaining({ content: "Mara replies.", visibility: "PRIVATE_TO_SCENE_PARTICIPANTS" })
    });
    expect(mockedDb.scene.update).toHaveBeenCalledWith({ where: { id: "scene-1" }, data: { status: "complete" } });
    expect(mockedDb.timelineEvent.create).toHaveBeenCalledWith({
      data: {
        episodeId: "episode-1",
        sceneId: "scene-1",
        title: "Quiet corridor",
        description: "Trade information",
        visibility: "PRODUCER_ONLY"
      }
    });
  });

  it("exports only audience-safe episode messages", async () => {
    mockedDb.episode.findFirst.mockResolvedValueOnce({
      title: "Awake in Bay Seven",
      premise: "The crew wakes up with missing time.",
      scenes: [
        {
          title: "Public Meeting",
          type: "PUBLIC_MEETING",
          messages: [
            {
              speakerType: "CHARACTER",
              content: "Fix oxygen before we argue.",
              intention: "Push the group toward repairs.",
              visibility: "PUBLIC",
              character: { name: "Lin", privateSecret: "Hid a spare access card.", hiddenGoal: "Control the generator." }
            },
            {
              speakerType: "SYSTEM",
              content: "Producer diagnostics must stay hidden.",
              intention: "Generation failure recorded for producer review.",
              visibility: "PRODUCER_ONLY",
              character: null
            },
            {
              speakerType: "CHARACTER",
              content: "Private huddle should not export.",
              intention: "Coordinate secretly.",
              visibility: "PRIVATE_TO_SCENE_PARTICIPANTS",
              character: { name: "Mara" }
            }
          ]
        },
        {
          title: "Private Interview",
          type: "PERSONAL_INTERVIEW",
          messages: [
            {
              speakerType: "CHARACTER",
              content: "Public statement from a private scene.",
              intention: "Share only the safe version.",
              visibility: "PUBLIC",
              character: { name: "Mara" }
            },
            {
              speakerType: "CHARACTER",
              content: "Character-only confession should not export.",
              intention: "Reveal hidden motive.",
              visibility: "PRIVATE_TO_CHARACTER",
              character: { name: "Mara" }
            }
          ]
        }
      ]
    } as never);

    const result = await getEpisodeExport();
    const parsed = JSON.parse(result.json);

    expect(result.markdown).toContain("Fix oxygen before we argue.");
    expect(result.json).toContain("Fix oxygen before we argue.");
    expect(parsed.scenes.flatMap((scene: { messages: Array<{ content: string }> }) => scene.messages.map((message) => message.content))).toEqual([
      "Fix oxygen before we argue."
    ]);

    for (const unsafeText of [
      "privateSecret",
      "hiddenGoal",
      "Hid a spare access card.",
      "Control the generator.",
      "Push the group toward repairs.",
      "Intention",
      "Producer diagnostics must stay hidden.",
      "Private huddle should not export.",
      "Private Interview",
      "PERSONAL_INTERVIEW",
      "Public statement from a private scene.",
      "Character-only confession should not export.",
      "PRODUCER_ONLY",
      "PRIVATE_TO_SCENE_PARTICIPANTS",
      "PRIVATE_TO_CHARACTER"
    ]) {
      expect(result.markdown).not.toContain(unsafeText);
      expect(result.json).not.toContain(unsafeText);
    }
  });

  it("exports legacy public-scene messages when visibility is missing or null", async () => {
    mockedDb.episode.findFirst.mockResolvedValueOnce({
      title: "Awake in Bay Seven",
      premise: "The crew wakes up with missing time.",
      scenes: [
        {
          title: "Public Meeting",
          type: "PUBLIC_MEETING",
          messages: [
            {
              speakerType: "CHARACTER",
              content: "Legacy meeting note stays public.",
              intention: "Record pre-visibility data.",
              character: { name: "Lin" }
            },
            {
              speakerType: "CHARACTER",
              content: "Null meeting note stays public.",
              intention: "Record nullable visibility data.",
              visibility: null,
              character: { name: "Mara" }
            }
          ]
        },
        {
          title: "System Broadcast",
          type: "SYSTEM_BROADCAST",
          messages: [
            {
              speakerType: "SYSTEM",
              content: "Legacy broadcast stays public.",
              intention: "Keep audience informed.",
              character: null
            }
          ]
        },
        {
          title: "Private Chat",
          type: "PRIVATE_CHAT",
          messages: [
            {
              speakerType: "CHARACTER",
              content: "Legacy private chat stays hidden.",
              intention: "Coordinate privately.",
              character: { name: "Lin" }
            }
          ]
        }
      ]
    } as never);

    const result = await getEpisodeExport();
    const parsed = JSON.parse(result.json);

    expect(parsed.scenes.flatMap((scene: { messages: Array<{ content: string }> }) => scene.messages.map((message) => message.content))).toEqual([
      "Legacy meeting note stays public.",
      "Null meeting note stays public.",
      "Legacy broadcast stays public."
    ]);
    expect(result.markdown).toContain("Legacy meeting note stays public.");
    expect(result.markdown).toContain("Null meeting note stays public.");
    expect(result.markdown).toContain("Legacy broadcast stays public.");
    expect(result.json).not.toContain("Legacy private chat stays hidden.");
    expect(result.json).not.toContain("Private Chat");
    expect(result.json).not.toContain("Coordinate privately.");
    expect(result.json).not.toContain("Keep audience informed.");
    expect(result.json).not.toContain("Record pre-visibility data.");
  });

  it("lists scene runner data without private character fields", async () => {
    mockedDb.episode.findFirst.mockResolvedValueOnce(richEpisode as never);
    mockedDb.character.findMany.mockResolvedValueOnce([] as never);
    mockedDb.scene.findMany.mockResolvedValueOnce([] as never);

    await expect(listSceneRunnerData()).resolves.toEqual({ episode: richEpisode, characters: [], scenes: [] });

    expect(mockedDb.character.findMany).toHaveBeenCalledWith({
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, publicRole: true, providerId: true, modelName: true, avatarSvg: true }
    });
    expect(mockedDb.scene.findMany).toHaveBeenCalledWith({
      orderBy: { createdAt: "desc" },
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
    });
  });

  it("persists successful outputs and a producer-only failure message atomically when one provider fails", async () => {
    mockedDb.episode.findFirst.mockResolvedValueOnce(richEpisode as never);
    mockedDb.character.findMany.mockResolvedValueOnce(characters as never);
    mockedDb.scene.create.mockResolvedValueOnce({
      id: "scene-1",
      episodeId: "episode-1",
      type: "PRIVATE_CHAT",
      title: "Quiet corridor",
      objective: "Trade information",
      prompt: "A pressure door seals behind them.",
      status: "running",
      participants: [{ characterId: "char-a" }, { characterId: "char-b" }]
    } as never);
    mockedDb.message.findMany.mockResolvedValueOnce([] as never);
    mockedGenerateCharacterResponse
      .mockResolvedValueOnce({ dialogue: "Lin answers.", intention: "Protect leverage.", raw: "raw-lin" })
      .mockRejectedValueOnce(new Error("provider unavailable"));
    mockedDb.message.create.mockResolvedValue({} as never);
    mockedDb.scene.update.mockResolvedValueOnce({} as never);
    mockedDb.timelineEvent.create.mockResolvedValueOnce({} as never);

    await createAndRunScene(validSceneFormData());

    expect(mockedDb.$transaction).toHaveBeenCalledOnce();
    expect(mockedDb.message.create).toHaveBeenNthCalledWith(1, {
      data: expect.objectContaining({
        sceneId: "scene-1",
        characterId: "char-a",
        speakerType: "CHARACTER",
        content: "Lin answers.",
        visibility: "PRIVATE_TO_SCENE_PARTICIPANTS"
      })
    });
    expect(mockedDb.message.create).toHaveBeenNthCalledWith(2, {
      data: expect.objectContaining({
        sceneId: "scene-1",
        characterId: null,
        speakerType: "SYSTEM",
        content: expect.stringContaining("Mara: provider unavailable"),
        visibility: "PRODUCER_ONLY"
      })
    });
    expect(mockedDb.scene.update).toHaveBeenCalledWith({ where: { id: "scene-1" }, data: { status: "failed" } });
    expect(mockedDb.timelineEvent.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        episodeId: "episode-1",
        sceneId: "scene-1",
        title: "Quiet corridor",
        description: expect.stringContaining("Generation failures: Mara: provider unavailable"),
        visibility: "PRODUCER_ONLY"
      })
    });
    expect(mockedRevalidatePath).toHaveBeenCalledWith("/scenes");
    expect(mockedRevalidatePath).toHaveBeenCalledWith("/");
  });
});
