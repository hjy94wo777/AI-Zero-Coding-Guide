# 《AI时代编程指南》第一季：从零开一家线上咖啡店 — 完整大纲与协作手册

> **文档用途**：本文件既是第一季的**完整分集教学大纲**，也是**多 Agent / 跨会话无缝交接的唯一事实来源（Single Source of Truth）**。任何新接手的 Agent 或协作者只需阅读本文档，即可明确项目定位、技术约束、当前进度以及下一集的执行标准。

---

## 一、 项目核心定位与教学原则（Agent 必读）

1. **项目名称**：《AI时代编程指南》—— 第一季《从零开一家线上咖啡店》
2. **目标受众**：零基础 / 转行新手（没写过代码，希望在 AI 辅助下快速做出可上线的真实项目，同时建立工程与底层认知）。
3. **核心教学观（铁律）**：
   - **语法交给 AI 演示，人聚焦“需求拆解 + 代码结构 + 系统流转”**。
   - **不过分强调逐行阅读代码**，基础语法了解概念即可；重点教观众看懂“有哪些文件夹/模块、它们各自扮演什么角色、数据怎么从前端流到后端和数据库、出问题怎么把报错喂给 AI 排查”。
4. **交付形态**：视频连载（B站 / YouTube）+ 配套 GitHub 开源仓库（每集独立目录，含可运行代码 + 图文笔记 + 核心 Prompt 模板）。
5. **第一季业务闭环（MVP）**：
   - 顾客端：登录（App/Web）→ 浏览咖啡菜单（含冷热/甜度规格）→ 加入购物车 → 模拟下单生成取餐码 → 查看订单状态。
   - 店长端：店长账号登录 → 查看实时订单列表 → 更新制作状态（待制作 → 制作中 → 待取餐 → 已完成）→ 简易商品上下架。
6. **技术栈演进路线**：
   - **前端**：`HTML + CSS + JS`（单文件认知）→ `React + Vite`（现代组件化工程）
   - **后端**：`Python (FastAPI)`
   - **数据库**：`PostgreSQL 16`（本地开发与线上生产全程统一，一步到位，避免中途换库；同时为后续 AI 扩展 `pgvector` 做好铺垫）
   - **部署**：双阶段演进 —— 先 **裸机 Linux + Nginx + systemd** 体验真实运维痛点，再用 **Docker + Docker Compose** 容器化重构，对比凸显容器价值。
7. **CS 基础知识穿插原则**：
   - **痛点触发式（Just-in-Time）**：不单独开枯燥理论课，只在开发、联调、部署遇到真实需求或报错时，用 3~5 分钟讲清底层原理（如 CORS、HTTP、JWT、DNS、端口、Linux 进程/权限、容器隔离）。

---

## 二、 仓库目录规范与 Agent 交接协议

### 1. 推荐仓库目录结构
```text
AI时代编程指南/
├── Season1-从零开一家线上咖啡店-大纲规划.md   # 本文件（总控大纲与进度表）
├── docs/                                   # 全局架构图、术语表、通用 Prompt 模板库
├── scripts/                                # 隔离工具链激活脚本（use-env.sh）
├── video-studio/                           # 第一季通用 AI 自动化视频工厂（Remotion + TTS + Playwright）
│   ├── README.md                           # 视频工厂完整操作手册
│   ├── scripts/                            # tts_generate.py / pronunciation.json / record_demos.mjs
│   └── src/                                # 暖咖啡馆视觉组件库与分集 storyboard/manifest
└── episodes/                               # 按集拆分的独立代码与笔记目录
    ├── ep01-workspace-setup/
    │   ├── README.md                       # 本集图文笔记（需求、Prompt、结构讲解、CS小课堂、踩坑记录）
    │   └── script.md                       # （可选）视频口播/分镜脚本
    ├── ep02-static-menu/
    │   ├── README.md
    │   └── src/                            # 本集可直接运行的完整代码快照
    └── ...
```

### 2. 单集完成标准（Definition of Done）
一集被标记为 `[x] 已完成` 前，必须同时满足：
- [ ] `episodes/epXX-xxx/README.md` 已生成，包含：**本集业务目标、给 AI 的核心 Prompt 示范、目录/代码结构拆解（不抠逐行语法）、CS 知识点 3 分钟图解、常见报错排错指南**。
- [ ] 对应可运行代码快照已放入 `episodes/epXX-xxx/` 并经过本地实际运行验证（非纯伪代码）。
- [ ] 更新本文件**第三节「总进度看板」**与**第四节对应集数的状态标签**，并在交接日志中补充变更说明。

### 3. 新 Agent 接手执行步骤
1. 先查看下方**「三、总进度看板」**，找到第一个状态为 `未开始` 或 `进行中` 的集数。
2. 阅读上一集目录中的 `README.md` 与代码结构，确保代码风格、API 路径、数据字段与前文保持严格连贯。
3. 严格遵守**第一节教学原则**（聚焦需求、结构与流转，避免写成传统语法手册）。
4. 完成产出并验证后，**务必更新本文件的进度勾选与交接日志**。

### 4. AI 自动化视频制作规范（方案 A：Remotion + TTS + Playwright）
- **工程目录**：统一放在根目录 `video-studio/`（操作手册见 `video-studio/README.md`），不污染 `episodes/` 教学代码。
- **已安装 Agent Skills**：`remotion-dev/skills`（14 个官方 Remotion 编程视频 Skill）与 `openai/skills`（`playwright` 浏览器自动化录屏 Skill）。
- **核心原则（音频驱动时间轴）**：先生成每镜口播 `.mp3` → 自动计算精确帧数写入 `manifest.json` → Remotion 按帧数驱动画面与字幕，彻底避免音画错位。
- **单集 5 步制片流程**：
  1. **分镜结构化**：将 `episodes/epXX-xxx/script.md` 拆解为 20~30 个短镜头，写入 `video-studio/src/episodes/epXX/storyboard.json`。
  2. **AI 配音与时间轴**：运行 `python video-studio/scripts/tts_generate.py --episode epXX`（使用 `edge-tts` + `pronunciation.json` 术语读音修正表，支持后续切换 Fish Audio / MiniMax 等克隆音色）。
  3. **真机演示录屏**：对需展示真实网页交互/响应式的镜头，运行 `node video-studio/scripts/record_demos.mjs --episode epXX` 自动录制 1080p 素材。
  4. **可视化抽检**：在 `video-studio/` 运行 `npm run studio` 拖动时间轴微调高亮行与节奏。
  5. **一键导出成片**：运行 `npm run render:epXX` 导出 MP4，并可用 `remotion still` 同步导出 B站/YouTube 封面图。

---

## 三、 第一季总进度看板

> 状态说明：`[ ] 未开始` ｜ `[-] 进行中` ｜ `[x] 已完成`

| 阶段 | 集数 | 标题 | 建议目录名 | 状态 | 完成日期 | 备注/交接人 |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| 阶段 1：零环境极速开张 | EP01 | 零环境 5 分钟开张！用 AI 做出第一张线上咖啡菜单（HTML/CSS） | `episodes/ep01-static-menu` | `[x] 已完成` | 2026-12-06 | 零安装，含 index.html + style.css + 笔记与脚本 |
| 阶段 1：零环境极速开张 | EP02 | 让菜单活起来：选冷热甜度与本地购物车（JS） | `episodes/ep02-interactive-cart` | `[x] 已完成` | 2026-12-06 | 含 25 行极简 JS 案例 + 完整规格弹窗/购物车交互版 |
| 阶段 2：工程化与现代店面 | EP03 | 告别单文件与改崩焦虑：搭建工作台与 Git 存档机 | `episodes/ep03-workspace-git` | `[x] 已完成` | 2026-12-06 | 原 EP01 迁移复用，含体检脚本与 Git 存档 |
| 阶段 2：工程化与现代店面 | EP04 | 单文件改不动了？用 React 重构咖啡店 | `episodes/ep04-react-refactor` | `[x] 已完成` | 2026-12-07 | 含 30 行极简 React 对比 + 完整乐高组件化工程，构建实测通过 |
| 阶段 2：现代店面 | EP05 | 完整前端流转：登录页、下单页与店长端 UI | `episodes/ep05-react-pages` | `[x] 已完成` | 2026-12-10 | 含 01-mini-router 与 02-coffee-react（4页面 + Mock api.js），构建通过 |
| 阶段 3：后厨与账本 | EP06 | 给咖啡店请个后厨：FastAPI 跑通第一个接口 | `episodes/ep06-fastapi-hello` | `[x] 已完成` | 2026-12-11 | 含 01-mini-fastapi 与 02-fullstack-menu（CORS + 真实 fetch 联调），全部实测通过 |
| 阶段 3：后厨与账本 | EP07 | 把订单记进账本：PostgreSQL 实现下单与取餐码 | `episodes/ep07-postgres-orders` | `[x] 已完成` | 2026-12-12 | 含 01-mini-postgres 与 02-fullstack-orders（PG16 + SQLAlchemy + psycopg），全链路实测通过 |
| 阶段 3：后厨与账本 | EP08 | 谁点了这杯咖啡？用户登录与角色鉴权 | `episodes/ep08-auth-jwt` | `[x] 已完成` | 2026-12-12 | 含 01-mini-jwt 与 02-fullstack-auth（PG16 users表 + bcrypt + JWT + 401/403），实测通过 |
| 阶段 3：后厨与账本 | EP09 | 店长后台闭环：接单、改状态与商品上下架 | `episodes/ep09-admin-dashboard` | `[x] 已完成` | 2026-12-12 | 本地全栈 MVP 100% 闭环（routers/admin.py + 零 Mock + 短轮询），全量实测通过 |
| 阶段 4：裸机开业 | EP10 | 买台云主机当门店：初识 Linux 与远程连接 | `episodes/ep10-linux-basics` | `[x] 已完成` | 2026-12-12 | 含开荒清单、Ubuntu 初始化脚本（语法校验通过）、10 命令速查与教程脚本 |
| 阶段 4：裸机开业 | EP11 | 让后厨 24 小时待命：部署后端与 PostgreSQL | `episodes/ep11-backend-deploy` | `[ ] 未开始` | - | - |
| 阶段 4：裸机开业 | EP12 | 请来前台迎宾：Nginx 托管前端与反向代理 | `episodes/ep12-nginx-proxy` | `[ ] 未开始` | - | - |
| 阶段 4：裸机开业 | EP13 | 挂招牌与上安全锁：域名、HTTPS 与公网排错 | `episodes/ep13-domain-https` | `[ ] 未开始` | - | - |
| 阶段 5：容器化连锁 | EP14 | 告别“在我电脑上能跑”：打包 Docker 镜像 | `episodes/ep14-docker-images` | `[ ] 未开始` | - | - |
| 阶段 5：容器化连锁 | EP15 | 一键开分店：Docker Compose 编排全栈服务 | `episodes/ep15-docker-compose` | `[ ] 未开始` | - | - |
| 阶段 6：结业复盘 | EP16 | 全链路架构复盘 & 第二季方向预告 | `episodes/ep16-season1-wrapup` | `[ ] 未开始` | - | - |

---

## 四、 分集详细规划

---

### 阶段 1：零环境极速开张（前端三件套直出页面）

#### EP01：零环境 5 分钟开张！用 AI 做出第一张线上咖啡菜单（HTML + CSS）
- **完成状态**：`[x] 已完成`（2026-12-06）
- **对应目录**：`episodes/ep01-static-menu`
- **业务目标**：
  - **无需安装任何环境**（无需命令行、无需 Node/Python/Git），直接让 AI 生成代码、双击 `index.html` 在浏览器中看到一家“看起来像模像样”的精品咖啡店首页。
  - 页面包含：店招 Banner、咖啡分类标签、6 款精品咖啡卡片（图标/封面、名称、风味简介、价格）、手机端与电脑端自适应排版。
  - 先给新手建立极强正反馈，明确 AI 时代定位：**语法交给 AI，人负责提清晰需求和把控结构**。
- **代码结构与产出**：
  - `index.html`（骨架：页面有什么内容）+ `style.css`（皮肤：颜色、排版、字体、圆角）。
  - 重点看清“结构与样式分离”的文件组织，不背 HTML/CSS 标签。
- **AI 提示词要点**：
  - 如何描述视觉风格（如“暖色调精品手冲咖啡馆风格、卡片网格布局、移动端优先”）。
  - 如何让 AI 拆分 `index.html` 和 `style.css`，而不是全塞在一个文件里。
  - 如何做局部微调（“把卡片圆角改大、主色调换成焦糖棕、不要改动现有布局结构”）。
- **穿插的 CS 知识点（极轻量）**：
  - **浏览器直觉**：双击纯文本文件（HTML/CSS）为什么能变成漂亮网页？顺手认识浏览器右键“检查”（DevTools），以后方便指着页面让 AI 改细节。

#### EP02：让菜单活起来：选冷热甜度与本地购物车（JavaScript）
- **完成状态**：`[x] 已完成`（2026-12-06）
- **对应目录**：`episodes/ep02-interactive-cart`
- **业务目标**：
  - 依然**零环境**，在 EP01 基础上加入交互：点击任意咖啡可弹窗选择规格（冰/热、标准糖/半糖/无糖、中杯/大杯）并动态变化价格。
  - 点击“加入购物车”更新右下角购物车数量与总价，支持增减数量与清空。
  - 故意暴露两个真实痛点：① 刷新网页购物车清空；② 文件越来越长、AI 一改容易改崩（自然引出 EP03 的 Git 与 React）。
- **代码结构与产出**：
  - 引入 `app.js`（肌肉与神经：响应点击、计算价格、更新界面），形成经典前端三件套 `index.html + style.css + app.js`。
  - 理解“数据（菜单数组/购物车数组）”与“界面展示”的关系。
- **AI 提示词要点**：
  - 把交互需求拆成“触发条件 → 状态变化 → 界面反馈”。
  - 演示 AI 改出 Bug 时，如何打开浏览器 Console（控制台）复制红色报错让 AI 修复。
- **穿插的 CS 知识点**：
  - **编程最小认知**：数据（状态）与事件驱动（点击/输入触发逻辑）。
  - **存储直觉**：为什么一刷新数据就没了（内存 vs 持久化存储）。

---

### 阶段 2：搭建工程工作台 & 升级现代店面（Git + Node + React）

#### EP03：告别单文件与改崩焦虑：搭建工作台与 Git 存档机
- **完成状态**：`[x] 已完成`（2026-12-06，由原 EP01 迁移复用）
- **对应目录**：`episodes/ep03-workspace-git`
- **业务目标**：
  - 承接 EP02 的痛点（“AI 一改就崩、文件越来越多、接下来要上 React 和后端”），此时再顺理成章安装工具链（Node.js、Python、Git）并展示全链路全景图。
  - 学会用 Git 做“存档点”（`init / add / commit / checkout`），防止后续 AI 改崩代码回不去。
- **代码结构与产出**：
  - 初始化 `coffee-shop` 工程仓库骨架、`.gitignore` 与一键环境体检脚本 `check_env.sh`。
  - 一张《线上咖啡店全链路全景图》（浏览器 → 前端 → 网络 → 后端 → 数据库 → 服务器）。
- **AI 提示词要点**：
  - 示范如何向 AI 提问排查环境安装报错（把终端报错全文 + 操作系统版本一起贴给 AI）。
- **穿插的 CS 知识点**：
  - **操作系统基础**：什么是文件系统路径（绝对路径 vs 相对路径）、什么是终端/命令行（GUI 与 CLI 的区别）。
  - **工程基础**：版本控制（Git）的本质是“文件快照时间机”。

#### EP04：单文件改不动了？用 React 重构咖啡店
- **完成状态**：`[x] 已完成`（2026-12-07）
- **对应目录**：`episodes/ep04-react-refactor`
- **业务目标**：
  - 当页面要加上“登录页、订单页、店长后台”时，演示纯 HTML/JS 文件变得臃肿难改的痛点，引出为什么现代前端要用 **React**。
  - 用 Vite 初始化 React 项目，把上一集的咖啡菜单和购物车平滑迁移为组件化结构。
- **代码结构与产出**：
  - 清晰讲解 React 工程目录：`package.json`（依赖清单）、`src/components/`（乐高积木：Navbar、CoffeeCard、SpecModal、CartDrawer）、`src/data/`（模拟数据）、`src/App.jsx`。
- **AI 提示词要点**：
  - 教 AI 按“组件职责”拆文件：“请将现有静态页面重构为 React 组件，拆出 `CoffeeCard`、`SpecModal`、`CartDrawer` 三个独立组件，数据统一放在 `src/data/menu.js`”。
  - 演示重构时如何约束 AI“保持原有视觉风格不变，只做结构升级”。
- **穿插的 CS 知识点**：
  - **软件工程基础**：模块化与组件化思维（高内聚、低耦合的通俗理解）。
  - **网络基础初识**：为什么现在访问的是 `http://localhost:5173` 而不是直接双击 `index.html`？（理解本地开发服务器、本机回环地址 `localhost/127.0.0.1` 与**端口**概念）。

#### EP05：完整前端流转：登录页、下单页与店长端 UI
- **完成状态**：`[x] 已完成`（2026-12-10）
- **对应目录**：`episodes/ep05-react-pages`
- **业务目标**：
  - 补齐第一季所有前端页面与跳转流程：
    1. 登录/注册页（支持顾客账号、店长账号切换演示）。
    2. 咖啡点单页（菜单 + 规格 + 购物车）。
    3. 模拟结算 & 取餐码订单页（显示订单状态进度条）。
    4. 简易店长后台页（订单看板 + 状态切换按钮 + 新增/下架商品表单）。
  - 此时所有数据先用前端 Mock（假数据）跑通交互。
- **代码结构与产出**：
  - 引入前端路由（`react-router-dom`）：`/login`、`/`、`/orders`、`/admin`。
  - 划分 `src/pages/`（页面级）与 `src/components/`（通用组件）与 `src/services/api.js`（预留给下一集对接后端的接口层）。
- **AI 提示词要点**：
  - 先让 AI 输出“页面清单 + 路由表 + 目录结构设计”，确认无误后再分页面生成，避免一次生成太多文件导致失控。
  - 强调预留“接口层”的好处：以后接真后端时，不用大改页面 UI。
- **穿插的 CS 知识点**：
  - **前端架构概念**：单页应用（SPA）与前端路由的工作原理（URL 变了但浏览器没有整页重新下载）。

---

### 阶段 3：请来后厨与账本（Python FastAPI + PostgreSQL 全栈打通）

#### EP06：给咖啡店请个后厨：FastAPI 跑通第一个商品接口
- **完成状态**：`[x] 已完成`（2026-12-11）
- **对应目录**：`episodes/ep06-fastapi-hello`
- **业务目标**：
  - 创建独立的 `backend/` 目录，用 Python + FastAPI 写出第一个接口 `GET /api/menu`，返回咖啡菜单 JSON。
  - 打开 FastAPI 自带的 `/docs`（Swagger 可视化文档）直观测试接口。
  - 让 React 前端把死菜单替换成从后端实时拉取的数据，完成第一次“前后端联调”。
- **代码结构与产出**：
  - 仓库形成标准前后端分离结构：`frontend/` + `backend/`。
  - 后端初始结构：`main.py`、`requirements.txt`、Python 虚拟环境（`venv`）。
- **AI 提示词要点**：
  - 示范“先定接口契约（JSON 字段名），再分别让 AI 写后端接口和前端对接代码”，极大减少前后端对不上的问题。
- **穿插的 CS 知识点（高频重点）**：
  - **计算机网络**：**HTTP 协议**（URL、Method `GET/POST`、Headers、JSON Body、状态码 `200/404/500`）。
  - **经典必踩坑**：联调时一定会遇到 **CORS 跨域报错** —— 3 分钟讲清浏览器的同源策略（协议/域名/端口），并在 FastAPI 中配置白名单解决。
  - **OS/环境概念**：为什么 Python 需要虚拟环境（依赖隔离）。

#### EP07：把订单记进账本：PostgreSQL 实现下单与取餐码
- **完成状态**：`[x] 已完成`（2026-12-12）
- **对应目录**：`episodes/ep07-postgres-orders`
- **业务目标**：
  - 本地启动独立的 **PostgreSQL 16** 数据库服务（监听 `5432` 端口），理解“后端服务（8000）+ 数据库服务（5432）独立运行并通过网络对话”的真实架构。
  - 通过 SQLAlchemy + `psycopg` 连接 PostgreSQL，建两张核心表：`products`（咖啡商品表）和 `orders`（订单表，含规格明细、总价、取餐码、订单状态、创建时间）。
  - 跑通 `POST /api/orders`（模拟下单并自动生成递增取餐码如 `A001`）和 `GET /api/orders`（刷新网页、重启后端订单依然稳稳存在！），并学会用可视化工具或 `psql` 亲眼查看库中数据。
- **代码结构与产出**：
  - 极简入门 `01-mini-postgres/`（30 行脚本演示连接 PostgreSQL → 建表 → 写入 → 查询持久化）。
  - 正式后端 5 文件分层：`database.py`（通过 `.env` 读取 `DATABASE_URL`）、`models.py`（表结构）、`schemas.py`（Pydantic 校验）、`seed.py`（初始化 6 款咖啡）、`main.py`（接口路由）。
- **AI 提示词要点**：
  - 如何把业务实体描述清楚：“帮我用 FastAPI + SQLAlchemy + PostgreSQL（psycopg）设计 `products` 和 `orders` 表结构，数据库连接从环境变量 `DATABASE_URL` 读取，订单需记录取餐码、商品列表 JSON、总金额与状态，并生成初始化 6 款测试咖啡的种子脚本”。
- **穿插的 CS 知识点**：
  - **数据持久化与表设计（3 分钟 Excel 类比）**：数据库/表/行/列、主键 `id`、字段类型与 MVP 阶段 `items_json` 取舍。
  - **进程与端口直觉**：前后端与数据库三进程分工（前端 `5173` → 后端 `8000` → PostgreSQL `5432`）。
  - **后端接口设计**：RESTful API 基本约定（`GET` 查、`POST` 建）。

#### EP08：谁点了这杯咖啡？用户登录与角色鉴权
- **完成状态**：`[x] 已完成`（2026-12-12）
- **对应目录**：`episodes/ep08-auth-jwt`
- **业务目标**：
  - 增加 `users` 表（含 `role` 字段区分 `customer` 顾客 与 `admin` 店长），预置默认演示账号 + 支持新用户注册。
  - 实现登录接口 `POST /api/auth/login`，签发 **JWT Token**。
  - 实现权限隔离：未登录不能下单；顾客只能看自己的订单；只有店长能访问 `/admin` 相关接口（否则返回 `401/403`）。
- **代码结构与产出**：
  - 后端新增 `auth.py`（密码哈希 + JWT 签发与校验依赖注入）。
  - 前端 `api.js` 自动在请求头附加 `Authorization: Bearer <token>`，并处理未登录自动跳转登录页。
- **AI 提示词要点**：
  - 明确安全基线要求：“密码必须使用哈希加密存储（不要明文），登录返回 JWT Token，编写 FastAPI 依赖函数校验当前登录用户及管理员角色”。
- **穿插的 CS 知识点（核心安全与网络）**：
  - **计算机网络**：HTTP 是**无状态**的 —— 服务器怎么记住你是谁？（Cookie/Session vs JWT Token 原理对比）。
  - **信息安全入门**：为什么数据库不能存明文密码（单向哈希）、`401 Unauthorized` 与 `403 Forbidden` 的区别。

#### EP09：店长后台闭环：接单、改状态与商品上下架
- **完成状态**：`[x] 已完成`（2026-12-12）
- **对应目录**：`episodes/ep09-admin-dashboard`
- **业务目标**：
  - 完整打通店长后台真实接口：
    - 查看全店所有订单，一键推进制作状态（待制作 → 制作中 → 待取餐 → 已完成），顾客端刷新/轮询即时看到状态变化。
    - 店长新增一款“新品咖啡”或下架某款咖啡，顾客端菜单立刻同步更新。
  - 至此，**本地全栈 MVP 100% 闭环**！
- **代码结构与产出**：
  - 完整的 `routers/admin.py` 与前端店长管理页联调。
  - 整理一份完整的本地启动脚本与接口清单文档。
- **AI 提示词要点**：
  - 联调收尾阶段，如何让 AI 做“全链路自检”：“请检查当前前后端所有接口路径、请求方法、字段名是否一致，并列出可能遗漏的边界情况（如库存下架后下单）”。
- **穿插的 CS 知识点**：
  - **前后端同步机制**：短轮询（每隔几秒请求一次最新订单状态）的原理，顺带预告未来高阶方案 WebSocket。

---

### 阶段 4：正式开业——裸机云端部署（Linux + Nginx + PostgreSQL）

#### EP10：买台云主机当门店：初识 Linux 与远程连接
- **完成状态**：`[x] 已完成`（2026-12-12）
- **对应目录**：`episodes/ep10-linux-basics`
- **业务目标**：
  - 购买/开通一台基础 Linux 云服务器（Ubuntu），用 SSH 远程连上服务器。
  - 掌握日常运维够用的 10 个核心 Linux 命令（看目录、看文件、查进程、查端口、看日志），并把代码拉取到服务器上。
- **代码结构与产出**：
  - 服务器部署清单 `deploy/linux-checklist.md`。
- **AI 提示词要点**：
  - 学会把 Linux 命令当成“让 AI 翻译”的工具：描述目标（“帮我查一下 Ubuntu 上 8000 端口被哪个进程占用了并安全停掉”），让 AI 给出命令并解释每个参数，**但执行删除/改权限命令前务必让 AI 说明风险**。
- **穿插的 CS 知识点（操作系统核心）**：
  - **操作系统**：为什么服务器几乎全是 Linux？用户与文件权限（`root` vs 普通用户、`chmod`）、SSH 加密远程登录与公网 IP 概念。

#### EP11：让后厨 24 小时待命：部署后端与 PostgreSQL
- **完成状态**：`[ ] 未开始`
- **对应目录**：`episodes/ep11-backend-deploy`
- **业务目标**：
  - 在 Linux 服务器上安装并配置生产级 **PostgreSQL 16**，创建独立业务库与专用账号，通过 `.env` 环境变量让 FastAPI 直接连接线上库（开发与生产同构，零换库风险）。
  - 使用 `systemd` 将 FastAPI（Uvicorn）注册为系统后台服务，做到关闭终端不掉线、服务器重启自动拉起。
- **代码结构与产出**：
  - `.env.example`（敏感配置与代码分离规范）。
  - `deploy/coffee-backend.service`（systemd 服务配置文件）。
- **AI 提示词要点**：
  - 让 AI 生成 systemd 配置文件并教如何用 `journalctl` 查看后端报错日志。
  - 强调安全红线：绝不把 `.env` 里的数据库密码和 JWT 密钥提交到 GitHub。
- **穿插的 CS 知识点（操作系统核心）**：
  - **操作系统**：前台进程 vs 后台守护进程（Daemon）、环境变量的作用、标准输出与日志排查。
  - **生产数据库安全**：PostgreSQL 仅监听本机 `127.0.0.1:5432`、最小权限账号与密码隔离原则。

#### EP12：请来前台迎宾：Nginx 托管前端与反向代理
- **完成状态**：`[ ] 未开始`
- **对应目录**：`episodes/ep12-nginx-proxy`
- **业务目标**：
  - 将 React 项目执行 `npm run build` 打包成纯静态文件（`dist/`）。
  - 安装配置 **Nginx**：
    - 访问 `/` 返回 React 静态页面（同时解决 SPA 刷新 404 问题 `try_files`）。
    - 访问 `/api/...` 自动**反向代理**转发给本机 8000 端口的 FastAPI。
  - 惊喜收获：通过 Nginx 统一入口后，**前后端同源了，CORS 跨域问题彻底消失**！
- **代码结构与产出**：
  - `deploy/nginx/coffee-shop.conf`（带逐行中文注释的 Nginx 配置）。
- **AI 提示词要点**：
  - 清晰描述流量规则让 AI 写 Nginx 配置：“监听 80 端口，静态文件目录为 `/var/www/coffee/dist`，支持 React 路由刷新不 404，将 `/api/` 开头的请求反向代理到 `http://127.0.0.1:8000` 并透传真实客户端 IP”。
- **穿插的 CS 知识点（计算机网络核心）**：
  - **计算机网络**：正向代理 vs 反向代理、80/443 默认端口、云服务器安全组/防火墙（为什么端口没放行就死活连不上）。

#### EP13：挂招牌与上安全锁：域名、HTTPS 与公网排错
- **完成状态**：`[ ] 未开始`
- **对应目录**：`episodes/ep13-domain-https`
- **业务目标**：
  - 将域名解析到云服务器公网 IP，使用 Certbot（Let's Encrypt）免费配置 **HTTPS 证书**（浏览器地址栏出现小绿锁）。
  - 掏出手机用 4G/5G 网络访问自己的线上咖啡店，完成一次真实公网点单与店长接单！
  - 总结一套“网页打不开 / 502 Bad Gateway / 404”的标准化公网排错链路。
- **代码结构与产出**：
  - 更新后的 HTTPS Nginx 配置与《线上排错流程图》。
- **AI 提示词要点**：
  - 遇到 502/504 时，示范如何把 Nginx 错误日志 + 后端日志一起提供给 AI 做联合诊断。
- **穿插的 CS 知识点（计算机网络核心）**：
  - **DNS 域名解析**：输入网址到看到咖啡店页面的完整旅程（DNS A 记录查询 → TCP 连接 → TLS 握手 → HTTP 请求）。
  - **HTTPS 原理**：为什么 HTTP 明文传输不安全（防止密码和 Token 被窃听篡改）、SSL/TLS 证书的作用。

---

### 阶段 5：标准化连锁店——容器化重构（Docker + Docker Compose）

#### EP14：告别“在我电脑上能跑”：打包 Docker 镜像
- **完成状态**：`[ ] 未开始`
- **对应目录**：`episodes/ep14-docker-images`
- **业务目标**：
  - 回顾上一阶段裸机部署的痛点（手动装 Python、Node、PostgreSQL、Nginx、配版本、改权限，换台机器全得重来）。
  - 分别为前端（多阶段构建：Node 打包 + Nginx 镜像）和后端（Python 镜像）编写 `Dockerfile`，在本地成功构建并运行容器。
- **代码结构与产出**：
  - `frontend/Dockerfile`、`backend/Dockerfile`、`.dockerignore`。
- **AI 提示词要点**：
  - 让 AI 编写“生产级多阶段构建 Dockerfile”，并解释镜像（Image）与容器（Container）的关系（菜谱/模具 vs 做出来的菜/实例）。
- **穿插的 CS 知识点（操作系统进阶）**：
  - **容器化原理**：进程隔离（Namespace）与资源限制（Cgroups）的通俗解释；容器 vs 虚拟机的核心区别（为什么 Docker 秒级启动且省内存）。

#### EP15：一键开分店：Docker Compose 编排全栈服务
- **完成状态**：`[ ] 未开始`
- **对应目录**：`episodes/ep15-docker-compose`
- **业务目标**：
  - 编写 `docker-compose.yml`，把 `nginx(前端)` + `fastapi(后端)` + `postgres(数据库)` 三个容器用一条 `docker compose up -d` 命令一键拉起。
  - 配置数据卷（Volume）确保重启容器订单不丢失，以及容器内部专属网络（通过服务名 `db`、`backend` 互相通信，不再写死 IP）。
  - 在云服务器上用 Docker Compose 重构上线，直观对比裸机部署与容器化部署的效率差距。
- **代码结构与产出**：
  - 根目录 `docker-compose.yml` 与 `deploy/docker-README.md`。
- **AI 提示词要点**：
  - 描述服务拓扑让 AI 编排：“编写 `docker-compose.yml`，包含 `postgres`（挂载持久化卷）、`backend`（依赖 db 健康检查后启动）、`frontend`（Nginx 反向代理 `/api` 到 `backend:8000`）”。
- **穿插的 CS 知识点**：
  - **容器网络与存储**：Docker 桥接网络与内部 DNS（为什么容器间可以直接用 `http://backend:8000` 访问）、容器的无状态特性与数据卷持久化。

---

### 阶段 6：结业复盘与下季预告

#### EP16：第一季全链路架构复盘 & 第二季方向预告
- **完成状态**：`[ ] 未开始`
- **对应目录**：`episodes/ep16-season1-wrapup`
- **业务目标**：
  - 用一张完整的《线上咖啡店全栈架构图》，串讲从 EP01 到 EP15 走过的每一步技术演进与背后的计算机原理。
  - 总结《AI时代零基础编程心法》：怎么拆需求、怎么看结构、怎么和 AI 高效协作、怎么排错。
  - 抛出三个真实进阶痛点作为后续季预告：
    1. **AI 赋能篇**：如何给咖啡店接入大模型，做一个会推荐口味、能语音点单的 AI 咖啡师（Agent / Function Calling / RAG）？
    2. **系统内功篇**：把第一季穿插的计算机网络、操作系统、数据库知识点做系统化专题精讲。
    3. **高并发进阶篇**：如果咖啡店爆火、1 万人同时抢 9.9 元券，单机扛不住怎么办（Redis 缓存、消息队列、负载均衡）？
- **代码结构与产出**：
  - `episodes/ep16-season1-wrapup/README.md`（完整知识地图 + 学习自测清单）。

---

## 四（附）、 番外篇规划（按需深潜，不拖慢主线节奏）

> **设计原则**：正片 16 集坚持“项目驱动、懂结构不背语法”；如果新手想系统补齐某个技术点的细节，可随时按需跳转对应番外篇（目录统一放在 `episodes/bonus-xx-xxx/`）。

| 编号 | 番外标题 | 建议目录名 | 适合在正片哪一集后观看 | 核心补充内容 | 状态 |
| :--- | :--- | :--- | :--- | :--- | :---: |
| Bonus-01 | HTML & CSS 布局速查手册 | `episodes/bonus-01-html-css` | EP01 之后 | 常用语义化标签、盒模型（margin/padding）、Flexbox 与 Grid 排版实战、移动端响应式 | `[ ] 未开始` |
| Bonus-02 | 现代 JavaScript 高频语法速查 | `episodes/bonus-02-modern-js` | EP02 之后 | `const/let`、箭头函数、解构赋值、数组 `map/filter/reduce`、异步 `async/await` 与 `fetch` | `[ ] 未开始` |
| Bonus-03 | React 核心 Hook 与组件通信进阶 | `episodes/bonus-03-react-hooks` | EP04 / EP05 之后 | `useEffect` 生命周期与请求数据、列表 `key` 的作用、`useContext` 跨组件共享登录态、自定义 Hook | `[ ] 未开始` |
| Bonus-04 | 计算机网络专题精讲 | `episodes/bonus-04-network` | EP08 / EP13 之后 | HTTP 报文结构、CORS 预检请求、Cookie/Session vs JWT 安全细节、DNS 与 TLS 握手全过程 | `[ ] 未开始` |
| Bonus-05 | Linux 与操作系统专题精讲 | `episodes/bonus-05-linux-os` | EP11 / EP15 之后 | 进程与守护进程、端口与防火墙、文件权限与环境变量、Docker Namespace/Cgroups 隔离原理 | `[ ] 未开始` |
| Bonus-06 | 数据库基础与 PostgreSQL 实战精讲 | `episodes/bonus-06-postgresql` | EP07 之后 | 关系型数据库基础、PostgreSQL 架构与安装、`psql` 与可视化工具查看数据、常用 SQL（SELECT/JOIN/GROUP BY）、主键/外键与拆表（`order_items`）、索引与事务、`pgvector` AI 向量能力初识 | `[ ] 未开始` |

---

## 五、 Agent 交接日志（每次完成工作后追加）

| 日期 | 完成内容 | 当前状态 | 下一集待办 | 备注 |
| :--- | :--- | :--- | :--- | :--- |
| 2026-12-06 | 完成第一季 16 集总大纲规划、教学原则与多 Agent 交接协议定稿 | 大纲就绪 | 开始制作 **EP01**（`episodes/ep01-workspace-setup`） | 确认核心原则：AI 演示语法，聚焦需求、代码结构与系统流转；部署采用裸机 → Docker 双阶段演进。 |
| 2026-12-06 | 完成项目独立隔离开发环境搭建与版本规范定稿（`docs/开发环境配置与版本规范.md`） | 环境就绪 | 开始制作 **EP01**（`episodes/ep01-workspace-setup`） | 已在 `.toolchain/` 与 `.venv/` 隔离安装 Node `v22.23.5`、Python `3.12.16`（含 FastAPI/Uvicorn/SQLAlchemy/PyJWT/bcrypt）、`uv 0.13.13`、Nginx `1.28.3`。新 Agent 使用前先执行 `source scripts/use-env.sh`。 |
| 2026-12-06 | 完成 **EP01**（`episodes/ep01-workspace-setup/`）全部内容制作与验证 | EP01 已完成 | 开始制作 **EP02**（`episodes/ep02-static-menu`） | 已产出 `README.md`（含 Mermaid 全链路全景图、Prompt 模板、CS 小课堂、排错表）、`script.md`（10~12分钟视频分镜口播稿）、`coffee-shop/` 骨架与 `check_env.sh`（实测 5/5 通过）。 |
| 2026-12-06 | 按新手体验优化调整前 3 集顺序：EP01/EP02 改为零环境前端三件套直出页面，原工作台与 Git 内容迁至 **EP03**（`episodes/ep03-workspace-git/`）；并完成新版 **EP01**（`episodes/ep01-static-menu/`）制作 | EP01、EP03 已完成 | 开始制作 **EP02**（`episodes/ep02-interactive-cart`） | 新版 EP01 拆分为两阶段递进：`src/01-mini-demo/`（25 行极简冰美式卡片，讲清 HTML 基础 6 大标签与 `<link>`/`class` 联动 CSS）→ `src/02-full-menu/`（AI 升级版 6 款精品咖啡完整菜单），配套 `README.md` 与 `script.md`。下一集 EP02 基于 `02-full-menu` 加入 `app.js` 实现分类筛选、规格弹窗与本地购物车。 |
| 2026-12-06 | 完成 **EP02**（`episodes/ep02-interactive-cart/`）全部内容制作与语法校验 | EP01、EP02、EP03 已完成 | 开始制作 **EP04**（`episodes/ep04-react-refactor`） | 采用两阶段递进：`src/01-mini-demo/`（25 行极简 JS，讲清 `<script>`/`id`/事件监听与刷新画面）→ `src/02-full-cart/`（完整分类筛选、规格弹窗动态加价、右侧购物车抽屉与模拟取餐码），均已通过 `node --check` 校验。EP01~EP03 已全部就绪，下一集直接进入 **EP04 React 重构**（记得先 `source scripts/use-env.sh`）。 |
| 2026-12-07 | 在总大纲补充 5 个「番外篇」深潜规划，并完成 **EP04**（`episodes/ep04-react-refactor/`）全部内容制作与构建验证 | EP01 ~ EP04 已完成 | 开始制作 **EP05**（`episodes/ep05-react-pages`） | 已拆分为两个完全独立的 Vite 6 + React 19 工程：`01-mini-demo/`（30 行极简 React 入门）与 `02-coffee-react/`（纯粹的正式组件化咖啡店 `CoffeeCard`/`SpecModal`/`CartDrawer`），均已通过 `npm run build` 校验。下一集 EP05 基于 `02-coffee-react` 引入 `react-router-dom` 补齐登录页、订单取餐页与店长后台 UI。 |
| 2026-12-10 | 完成 **EP05**（`episodes/ep05-react-pages/`）全部内容制作与构建验证 | EP01 ~ EP05 已完成（阶段 2 前端收官） | 开始制作 **EP06**（`episodes/ep06-fastapi-hello`） | 拆分为独立 `01-mini-router/`（35 行路由入门）与 `02-coffee-react/`（完整 4 页面 `/login`、`/`、`/orders`、`/admin` + 角色守卫 + 统一 Mock 接口层 `src/services/api.js`），均已通过 `npm run build` 校验。下一集 EP06 正式进入阶段 3（Python FastAPI 后端），实现 `GET /api/menu`、配置 CORS 跨域并将 `api.js` 首个接口切换为真实后端联调。 |
| 2026-12-11 | 完成 **EP06**（`episodes/ep06-fastapi-hello/`）全部内容制作与全栈验证 | EP01 ~ EP06 已完成 | 开始制作 **EP07**（`episodes/ep07-sqlite-orders`） | 拆分为独立 `01-mini-fastapi/`（20 行极简 FastAPI + `/docs` 入门）与 `02-fullstack-menu/`（`backend/` 8000 端口提供 `/api/health` 与 `/api/menu` 并配 CORS 白名单 + `frontend/` 只改 `src/services/api.js` 接入真 `fetch`），后端接口、CORS 头与前端 `npm run build` 全部实测通过。下一集 EP07 引入 SQLite + SQLAlchemy，实现商品表与订单表入库及真实下单生成取餐码。 |
| 2026-12-11 | 完成 **EP07**（`episodes/ep07-sqlite-orders/`）全部内容制作与全栈验证 | EP01 ~ EP07 已完成 | 开始制作 **EP08**（`episodes/ep08-auth-jwt`） | 拆分为独立 `01-mini-sqlite/`（30 行原生 sqlite3 持久化演示）与 `02-fullstack-orders/`（SQLAlchemy 5 文件分层 `database.py`/`models.py`/`schemas.py`/`seed.py`/`main.py`，预留 `DATABASE_URL` 环境变量无缝切 PostgreSQL；前端只改 `api.js` 接入 `POST/GET /api/orders`），全量实测通过。下一集 EP08 增加 `users` 表、bcrypt 密码哈希与 JWT Token 登录鉴权。 |
| 2026-12-08 | 完成 AI 自动化视频制作方案 A 基础设施搭建：安装 `remotion-dev/skills` 与 `playwright` Skills，初始化 `video-studio/` 视频工厂并更新总大纲文档 | 视频工厂就绪 | 可并行推进：**制作 EP01 60 秒样片 Demo** 或继续开发 **EP05** | 已在 `video-studio/` 初始化 Remotion 4 + React 19 工程、暖咖啡馆主题组件骨架（`TitleCard`/`CodeSplitScene`/`SubtitleBar`）、`tts_generate.py`（`edge-tts` + `mutagen` + `pronunciation.json`）及 `record_demos.mjs`（Playwright 自动录屏）。 |
| 2026-12-12 | 架构调整：全线弃用 SQLite，改为从 **EP07** 起全程统一使用 **PostgreSQL 16**，并将 `Bonus-06` 升级为《数据库基础与 PostgreSQL 实战精讲》 | 大纲已更新，待确认后改造 EP07 与隔离环境 | 用户确认大纲后：配置本地隔离版 PostgreSQL 16 + 重构 **EP07**（`episodes/ep07-postgres-orders`） | 开发与生产数据库彻底同构（三进程分工：前端 `5173` → 后端 `8000` → PostgreSQL `5432`）。 |
| 2026-12-12 | 完成隔离版 **PostgreSQL 16.6** 安装与 **EP07**（`episodes/ep07-postgres-orders/`）全线重构及实测 | EP01 ~ EP07 已完成（PG16 全栈打通） | 开始制作 **EP08**（`episodes/ep08-auth-jwt`） | 已在 `.toolchain/postgres` 隔离安装 PG16.6、`.venv` 安装 `psycopg 3.3.10`、新增 `scripts/pg-local.sh`（支持 `start/stop/status/inspect`），彻底清理 `docs/开发环境配置与版本规范.md` 中的 SQLite 内容。EP07 极简脚本、FastAPI+PG16 建表/下单取餐码与前端构建全部实测通过。下一集 EP08 在 PG16 新增 `users` 表、bcrypt 密码哈希与 JWT 登录鉴权。 |
| 2026-12-12 | 完成 **EP08**（`episodes/ep08-auth-jwt/`）全部内容制作与全链路鉴权实测 | EP01 ~ EP08 已完成 | 开始制作 **EP09**（`episodes/ep09-admin-dashboard`） | 拆分为独立 `01-mini-jwt/`（35 行 bcrypt+JWT 防篡改演示）与 `02-fullstack-auth/`（PostgreSQL `users` 表 + `auth.py` + 注册/登录/`/api/auth/me` + `401/403` 权限拦截 + 前端 Bearer Token 透传与刷新不掉线），全量实测通过。下一集 EP09 实现 `/api/admin/*` 真实店长后台接口（改订单状态、商品上下架与新增新品），完成阶段 3 本地全栈 100% 闭环。 |
| 2026-12-12 | 完成 **EP09**（`episodes/ep09-admin-dashboard/`）全部内容制作与全量实测，**阶段 3 本地全栈 MVP 100% 闭环** | EP01 ~ EP09 已完成（阶段 3 收官） | 开始制作 **EP10**（`episodes/ep10-linux-basics`） | 后端拆出 `routers/admin.py`（统一挂载 `require_admin` 保护 `PATCH /api/admin/orders/{id}/status`、`POST /api/admin/products`、`PATCH /api/admin/products/{id}/toggle`）；前端彻底清零 Mock，接入 3s/5s 短轮询自动同步，并完整继承 EP08 的 `localStorage` 购物车持久化与店长端界面隔离。下一阶段（EP10~EP13）进入 Linux + Nginx + PostgreSQL 16 裸机云端部署。 |
| 2026-12-12 | 完成 **EP10**（`episodes/ep10-linux-basics/`）全部内容制作与脚本语法校验 | EP01 ~ EP10 已完成 | 开始制作 **EP11**（`episodes/ep11-backend-deploy`） | 已产出 `README.md`（10 命令速查、AI 翻译运维 Prompt 与 3 条安全红线、OS 3 分钟小课堂）、`script.md`、`deploy/linux-checklist.md` 与 `deploy/server-init.sh`（`bash -n` 通过）。下一集 EP11 在 Ubuntu 部署生产级 PostgreSQL 16、`.env` 安全配置与 `systemd` 后台守护进程。 |
