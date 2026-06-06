import { listCharacters, updateCharacter } from "@/app/actions";
import { SelectInput, SubmitButton, TextArea, TextInput } from "@/components/forms";
import { Avatar } from "@/components/Avatar";

export default async function CharactersPage() {
  const characters = await listCharacters();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-semibold">角色</h2>
        <p className="mt-2 text-slate-400">编辑公开身份、秘密、模型供应商和说话风格。</p>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {characters.map((character) => {
          const fieldId = (field: string) => `${character.id}-${field}`;

          return (
            <form key={character.id} action={updateCharacter} className="space-y-3 rounded-lg border border-slate-800 bg-slate-900/70 p-5">
              <input type="hidden" name="id" value={character.id} />
              <div className="flex items-center gap-4 mb-4">
                <Avatar svgData={character.avatarSvg} size={48} />
                <h3 className="text-xl font-semibold text-slate-200">{character.name}</h3>
              </div>
              <div className="space-y-1">
                <label htmlFor={fieldId("name")} className="block text-sm font-medium text-slate-200">
                  姓名
                </label>
                <TextInput id={fieldId("name")} name="name" defaultValue={character.name} />
              </div>
              <div className="space-y-1">
                <label htmlFor={fieldId("publicRole")} className="block text-sm font-medium text-slate-200">
                  公开身份
                </label>
                <TextInput id={fieldId("publicRole")} name="publicRole" defaultValue={character.publicRole} />
              </div>
              <div className="space-y-1">
                <label htmlFor={fieldId("personalityHook")} className="block text-sm font-medium text-slate-200">
                  性格钩子
                </label>
                <TextInput id={fieldId("personalityHook")} name="personalityHook" defaultValue={character.personalityHook} />
              </div>
              <div className="space-y-1">
                <label htmlFor={fieldId("publicBio")} className="block text-sm font-medium text-slate-200">
                  公开简介
                </label>
                <TextArea id={fieldId("publicBio")} name="publicBio" defaultValue={character.publicBio} />
              </div>
              <div className="space-y-1">
                <label htmlFor={fieldId("privateSecret")} className="block text-sm font-medium text-slate-200">
                  私人秘密
                </label>
                <TextArea id={fieldId("privateSecret")} name="privateSecret" defaultValue={character.privateSecret} />
              </div>
              <div className="space-y-1">
                <label htmlFor={fieldId("hiddenGoal")} className="block text-sm font-medium text-slate-200">
                  隐藏目标
                </label>
                <TextArea id={fieldId("hiddenGoal")} name="hiddenGoal" defaultValue={character.hiddenGoal} />
              </div>
              <div className="space-y-1">
                <label htmlFor={fieldId("speakingStyle")} className="block text-sm font-medium text-slate-200">
                  说话风格
                </label>
                <TextArea id={fieldId("speakingStyle")} name="speakingStyle" defaultValue={character.speakingStyle} />
              </div>
              <div className="space-y-1">
                <label htmlFor={fieldId("modelProvider")} className="block text-sm font-medium text-slate-200">
                  模型供应商
                </label>
                <SelectInput id={fieldId("modelProvider")} name="modelProvider" defaultValue={character.modelProvider}>
                  <option value="mock">模拟供应商（mock）</option>
                  <option value="openai-compatible">OpenAI 兼容供应商</option>
                </SelectInput>
              </div>
              <div className="space-y-1">
                <label htmlFor={fieldId("modelName")} className="block text-sm font-medium text-slate-200">
                  模型名称
                </label>
                <TextInput id={fieldId("modelName")} name="modelName" defaultValue={character.modelName} />
              </div>
              <SubmitButton>保存角色</SubmitButton>
            </form>
          );
        })}
      </div>
    </div>
  );
}
