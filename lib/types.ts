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
    catchphrase: string;
    vulnerability: string;
    taboo: string;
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
