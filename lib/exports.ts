type ExportMessage = {
  speaker: string;
  content: string;
};

type ExportScene = {
  title: string;
  type: string;
  messages: ExportMessage[];
};

const sceneTypeLabels: Record<string, string> = {
  PUBLIC_MEETING: "公开会议",
  PRIVATE_CHAT: "私聊",
  PERSONAL_INTERVIEW: "个人采访",
  SYSTEM_BROADCAST: "系统广播"
};

export type EpisodeExport = {
  title: string;
  premise: string;
  scenes: ExportScene[];
};

export function buildEpisodeMarkdown(input: EpisodeExport) {
  const scenes = input.scenes
    .map((scene) => {
      const messages = scene.messages
        .map((message) => `**${message.speaker}:** ${message.content}`)
        .join("\n\n");

      return `## ${scene.title}\n\n类型：${sceneTypeLabels[scene.type] ?? scene.type}${messages ? `\n\n${messages}` : ""}`;
    })
    .join("\n\n");

  return `# ${input.title}\n\n${input.premise}${scenes ? `\n\n${scenes}` : ""}\n`;
}
