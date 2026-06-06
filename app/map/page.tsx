import { TextInput, SelectInput, SubmitButton } from "@/components/forms";
import { getEpisodeMapStates, updateMapAreaState } from "../actions";

export default async function MapPage() {
  const mapStates = await getEpisodeMapStates();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">地图编辑</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {mapStates.map((area: any) => (
          <div key={area.id} className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
            <h3 className="mb-4 text-lg font-medium">{area.mapArea.name}</h3>
            
            <form action={updateMapAreaState} className="space-y-4">
              <input type="hidden" name="id" value={area.id} />
              
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id={`unlocked-${area.id}`}
                  name="isUnlocked"
                  defaultChecked={area.isUnlocked}
                  className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-teal-500 focus:ring-teal-500"
                />
                <label htmlFor={`unlocked-${area.id}`} className="text-sm font-medium">
                  已解锁
                </label>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <label htmlFor={`status-${area.id}`} className="text-sm font-medium text-slate-400">
                    状态
                  </label>
                  <SelectInput
                    id={`status-${area.id}`}
                    name="status"
                    defaultValue={area.status}
                  >
                    <option value="normal">正常</option>
                    <option value="warning">警告</option>
                    <option value="danger">危险</option>
                    <option value="offline">离线</option>
                  </SelectInput>
                </div>

                <div className="space-y-1">
                  <label htmlFor={`event-${area.id}`} className="text-sm font-medium text-slate-400">
                    当前事件
                  </label>
                  <TextInput
                    id={`event-${area.id}`}
                    name="currentEvent"
                    defaultValue={area.currentEvent || ""}
                    placeholder="无"
                  />
                </div>
              </div>

              <div className="pt-2">
                <SubmitButton>保存修改</SubmitButton>
              </div>
            </form>
          </div>
        ))}

        {mapStates.length === 0 && (
          <div className="col-span-full rounded-lg border border-slate-800 bg-slate-900/50 p-8 text-center text-slate-400">
            没有找到地图区域数据。请确保已生成地图数据。
          </div>
        )}
      </div>
    </div>
  );
}
