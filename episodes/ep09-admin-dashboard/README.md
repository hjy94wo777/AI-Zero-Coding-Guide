# EP09：店长后台闭环：接单、改状态与商品上下架（本地全栈 MVP 100% 完工！）

> **所属系列**：《AI时代编程指南》第一季《从零开一家线上咖啡店》  
> **本集目录**：`episodes/ep09-admin-dashboard/`  
> **阶段里程碑**：🎉 **阶段 3 完美收官！** 从这一集开始，前端 `services/api.js` 里的 **Mock 假数据彻底清零**。我们的线上咖啡店已经是一套**100% 真实的 React + FastAPI + PostgreSQL 16 全栈应用**，随时准备在阶段 4 正式部署到云服务器公网开业！

---

## 一、 本集工程架构总览（模块化路由拆分）

随着接口变多，我们把店长专属接口从 `main.py` 抽离到独立的 `routers/admin.py`：

```text
episodes/ep09-admin-dashboard/coffee-shop/
├── backend/
│   ├── main.py              # 总入口：公共/认证/订单接口 + 挂载 admin_router
│   ├── routers/
│   │   └── admin.py         # 【本集亮点】店长独立路由模块，整组统一加锁 require_admin！
│   ├── auth.py              # bcrypt 密码哈希 + JWT 签发/验签 + 401/403 门卫
│   ├── database.py          # PostgreSQL 16 连接池
│   ├── models.py            # users / products / orders 三张核心表
│   ├── schemas.py           # Pydantic 入参校验（含 Literal 枚举限制订单状态）
│   ├── serializers.py       # 统一 ORM → JSON 序列化工具
│   └── seed.py              # 首次启动自动初始化 6 款咖啡 + customer/admin 账号
└── frontend/
    └── src/
        ├── services/api.js  # 🎉 零 Mock！全部对接真实后端接口（支持 VITE_API_BASE）
        ├── pages/OrdersPage.jsx  # 新增 3 秒短轮询，自动同步后厨制作进度
        └── pages/AdminPage.jsx   # 新增 5 秒短轮询，新订单自动弹出
```

> **为什么推荐用 `APIRouter(..., dependencies=[Depends(require_admin)])`？**  
> 只需要在路由模块顶部写**一行代码**，这个文件里所有接口（改状态、上架、下架）都会自动加上“仅店长可访问（403）”的权限锁，绝不会漏锁！

---

## 二、 第一季完整 REST API 清单（全量 10 个真实接口）

| 类别 | Method | 路径 | 权限要求 | 作用说明 |
| :--- | :---: | :--- | :---: | :--- |
| 健康检查 | `GET` | `/api/health` | 公开 | 检测后端进程是否存活 |
| 菜单 | `GET` | `/api/menu` | 公开 | 获取在售咖啡（`?include_unavailable=true` 供店长看全量） |
| 认证 | `POST` | `/api/auth/register` | 公开 | 注册新顾客（bcrypt 哈希加密）并返回 JWT |
| 认证 | `POST` | `/api/auth/login` | 公开 | 校验密码并签发 JWT Token |
| 认证 | `GET` | `/api/auth/me` | 登录 (`401`) | 前端刷新页面时校验 Token 并恢复登录态 |
| 订单 | `POST` | `/api/orders` | 登录 (`401`) | 下单前实时校验商品在售（已下架返回 `400`），落盘 PostgreSQL 并生成递增取餐码（`A001`...） |
| 订单 | `GET` | `/api/orders` | 登录 (`401`) | 顾客查自己订单；店长查全店订单 |
| 店长后台 | `PATCH` | `/api/admin/orders/{id}/status` | 店长 (`403`) | 推进订单状态：`pending → making → ready → completed` |
| 店长后台 | `POST` | `/api/admin/products` | 店长 (`403`) | 上架新品咖啡写入 PostgreSQL |
| 店长后台 | `PATCH` | `/api/admin/products/{id}/toggle` | 店长 (`403`) | 一键切换商品上架 / 下架状态 |

---

## 二（附）、 第一季前端代码结构全景总结（React + Vite）

经过 EP04 ~ EP09 的演进，前端已经沉淀出一套**可直接复用到真实商业项目**的清晰 4 层目录结构：

```text
frontend/
├── index.html                  # SPA 单页入口壳（仅含 <div id="root">）
├── vite.config.js              # 开发服务器（5173）与生产打包（dist/）配置
├── package.json                # 依赖清单（React 19 + React Router 7 + Vite 6）
└── src/
    ├── main.jsx                # 入口：挂载 <BrowserRouter> 与 <App />
    ├── App.jsx                 # 【总控与路由守卫】恢复登录态（/api/auth/me）、角色路由隔离（店长锁在 /admin）
    ├── styles.css              # 全局视觉样式表（CSS 变量统一管理暖咖啡主题色）
    ├── data/
    │   └── menu.js             # 前端静态常量（分类列表、杯型加价、四步订单状态字典）
    ├── services/
    │   └── api.js              # 【唯一网络出口】封装 authFetch（自动带 Bearer Token）、401 清理及 9 个真接口
    ├── components/             # 【可复用 UI 积木（不含页面级路由）】
    │   ├── Navbar.jsx          # 顶部导航（顾客看“点单/我的订单”；店长仅看“店长后台”）
    │   ├── CoffeeCard.jsx      # 单张咖啡商品卡片
    │   ├── SpecModal.jsx       # 规格选择弹窗（冷热/甜度/杯型动态算价）
    │   └── CartDrawer.jsx      # 右侧购物车抽屉（数量增减/清空/立即下单）
    └── pages/                  # 【4 个独立业务页面】
        ├── LoginPage.jsx       # /login ：登录与新顾客注册切换 + 快捷体验登录
        ├── MenuPage.jsx        # /      ：分类筛选 + 购物车 localStorage 持久化 + 切窗/10s 自动同步菜单
        ├── OrdersPage.jsx      # /orders：取餐码卡片 + 四步进度条 + 3s 短轮询自动更新状态
        └── AdminPage.jsx       # /admin ：店长实时订单看板（5s 短轮询）+ 状态推进 + 商品上下架/新增新品
```

### 前端 3 条核心架构心法（记住就能指挥 AI 写好任何项目）
1. **数据流单向清晰**：`pages/`（页面状态与调度） → `services/api.js`（发请求） → `components/`（纯展示积木，通过 `props` 收数据、回传点击事件）。
2. **两项浏览器本地持久化（`localStorage`）**：
   - `morning_brew_token`：保存 JWT 通行证，刷新网页自动恢复登录；
   - `morning_brew_cart`：保存未结算的临时购物车，刷新网页商品不丢失。
3. **双角色体验隔离**：顾客端（`/`、`/orders`）与店长端（`/admin`）在导航栏和路由守卫上彻底分开，登录谁就只看谁该看的界面。

---

## 三、 CS 知识点 3 分钟小课堂：短轮询（Short Polling）

顾客在“我的订单”页等着取餐，店长在另一台电脑点了“开始制作”，顾客页面怎么**不用手动按刷新**就自动变绿？
- **本集方案——短轮询（Short Polling）**：前端用 `setInterval` 每隔 3 秒礼貌地问一次后端“我的订单最新状态是什么？”（页面关闭时用 `clearInterval` 及时清理定时器，避免内存泄漏）。
- **优缺点与进阶预告**：短轮询实现极简、10 行代码搞定，非常适合第一季中小流量咖啡店；如果未来变成“双十一每秒上万单”的高并发场景，我们会升级到 **WebSocket 长连接**（后端有变化直接主动推送给前端）。

---

## 四、 给 AI 的核心 Prompt 示范（全链路收尾自检）

```text
请帮我将咖啡店升级为 EP09 本地全栈 100% 闭环版：
1. 后端拆出 routers/admin.py，用 APIRouter(prefix="/api/admin", dependencies=[Depends(require_admin)]) 统一保护以下接口：
   - PATCH /api/admin/orders/{order_id}/status（用 Literal 校验状态值）
   - POST /api/admin/products（新增新品写入 PostgreSQL）
   - PATCH /api/admin/products/{product_id}/toggle（切换 is_available 上下架）
2. 彻底删除前端 src/services/api.js 中残留的所有 Mock 数据，全部对接真实后端接口；
3. 在 OrdersPage 加入 3 秒短轮询、AdminPage 加入 5 秒短轮询（注意组件卸载时 clearInterval），并在全链路核对前后端所有字段名与权限拦截是否一致。
```

---

## 五、 双窗口“真机感”完整闭环演示步骤

```bash
# 1. 启动隔离版 PostgreSQL 16（如尚未运行）
source scripts/use-env.sh
bash scripts/pg-local.sh start

# 2. 终端 A：启动 FastAPI 后端（8000 端口）
cd episodes/ep09-admin-dashboard/coffee-shop/backend
uvicorn main:app --reload --port 8000

# 3. 终端 B：启动 React 前端（5173 端口）
source scripts/use-env.sh
cd episodes/ep09-admin-dashboard/coffee-shop/frontend
npm run dev
```

**强烈推荐用“普通窗口 + 无痕窗口”左右分屏体验**：
1. **左窗（无痕模式）**：登录顾客账号 `customer / 123` → 点单生成取餐码 `A001` → 停留在“我的订单”页；
2. **右窗（普通模式）**：登录店长账号 `admin / 123` → 最多等 5 秒，`A001` 自动出现在看板 → 连续点击 **“推进到「制作中」→ 待取餐”**；
3. **盯住左窗**：不需要手按刷新，3 秒内进度条自动一步步亮起绿色 `✓`！
4. 在右窗新增一款“桂花拿铁”或下架某款咖啡，左窗切回点单页立刻同步生效！

---

## 六、 下一阶段预告（阶段 4：正式云端开业！）

🎉 到这里，**本地开发阶段（EP01 ~ EP09）已全部完工**！但目前这套咖啡店只能在你的电脑 `localhost` 上自己玩，朋友用手机还打不开。  
从下一集 **EP10《买台云主机当门店：初识 Linux 与远程连接》** 开始，我们正式进入**阶段 4：裸机云端部署**，一步步把你的咖啡店部署到真实 Linux 云服务器 + Nginx + HTTPS 上，让全世界用手机都能打开点单！
