"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { buildEpisodeMarkdown, type EpisodeExport } from "@/lib/exports";
import { buildCharacterPrompt } from "@/lib/prompt";
import { generateCharacterResponse, type CharacterResponseProvider } from "@/lib/providers";
import { ensureSeedData } from "@/lib/seed";
import { sceneTypes, type SceneType, type VisibilityType } from "@/lib/types";
import { filterVisibleMessages } from "@/lib/visibility";

const characterRequiredFields = [
  "id",
  "name",
  "publicRole",
  "personalityHook",
  "publicBio",
  "privateSecret",
  "hiddenGoal",
  "speakingStyle",
  "catchphrase",
  "vulnerability",
  "taboo",
  "modelName"
] as const;

const sceneRequiredFields = ["title", "objective", "prompt"] as const;
const resourceFields = ["oxygen", "energy", "food", "medical"] as const;

function requireCharacterString(formData: FormData, field: (typeof characterRequiredFields)[number]) {
  const value = formData.get(field);

  if (value === null) {
    throw new Error(`${field} is required`);
  }

  if (typeof value !== "string") {
    throw new Error(`${field} must be a string`);
  }

  const trimmedValue = value.trim();

  if (!trimmedValue) {
    throw new Error(`${field} is required`);
  }

  return trimmedValue;
}

function requireSceneString(formData: FormData, field: (typeof sceneRequiredFields)[number]) {
  const value = formData.get(field);

  if (value === null) {
    throw new Error(`${field} is required`);
  }

  if (typeof value !== "string") {
    throw new Error(`${field} must be a string`);
  }

  const trimmedValue = value.trim();

  if (!trimmedValue) {
    throw new Error(`${field} is required`);
  }

  return trimmedValue;
}

function requireSceneType(formData: FormData): SceneType {
  const value = formData.get("type");

  if (typeof value !== "string" || !sceneTypes.includes(value as SceneType)) {
    throw new Error("type must be PUBLIC_MEETING, PRIVATE_CHAT, PERSONAL_INTERVIEW, or SYSTEM_BROADCAST");
  }

  return value as SceneType;
}

function requireResourceNumber(formData: FormData, field: (typeof resourceFields)[number]) {
  const value = formData.get(field);

  if (typeof value !== "string") {
    throw new Error(`${field} must be a number`);
  }

  const numberValue = Number(value);

  if (!Number.isFinite(numberValue) || numberValue < 0 || numberValue > 100) {
    throw new Error(`${field} must be a finite number from 0 to 100`);
  }

  return Math.round(numberValue);
}

function requireResourceNotes(formData: FormData) {
  const value = formData.get("notes");

  if (typeof value !== "string") {
    throw new Error("notes must be a string");
  }

  return value;
}

function requireParticipantIds(formData: FormData) {
  const participantIds = formData.getAll("participantIds").map((value) => {
    if (typeof value !== "string") {
      throw new Error("participantIds must be strings");
    }

    const trimmedValue = value.trim();

    if (!trimmedValue) {
      throw new Error("participantIds must be nonempty strings");
    }

    return trimmedValue;
  });

  if (participantIds.length === 0) {
    throw new Error("Choose at least one participant.");
  }

  return [...new Set(participantIds)];
}

function validateSceneParticipants(type: SceneType, participantCount: number) {
  if (type === "PERSONAL_INTERVIEW" && participantCount !== 1) {
    throw new Error("PERSONAL_INTERVIEW requires exactly one participant.");
  }

  if (type === "PRIVATE_CHAT" && participantCount < 2) {
    throw new Error("PRIVATE_CHAT requires at least two participants.");
  }
}

function visibilityForScene(type: SceneType) {
  if (type === "PUBLIC_MEETING" || type === "SYSTEM_BROADCAST") {
    return "PUBLIC";
  }

  if (type === "PERSONAL_INTERVIEW") {
    return "PRIVATE_TO_CHARACTER";
  }

  return "PRIVATE_TO_SCENE_PARTICIPANTS";
}

function isAudienceSafeExportMessage(sceneType: string, visibility?: string | null) {
  if (visibility === "PUBLIC") {
    return true;
  }

  return !visibility && (sceneType === "PUBLIC_MEETING" || sceneType === "SYSTEM_BROADCAST");
}

export async function seedShow() {
  await ensureSeedData();
  revalidatePath("/");
}

export async function getActiveEpisode() {
  await ensureSeedData();
  return db.episode.findFirst({
    orderBy: { number: "asc" },
    select: {
      title: true,
      id: true,
      premise: true,
      season: { select: { show: { select: { name: true, premise: true } } } },
      resourceState: { select: { id: true, oxygen: true, energy: true, food: true, medical: true, notes: true } },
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
      scenes: { orderBy: { createdAt: "desc" }, take: 5, select: { id: true, title: true } },
      timelineEvents: { orderBy: { createdAt: "desc" }, take: 8, select: { id: true, title: true } }
    }
  });
}

export async function listCharacters() {
  await ensureSeedData();
  return db.character.findMany({ orderBy: { createdAt: "asc" } });
}

export async function updateCharacter(formData: FormData) {
  const character = Object.fromEntries(characterRequiredFields.map((field) => [field, requireCharacterString(formData, field)])) as Record<
    (typeof characterRequiredFields)[number],
    string
  >;

  const providerIdRaw = formData.get("providerId");
  const providerId = (!providerIdRaw || providerIdRaw === "null") ? null : String(providerIdRaw);

  await db.character.update({
    where: { id: character.id },
    data: {
      name: character.name,
      publicRole: character.publicRole,
      personalityHook: character.personalityHook,
      publicBio: character.publicBio,
      privateSecret: character.privateSecret,
      hiddenGoal: character.hiddenGoal,
      speakingStyle: character.speakingStyle,
      catchphrase: character.catchphrase,
      vulnerability: character.vulnerability,
      taboo: character.taboo,
      providerId,
      modelName: character.modelName
    }
  });

  revalidatePath("/characters");
}

export async function listEpisodes() {
  await ensureSeedData();
  return db.episode.findMany({ orderBy: { number: "asc" }, include: { season: true } });
}

export async function listSceneRunnerData() {
  await ensureSeedData();
  const [episode, characters, scenes] = await Promise.all([
    getActiveEpisode(),
    db.character.findMany({
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, publicRole: true, providerId: true, modelName: true, avatarSvg: true }
    }),
    db.scene.findMany({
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
    })
  ]);

  return { episode, characters, scenes };
}

export async function createAndRunScene(formData: FormData) {
  const type = requireSceneType(formData);
  const title = requireSceneString(formData, "title");
  const objective = requireSceneString(formData, "objective");
  const prompt = requireSceneString(formData, "prompt");
  const participantIds = requireParticipantIds(formData);
  validateSceneParticipants(type, participantIds.length);

  await ensureSeedData();

  const episode = await db.episode.findFirst({
    orderBy: { number: "asc" },
    include: {
      season: { include: { show: true } },
      resourceState: true
    }
  });

  if (!episode?.resourceState) {
    throw new Error("No active episode is available.");
  }

  const characters = await db.character.findMany({ 
    where: { id: { in: participantIds } }, 
    orderBy: { createdAt: "asc" },
    include: { provider: true }
  });

  if (characters.length !== participantIds.length) {
    throw new Error("All participants must be existing characters.");
  }

  const orderedCharacters = participantIds.map((characterId) => characters.find((character) => character.id === characterId)!);
  const scene = await db.scene.create({
    data: {
      episodeId: episode.id,
      type,
      title,
      objective,
      prompt,
      status: "running",
      participants: { create: participantIds.map((characterId) => ({ characterId })) }
    },
    include: { participants: true }
  });

  try {
    const priorMessages = await db.message.findMany({
      where: { scene: { episodeId: episode.id, id: { not: scene.id } } },
      include: { scene: { include: { participants: true } } },
      orderBy: { createdAt: "asc" }
    });
    const messageVisibility = visibilityForScene(type);
    const failures: string[] = [];
    const generatedMessages: Array<Parameters<typeof db.message.create>[0]["data"]> = [];

    for (const character of orderedCharacters) {
      const visibleMessages = filterVisibleMessages(
        priorMessages.map((message) => ({ ...message, visibility: message.visibility as VisibilityType })),
        character.id
      );
      const promptInput = {
        show: episode.season.show,
        character,
        episode,
        resources: episode.resourceState,
        visibleEvents: visibleMessages.filter((message) => message.visibility === "PUBLIC").map((message) => message.content),
        visiblePrivateSummaries: visibleMessages.filter((message) => message.visibility !== "PUBLIC").map((message) => message.content),
        relationshipNotes: [],
        scene: { type, title, objective, prompt },
        providerDetails: character.provider
          ? { baseUrl: character.provider.baseUrl, apiKey: character.provider.apiKey }
          : null,
        modelName: character.modelName
      };

      const characterPrompt = buildCharacterPrompt(promptInput);

      try {
        const response = await generateCharacterResponse({ ...promptInput, prompt: characterPrompt, modelName: character.modelName });
        generatedMessages.push({
          sceneId: scene.id,
          characterId: character.id,
          speakerType: "CHARACTER",
          content: response.dialogue,
          intention: response.intention,
          visibility: messageVisibility
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        failures.push(`${character.name}: ${message}`);
      }
    }

    if (failures.length > 0) {
      generatedMessages.push({
        sceneId: scene.id,
        characterId: null,
        speakerType: "SYSTEM",
        content: `Scene generation failed for ${failures.length} participant(s): ${failures.join("; ")}`,
        intention: "Generation failure recorded for producer review.",
        visibility: "PRODUCER_ONLY"
      });
    }

    await db.$transaction(async (tx) => {
      for (const messageData of generatedMessages) {
        await tx.message.create({ data: messageData });
      }

      await tx.scene.update({ where: { id: scene.id }, data: { status: failures.length > 0 ? "failed" : "complete" } });
      await tx.timelineEvent.create({
        data: {
          episodeId: episode.id,
          sceneId: scene.id,
          title,
          description: failures.length > 0 ? `${objective}\n\nGeneration failures: ${failures.join("; ")}` : objective,
          visibility: type === "PUBLIC_MEETING" || type === "SYSTEM_BROADCAST" ? "PUBLIC" : "PRODUCER_ONLY"
        }
      });
    });

    revalidatePath("/scenes");
    revalidatePath("/");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    try {
      await db.scene.update({ where: { id: scene.id }, data: { status: "failed" } });
      await db.message.create({
        data: {
          sceneId: scene.id,
          characterId: null,
          speakerType: "SYSTEM",
          content: `Scene generation failed: ${message}`,
          intention: "Generation failure recorded for producer review.",
          visibility: "PRODUCER_ONLY"
        }
      });
    } catch {
      // Best-effort failure recording should not hide the original error.
    }

    throw new Error(`Scene generation failed after scene creation: ${message}`);
  }
}

export async function listTimeline() {
  await ensureSeedData();
  const episode = await db.episode.findFirst({ orderBy: { number: "asc" }, select: { id: true } });

  if (!episode) {
    return [];
  }

  return db.timelineEvent.findMany({ where: { episodeId: episode.id }, orderBy: { createdAt: "desc" } });
}

export async function updateResources(formData: FormData) {
  const resources = Object.fromEntries(resourceFields.map((field) => [field, requireResourceNumber(formData, field)])) as Record<
    (typeof resourceFields)[number],
    number
  >;
  const notes = requireResourceNotes(formData);

  await ensureSeedData();
  const episode = await db.episode.findFirst({ orderBy: { number: "asc" }, select: { resourceState: { select: { id: true } } } });

  if (!episode?.resourceState) {
    throw new Error("No active resource state is available.");
  }

  await db.resourceState.update({
    where: { id: episode.resourceState.id },
    data: { ...resources, notes }
  });

  revalidatePath("/state");
  revalidatePath("/");
}

export async function getEpisodeMapStates() {
  await ensureSeedData();
  const episode = await getActiveEpisode();
  if (!episode) return [];
  
  return db.mapAreaState.findMany({
    where: { episodeId: episode.id },
    include: { mapArea: true },
  });
}

export async function updateMapAreaState(formData: FormData) {
  const id = formData.get("id");
  if (typeof id !== "string") throw new Error("id is required");
  
  const statusRaw = formData.get("status");
  if (typeof statusRaw !== "string") throw new Error("status is required");
  const validStatuses = ['normal', 'warning', 'danger', 'offline'] as const;
  if (!validStatuses.includes(statusRaw as any)) {
    throw new Error("status must be normal, warning, danger, or offline");
  }
  const status = statusRaw as typeof validStatuses[number];
  
  const isUnlockedRaw = formData.get("isUnlocked");
  const isUnlocked = isUnlockedRaw === "true";
  
  const currentEvent = formData.get("currentEvent");
  const currentEventStr = typeof currentEvent === "string" ? currentEvent : undefined;

  await db.mapAreaState.update({
    where: { id },
    data: {
      status,
      isUnlocked,
      currentEvent: currentEventStr,
    }
  });

  revalidatePath("/map");
  revalidatePath("/");
}

export async function listProviders() {
  await ensureSeedData();
  const episode = await getActiveEpisode();
  if(!episode) return [];
  // Grab the show id dynamically via active episode
  const activeShow = await db.show.findFirst();
  if(!activeShow) return [];
  
  return db.provider.findMany({ where: { showId: activeShow.id }, orderBy: { createdAt: "desc" }});
}

export async function createProvider(formData: FormData) {
  const activeShow = await db.show.findFirst();
  if(!activeShow) throw new Error("No active show found.");
  
  const name = String(formData.get("name"));
  const baseUrl = String(formData.get("baseUrl"));
  const apiKey = String(formData.get("apiKey"));
  
  await db.provider.create({
    data: { showId: activeShow.id, name, baseUrl, apiKey }
  });
  revalidatePath("/settings");
}

export async function deleteProvider(formData: FormData) {
  const id = String(formData.get("id"));
  await db.provider.delete({ where: { id } });
  revalidatePath("/settings");
}

export async function getEpisodeExport() {
  await ensureSeedData();
  const episode = await db.episode.findFirst({
    orderBy: { number: "asc" },
    select: {
      title: true,
      premise: true,
      scenes: {
        orderBy: { createdAt: "asc" },
        select: {
          title: true,
          type: true,
          messages: {
            orderBy: { createdAt: "asc" },
            select: {
          speakerType: true,
          content: true,
          visibility: true,
          character: { select: { name: true } }
            }
          }
        }
      }
    }
  });

  if (!episode) {
    return { markdown: "", json: "{}" };
  }

  const data: EpisodeExport = {
    title: episode.title,
    premise: episode.premise,
    scenes: episode.scenes
      .filter((scene) => scene.type === "PUBLIC_MEETING" || scene.type === "SYSTEM_BROADCAST")
      .map((scene) => ({
        title: scene.title,
        type: scene.type,
        messages: scene.messages
          .filter((message) => isAudienceSafeExportMessage(scene.type, message.visibility))
          .map((message) => ({
            speaker: message.character?.name ?? message.speakerType,
            content: message.content
          }))
      }))
  };

  return { markdown: buildEpisodeMarkdown(data), json: JSON.stringify(data, null, 2) };
}
