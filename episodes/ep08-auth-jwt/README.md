# EP08：谁点了这杯咖啡？用户登录与角色鉴权（bcrypt + JWT）

> **所属系列**：《AI时代编程指南》第一季《从零开一家线上咖啡店》  
> **本集目录**：`episodes/ep08-auth-jwt/`  
> **本集里程碑**：彻底堵死“随便填个用户名就能冒充店长”的安全漏洞！我们在 PostgreSQL 16 新增 `users` 用户表，使用 **`bcrypt` 单向哈希**保护密码，并通过 **JWT Token + FastAPI 依赖注入**实现真实的登录、注册、`401/403` 权限拦截与刷新不掉线！

---

## 一、 本集两阶段独立目录结构

```text
episodes/ep08-auth-jwt/
├── 01-mini-jwt/                  # 第 1 步（纯享入门！）：35 行脚本直观演示 bcrypt 哈希 + JWT 签发与防篡改
│   └── demo.py
└── 02-fullstack-auth/            # 第 2 步（正式全栈工程！）
    ├── backend/
    │   ├── .env.example          # 新增 JWT_SECRET 防伪密钥配置
    │   ├── auth.py               # 【核心新模块】密码哈希、JWT 签发/验签、get_current_user(401)、require_admin(403)
    │   ├── models.py             # 新增 User 表（password_hash 绝不存明文，role 区分 customer / admin）
    │   ├── schemas.py            # RegisterIn / LoginIn / OrderCreateIn（下单不再由前端传 username！）
    │   ├── seed.py               # 自动初始化 6 款咖啡 + 预置 customer/123 与 admin/123 演示账号
    │   └── main.py               # 新增 /api/auth/register、/api/auth/login、/api/auth/me + 订单权限隔离
    └── frontend/
        ├── src/services/api.js   # Token 存 localStorage + authFetch 自动附加 Authorization: Bearer <token>
        ├── src/App.jsx           # 刷新自动调用 /api/auth/me 恢复登录态；店长访问 / 或 /orders 自动重定向 /admin
        ├── src/components/Navbar.jsx # 店长登录后仅展示「店长后台」，隐藏顾客点单/我的订单入口
        ├── src/pages/MenuPage.jsx    # 购物车同步存入 localStorage（morning_brew_cart），刷新页面商品不丢失
        └── src/pages/LoginPage.jsx   # 支持“登录 / 注册新顾客”切换 + 保留一键演示账号
```

---

## 二、 CS 知识点 3 分钟小课堂：HTTP 无状态、密码哈希与 JWT

### 1. HTTP 是“金鱼记忆”（无状态）—— 服务器怎么记住你是谁？
每次 HTTP 请求在服务器眼里都是陌生人。前后端分离项目最主流的解决方案是 **JWT（JSON Web Token）**，就像游乐园的**防伪手环**：

```mermaid
sequenceDiagram
    participant FE as React 前端
    participant BE as FastAPI 后端 (auth.py)
    participant DB as PostgreSQL (users 表)

    FE->>BE: 1. POST /api/auth/login (customer / 123)
    BE->>DB: 查出用户与 bcrypt 哈希值
    BE->>BE: verify_password("123", hash) ✅
    BE-->>FE: 2. 返回签名的 JWT 通行证（Token）
    Note over FE: 存进 localStorage

    FE->>BE: 3. POST /api/orders<br/>Header: Authorization: Bearer <JWT>
    BE->>BE: 用 JWT_SECRET 验签 → 认出是 customer ✅
    BE-->>FE: 4. 201 Created（返回取餐码 A001）
```

### 2. 三个必懂安全常识（零基础也能秒懂）
1. **为什么数据库绝不能存明文密码？**  
   一旦数据库泄露，黑客就能直接拿密码去撞库。用 **`bcrypt` 单向哈希**把 `123` 变成 `$2b$12$luYXQbaX...`（不可逆乱码），即使店长自己打开 PostgreSQL 表也看不出顾客的原密码！
2. **`401 Unauthorized` vs `403 Forbidden` 有什么区别？**
   - **`401`（你是谁？）**：没带 Token 或 Token 过期/伪造 → 门卫让你先去登录；
   - **`403`（我知道你是谁，但你没权限！）**：普通顾客（`customer`）带着合法 Token 想闯 `/api/admin/...` 店长后台 → 门卫直接拦下！
3. **下单接口为什么不能信前端传的 `username`？**  
   前端代码跑在用户自己浏览器里，谁都可以改请求体。EP08 的 `POST /api/orders` 彻底删掉了入参里的 `username`，**下单人身份 100% 由后端从验签通过的 JWT 里取出来**，彻底杜绝冒充！

---

## 三、 给 AI 的核心 Prompt 示范

```text
请基于我 EP07 的 PostgreSQL 16 全栈咖啡店，增加完整的用户注册、登录与角色权限隔离：
1. 后端 models.py 新增 User 表（username 唯一、name、password_hash、role 默认 customer）；seed.py 预置 customer/123 与 admin/123 演示账号（密码必须使用 bcrypt 哈希，绝不存明文）；
2. 新增 auth.py 封装：bcrypt 密码哈希校验、PyJWT 签发与验签、FastAPI 依赖注入 get_current_user（未登录返回 401）和 require_admin（非店长返回 403）；
3. 新增 POST /api/auth/register、POST /api/auth/login、GET /api/auth/me；改造 POST /api/orders 与 GET /api/orders 必须带 Bearer Token，下单人从 Token 解析，顾客只能查自己订单，店长可查全店订单；
4. 前端 api.js 将 Token 存入 localStorage 并封装 authFetch 自动附加 Authorization: Bearer <token>，App.jsx 刷新时调用 /api/auth/me 恢复登录态，LoginPage 支持登录与注册切换。
```

---

## 四、 本地运行与实测验证步骤

### 1. 先跑第 1 步极简 `bcrypt + JWT` 演示
```bash
source scripts/use-env.sh
cd episodes/ep08-auth-jwt/01-mini-jwt
python demo.py
```
亲眼看终端打印：`123` 加密后的乱码、三段式 JWT 通行证，以及篡改最后一个字符立刻触发 `InvalidSignatureError`！

### 2. 再跑第 2 步完整鉴权全栈联调
```bash
# 确保隔离版 PostgreSQL 16 已启动
source scripts/use-env.sh
bash scripts/pg-local.sh start

# 终端 A：启动后端（8000 端口）
cd episodes/ep08-auth-jwt/02-fullstack-auth/backend
uvicorn main:app --reload --port 8000

# 终端 B：启动前端（5173 端口）
source scripts/use-env.sh
cd episodes/ep08-auth-jwt/02-fullstack-auth/frontend
npm run dev
```
**推荐体验的 4 个高光测试**：
1. 打开 `http://localhost:5173/login`，切换到“注册新顾客”注册你自己的账号；
2. 选 2 杯咖啡加入购物车后**直接刷新浏览器**——登录态没掉，购物车里的 2 杯咖啡也稳稳还在（均由 `localStorage` 持久化）！
3. 切换店长账号（`admin/123`）登录——顶部导航栏只保留**「店长后台」**，手动输入 `/` 也会自动跳回 `/admin`，角色体验彻底隔离；
4. 在终端运行 `bash scripts/pg-local.sh inspect`，看一眼 PostgreSQL 的 `users` 表——里面存的密码全是 `$2b$12$...` 加密乱码！

### 3. 前端编译打包验证（可选）
```bash
cd episodes/ep08-auth-jwt/02-fullstack-auth/frontend
npm run build
```

---

## 五、 下一集预告

现在顾客端、数据库持久化和 JWT 角色权限门禁已经全部跑通！只差最后一块拼图——店长后台的“推进订单状态”和“商品上下架/新增新品”还在用前端 Mock。  
下一集 **EP09《店长后台闭环：接单、改状态与商品上下架》**，我们把 `/api/admin/*` 全部接通 PostgreSQL，让**本地全栈 MVP 100% 闭环**！
