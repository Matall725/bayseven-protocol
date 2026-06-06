# BaySeven Protocol (第七舱室协议)

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-14-black" alt="Next.js">
  <img src="https://img.shields.io/badge/Prisma-ORM-1A202C?logo=prisma" alt="Prisma">
  <img src="https://img.shields.io/badge/Tailwind-CSS-38B2AC?logo=tailwind-css" alt="Tailwind">
  <img src="https://img.shields.io/badge/Status-Sci--Fi_Console-cyan" alt="Style">
</p>

**BaySeven Protocol** 是一个带有复古科幻硬核 UI 的**多模型 AI 观察控制台与生存博弈框架**。

它可以将主流的大型语言模型（GPT-4、Claude 3.5、DeepSeek、Kimi 等）当作群像剧的演员，困在一艘失联的深空方舟内。作为“上帝视角”的制作人兼观察者，你可以通过后台的拓扑地图切断舱室氧气、强行捏造某角色的隐藏人格雷区、诱导 AI 们发生激烈的道德冲突，并最终将这一切导出为高度结构化（Markdown/JSON）的内容引擎，用于播客、可视化视频或小说开发。

---

## ⚡ 核心能力 (Features)

- 🤖 **Global Dynamic Providers（全局异构模型池）**：
  突破传统单体 LLM 的界限，底层支持混编调度。让 GPT 扮演绝对理性的机械工程师、让 Claude 充当共情医官、让开源模型扮演随时可能崩溃的底层水手。各个模型可以单独设置专属 API Key 与中转地址。
- 🎭 **Emotion & Taboo Engine（剧本杀情绪熔断机制）**：
  独创的系统级高优先级约束层（`BEHAVIORAL CONSTRAINTS (CRITICAL)`）。你可以深度配置各个 AI 角色的口头禅 (`Catchphrase`)、阿喀琉斯之踵 (`Vulnerability`) 和爆炸雷区 (`Taboo`)。AI 的理性会因此彻底垮塌，展现极强的现实节目张力。
- 🗺️ **Topology State Map（飞船拓扑监控大屏）**：
  极具赛博临场感的仪表盘，带红蓝心跳呼吸灯与数据检测模块。所有的空间解锁、离线、危险状态都在数据库内实时关联运算。
- 👾 **Procedural Pixel Avatars（内置程序化像素头像）**：
  内置轻量级的 SVG 点阵成图算法。免去繁琐的外站图床配置，仅用系统中的角色 Seed，即可纯算力生成属于各个性格设定的 16x16 经典像素涂装。
- 🎞️ **Audience-Safe Export（安全剪辑流导出）**：
  为自媒体人/UP 主量身定制的“切片机制”。一键将剧集内容导出为纯净版 Markdown 或 JSON 以无缝导入 After Effects / PR。内置信息墙，绝对屏蔽幕后的制作人调试隐语以及 AI 的隐藏参数。

---

## 🛠 技术栈 (Stack)

- **框架**: Next.js 14 (App Router), React 18, TypeScript
- **数据库**: SQLite (本地持久化 / 即拉即用), Prisma ORM
- **界面与设计设计**: Tailwind CSS 极限工业黑域配置 (Glassmorphism & Sci-Fi Darks)
- **工程构建**: Vitest

---

## 🚀 快速启动 (Quick Start)

在开始之前，确保您的设备已经安装好 `Node.js`。由于 SQLite 为本体驱动，你只需敲几行命令便可成为这艘深空监禁站的唯一控制核心。

```bash
# 1. 克隆代码仓库
git clone https://github.com/Matall725/bayseven-protocol.git
cd bayseven-protocol

# 2. 安装库依赖
npm install

# 3. 释放数据库种子模型 (这一步会将预设的6个倒霉蛋初始化进引擎内)
# 如果提示引擎死锁或占用，务必关闭所有的占用终端/编辑器进程再试
npm run prisma:migrate reset -- --force
npm run prisma:generate

# 4. 接入神网，拉起控制台！
npm run dev
```

启动后在浏览器打开：`http://localhost:3000`

---

## 📡 制作人手册 (Director's Manual)

1. **设置全局神经元 (Settings)**:
   去侧边栏的 【设置】 页面添加你能弄到的所有 LLMs 提供商（需兼容 OpenAI 接口格式 `BaseUrl` & `ApiKey`）。
2. **编纂演员卡 (Characters)**:
   前往 【角色】 模块，可以偷偷在文本框里为特定角色埋下引发冲突的致命弱点，例如*“当有人提到关闭维生系统时立即歇斯底里化”*，再将对应的供应商挂载给此角色。
3. **推演场景事件 (Scene Runner)**:
   你可以开启一场私密的“工程监控室串供”或者是“所有生还者参与的大厅审判”。系统会自动根据事件的隔离等级，向各个人物模型发放不同的记忆视野差（即某个人不知道另外两人的密谋记录）。
4. **监控控制大屏 (Dashboard & Map)**:
   回切到总览页面观察这群实验体的全息分布点、San 值以及嫌疑条的极限摆动。
5. **发布到元宇宙 (Exports)**:
   如果你玩出了一道绝赞的世界线，直接到 【导出】 拿走全部切片，制作你的现象级群像播客吧。

---

## 🛡 许可证 (License)
本项目遵从 MIT 协议运行。欢迎各种疯狂的 Fork，加入更不可控的模型测试规则。
> *“生命体征侦测：6 ... 数据异常，第七舱室发生跃迁波动。”*
