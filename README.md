# ☕ AI 时代编程指南 · 第一季《从零开一家线上咖啡店》

> **核心理念**：语法细节交给 AI，人聚焦**需求拆解、代码结构与系统流转**。  
> 用一家真实可上线的线上咖啡店（顾客登录点单 → 生成取餐码 → 店长后台接单改状态 → 云端公网部署），带零基础新手一步步走完现代全栈开发与运维闭环。

---

## 一、 你将从零搭出这样一套全栈架构

```mermaid
flowchart LR
    FE["React + Vite 前端<br/>顾客点单 / 取餐码 / 店长后台"]
    NGX["Nginx 反向代理<br/>HTTPS + 静态页面托管"]
    BE["Python FastAPI 后端<br/>bcrypt + JWT 鉴权 / REST API"]
    DB[("PostgreSQL 16 数据库<br/>users / products / orders")]

    FE -- "HTTP / HTTPS" --> NGX
    NGX -- "静态资源 dist/" --> FE
    NGX -- "/api 转发" --> BE
    BE -- "SQLAlchemy + psycopg" --> DB
```

### 技术栈一览（全程版本规范见 [docs/开发环境配置与版本规范.md](docs/开发环境配置与版本规范.md)）
- **前端演进**：`HTML + CSS + JS`（零环境入门）→ `React 19 + React Router 7 + Vite 6`
- **后端与认证**：`Python 3.12 + FastAPI + SQLAlchemy + bcrypt + PyJWT`
- **数据库**：`PostgreSQL 16`（开发与线上全程统一）
- **上线部署**：双阶段演进 —— `Linux + Nginx + systemd` 裸机部署 → `Docker + Docker Compose` 容器化重构

---

## 二、 第一季分集导航（持续更新中）

完整分集规划、番外篇与协作协议请查看：[Season1-从零开一家线上咖啡店-大纲规划.md](Season1-从零开一家线上咖啡店-大纲规划.md)

| 阶段 | 集数 | 主题 | 状态 | 直达目录 |
| :--- | :--- | :--- | :---: | :--- |
| 阶段 1：零环境开张 | EP01 | 零环境 5 分钟开张！HTML + CSS 极简入门与完整咖啡菜单 | ✅ | [episodes/ep01-static-menu](episodes/ep01-static-menu/) |
| 阶段 1：零环境开张 | EP02 | 让菜单活起来：JavaScript 交互、选规格与本地购物车 | ✅ | [episodes/ep02-interactive-cart](episodes/ep02-interactive-cart/) |
| 阶段 2：现代 React 店面 | EP03 | 告别单文件与改崩焦虑：搭建工作台与 Git 存档机 | ✅ | [episodes/ep03-workspace-git](episodes/ep03-workspace-git/) |
| 阶段 2：现代 React 店面 | EP04 | 用 React 乐高积木重构咖啡店（极简版 & 正式组件化版） | ✅ | [episodes/ep04-react-refactor](episodes/ep04-react-refactor/) |
| 阶段 2：现代 React 店面 | EP05 | 完整 4 页面流转：登录页、点单页、取餐码订单页与店长后台 | ✅ | [episodes/ep05-react-pages](episodes/ep05-react-pages/) |
| 阶段 3：后厨与账本 | EP06 | 给咖啡店请个后厨：FastAPI 首个接口与 CORS 跨域联调 | ✅ | [episodes/ep06-fastapi-hello](episodes/ep06-fastapi-hello/) |
| 阶段 3：后厨与账本 | EP07 | 把订单记进账本：PostgreSQL 16 持久化下单与表设计 | ✅ | [episodes/ep07-postgres-orders](episodes/ep07-postgres-orders/) |
| 阶段 3：后厨与账本 | EP08 | 谁点了这杯咖啡？bcrypt 密码哈希与 JWT 角色鉴权 | ✅ | [episodes/ep08-auth-jwt](episodes/ep08-auth-jwt/) |
| 阶段 3：后厨与账本 | EP09 | 店长后台全真闭环、短轮询同步与下架商品拦截 | ✅ | [episodes/ep09-admin-dashboard](episodes/ep09-admin-dashboard/) |
| 阶段 4：裸机云端开业 | EP10 | 买台云主机当门店：初识 Linux、SSH 与安全基线 | ✅ | [episodes/ep10-linux-basics](episodes/ep10-linux-basics/) |
| 阶段 4：裸机云端开业 | EP11 | 让后厨 24 小时待命：部署 FastAPI + PostgreSQL + systemd | 🚧 | 待更新 |
| 阶段 4：裸机云端开业 | EP12 | 请来前台迎宾：Nginx 托管前端与反向代理 | 🚧 | 待更新 |
| 阶段 4：裸机云端开业 | EP13 | 挂招牌与上安全锁：域名、HTTPS 与公网排错 | 🚧 | 待更新 |
| 阶段 5：容器化连锁 | EP14 | 告别“在我电脑上能跑”：打包 Docker 镜像 | 🚧 | 待更新 |
| 阶段 5：容器化连锁 | EP15 | 一键开分店：Docker Compose 编排全栈服务 | 🚧 | 待更新 |
| 阶段 6：结业复盘 | EP16 | 第一季全链路架构复盘 & 第二季方向预告 | 🚧 | 待更新 |

---

## 三、 快速体验

### 1. 零基础直接看效果（无需安装任何环境）
直接用浏览器双击打开：
- 极简入门版：`episodes/ep01-static-menu/src/01-mini-demo/index.html`
- 完整本地交互版：`episodes/ep02-interactive-cart/src/02-full-cart/index.html`

### 2. 体验完整本地全栈 MVP（EP09）
1. 准备好 **Node.js 22**、**Python 3.12** 与 **PostgreSQL 16**（默认库 `coffee_shop`）；
2. 启动后端（8000 端口）：
   ```bash
   cd episodes/ep09-admin-dashboard/coffee-shop/backend
   pip install -r requirements.txt
   uvicorn main:app --reload --port 8000
   ```
3. 新开终端启动前端（5173 端口）：
   ```bash
   cd episodes/ep09-admin-dashboard/coffee-shop/frontend
   npm install
   npm run dev
   ```
4. 浏览器打开 `http://localhost:5173`，预置演示账号（密码均为 `123`）：
   - 顾客账号：`customer`
   - 店长账号：`admin`
