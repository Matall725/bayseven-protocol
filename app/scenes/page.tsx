import { createAndRunScene, listSceneRunnerData } from "@/app/actions";
import { SelectInput, SubmitButton, TextArea, TextInput } from "@/components/forms";
import { Avatar } from "@/components/Avatar";

const sceneTypeOptions = [
  ["PUBLIC_MEETING", "公开会议"],
  ["PRIVATE_CHAT", "私聊"],
  ["PERSONAL_INTERVIEW", "个人采访"],
  ["SYSTEM_BROADCAST", "系统广播"]
] as const;

const sceneTypeLabels = Object.fromEntries(sceneTypeOptions);

const statusLabels: Record<string, string> = {
  draft: "草稿",
  running: "运行中",
  complete: "已完成",
  failed: "失败"
};

const visibilityLabels: Record<string, string> = {
  PUBLIC: "公开",
  PRIVATE_TO_SCENE_PARTICIPANTS: "仅场景参与者可见",
  PRIVATE_TO_CHARACTER: "仅该角色可见",
  PRODUCER_ONLY: "仅制作人可见"
};

export default async function ScenesPage() {
  const { characters, scenes } = await listSceneRunnerData();

  return (
    <div className="space-y-8">
      <section>
        <div className="text-sm uppercase tracking-[0.24em] text-teal-300">场景运行器</div>
        <h2 className="mt-2 text-3xl font-semibold">运行角色场景</h2>
      </section>

      <form action={createAndRunScene} className="space-y-5 rounded-lg border border-slate-800 bg-slate-900/70 p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <label className="space-y-2 text-sm text-slate-300">
            <span>类型</span>
            <SelectInput name="type" defaultValue="PUBLIC_MEETING" required>
              {sceneTypeOptions.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </SelectInput>
          </label>
          <label className="space-y-2 text-sm text-slate-300 md:col-span-2">
            <span>标题</span>
            <TextInput name="title" placeholder="场景标题" required />
          </label>
        </div>

        <label className="space-y-2 text-sm text-slate-300">
          <span>目标</span>
          <TextInput name="objective" placeholder="这个场景要推动什么？" required />
        </label>

        <label className="space-y-2 text-sm text-slate-300">
          <span>提示词</span>
          <TextArea name="prompt" placeholder="这个场景里发生了什么？" required />
        </label>

        <fieldset className="space-y-3">
          <legend className="text-sm text-slate-300">参与角色</legend>
          <p className="text-xs text-slate-500">个人采访只能选择 1 人；私聊至少选择 2 人。</p>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {characters.map((character) => (
              <label key={character.id} className="flex items-start gap-3 rounded-md border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm text-slate-200">
                <input type="checkbox" name="participantIds" value={character.id} className="mt-1" />
                <span>
                  <span className="block font-medium text-slate-100">{character.name}</span>
                  <span className="block text-xs text-slate-500">{character.publicRole}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <SubmitButton>运行场景</SubmitButton>
      </form>

      <section className="space-y-4">
        <h3 className="text-2xl font-semibold">已有场景</h3>
        {scenes.length ? (
          scenes.map((scene) => (
            <article key={scene.id} className="rounded-lg border border-slate-800 bg-slate-900/70 p-5">
              <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.18em] text-slate-500">
                <span className="text-teal-300">{sceneTypeLabels[scene.type] ?? scene.type}</span>
                <span>{statusLabels[scene.status] ?? scene.status}</span>
                <span>{scene.participants.map((participant) => participant.character.name).join(" / ")}</span>
              </div>
              <h4 className="mt-2 text-xl font-semibold">{scene.title}</h4>
              <p className="mt-2 text-sm text-slate-400">{scene.objective}</p>
              <div className="mt-4 space-y-3">
                {scene.messages.length ? (
                  scene.messages.map((message) => (
                    <div key={message.id} className="rounded-md bg-slate-950 p-3 text-sm text-slate-200">
                      <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.14em] text-slate-500">
                        {message.character?.avatarSvg && (
                          <Avatar svgData={message.character.avatarSvg} size={20} />
                        )}
                        <span>{message.character?.name ?? message.speakerType}</span>
                        <span>{visibilityLabels[message.visibility] ?? message.visibility}</span>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap">{message.content}</p>
                      {message.intention ? <div className="mt-2 text-xs text-amber-300">意图：{message.intention}</div> : null}
                    </div>
                  ))
                ) : (
                  <div className="rounded-md bg-slate-950 p-3 text-sm text-slate-500">暂无消息。</div>
                )}
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-5 text-sm text-slate-400">暂无场景。</div>
        )}
      </section>
    </div>
  );
}
