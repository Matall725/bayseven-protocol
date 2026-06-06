import { db } from "@/lib/db";
import { generatePixelAvatar } from "@/lib/avatars";

export interface CharacterSeed {
  name: string;
  publicRole: string;
  personalityHook: string;
  publicBio: string;
  privateSecret: string;
  hiddenGoal: string;
  speakingStyle: string;
  theme: string;
}

const characters: CharacterSeed[] = [
  { name: "林栖", publicRole: "工程?", personalityHook: "过度务实的修理狂", publicBio: "能修就先修，不能修就?", privateSecret: "她怀疑飞船事故与自己上一次维修决定有?", hiddenGoal: "恢复主控权限并隐藏事故责?", speakingStyle: "短句、直接、讨厌空泛讨?", theme: "blue" },
  { name: "沈珂", publicRole: "医生", personalityHook: "温柔但可怕的风险管理?", publicBio: "说话轻柔，但习惯用概率评估生命价?", privateSecret: "她保存了一份未公开的乘员健康异常名?", hiddenGoal: "确保医疗资源只给最可能存活的人?", speakingStyle: "克制、礼貌、用医学术语包裹冷酷判断?", theme: "red" },
  { name: "周砚", publicRole: "安保?", personalityHook: "秩序成瘾?", publicBio: "只要出事就想建立流程、隔离和审讯?", privateSecret: "他在登船前删除过一段安保记?", hiddenGoal: "找出第七舱室相关人员并控制局?", speakingStyle: "命令式、流程化、偶尔压迫感过强?", theme: "gray" },
  { name: "许照", publicRole: "心理评估?", personalityHook: "把所有人都当样本", publicBio: "擅长共情，但像在写实验报?", privateSecret: "他知道本次任务包含心理压力测?", hiddenGoal: "记录群体崩溃过程并保护自己的研究资料?", speakingStyle: "温和、分析型、会把情绪翻译成指标?", theme: "purple" },
  { name: "白榆", publicRole: "生态专?", personalityHook: "温和的末日园?", publicBio: "掌握氧气和食物循环，表面最无害?", privateSecret: "生态舱里有一组未登记生命样本?", hiddenGoal: "维持生态系统，即使需要牺牲个?", speakingStyle: "柔和、自然隐喻多、关键时刻很坚定?", theme: "green" },
  { name: "唐问", publicRole: "档案?", personalityHook: "记忆不可靠的真相?", publicBio: "负责整理日志，但自己的记忆有缺口?", privateSecret: "他曾经进入过第七舱室，但不记得发生了什?", hiddenGoal: "恢复缺失记忆并公开真相?", speakingStyle: "谨慎、执着、经常引用日志编?", theme: "orange" }
];

const mapAreasData = [
  { name: "驾驶舱", icon: "🚀", gridX: 1, gridY: 0 },
  { name: "引擎舱", icon: "⚙️", gridX: 2, gridY: 0 },
  { name: "医疗舱", icon: "🏥", gridX: 0, gridY: 1 },
  { name: "生态舱", icon: "🌿", gridX: 3, gridY: 1 },
  { name: "生活舱", icon: "🍽", gridX: 1, gridY: 1 },
  { name: "工程舱", icon: "🔧", gridX: 2, gridY: 1 },
  { name: "通讯舱", icon: "📡", gridX: 1, gridY: 2 },
  { name: "第七舱室", icon: "🔒", gridX: 2, gridY: 2 }
];

export async function ensureSeedData() {
  return db.$transaction(async (tx) => {
    const existing = await tx.show.findFirst({ include: { seasons: { include: { episodes: true } } } });
    if (existing) return existing;

    const show = await tx.show.create({
      data: {
        name: "第七舱室",
        premise: "六名幸存者在受损飞船中醒来。记录显示船员齐全，但封锁的第七舱室偶尔出现生命体征。",
        tone: "黑色幽默、科幻悬疑、生存真人秀。危机严肃，反应荒诞。",
        hostVoice: "冷面毒舌的观察员，负责整理、吐槽和引导观众怀疑。",
        worldRules: "角色不知道背后模型身份。私聊内容只对参与者可见。主持人不能直接拯救角色。",
        characters: {
          create: characters.map(({ name, publicRole, personalityHook, publicBio, privateSecret, hiddenGoal, speakingStyle, theme }) => ({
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
  });
}
            }
          }
        }
      },
      include: { seasons: { include: { episodes: true } } }
    });
  });
}
