# EP06：给咖啡店请个后厨：FastAPI 跑通第一个接口（首次全栈联调 + CORS 跨域）

> **所属系列**：《AI时代编程指南》第一季《从零开一家线上咖啡店》  
> **本集目录**：`episodes/ep06-fastapi-hello/`  
> **本集里程碑**：正式跨入**阶段 3（Python 后端）**！先用 20 行极简代码认识 FastAPI 和自带的 `/docs` 可视化接口文档，再把 React 前端和 Python 后端真正接通，并亲手攻克全栈人生第一大坑——**CORS 跨域报错**！

---

## 一、 本集目录结构（标准前后端分离架构）

```text
episodes/ep06-fastapi-hello/
├── 01-mini-fastapi/              # 第 1 步（纯享入门！）：只有 20 行 main.py，认识 API、JSON 与 /docs
│   └── main.py
└── 02-fullstack-menu/            # 第 2 步（正式前后端分离工程！）
    ├── backend/                  # Python FastAPI 后厨（住 8000 号房间）
    │   ├── main.py               # 提供 GET /api/health、GET /api/menu + CORS 白名单
    │   └── requirements.txt      # 后端依赖清单
    └── frontend/                 # React 前端门面（住 5173 号房间）
        └── src/services/api.js   # 【重点】只改了 getMenuApi() 一处，从 Mock 切换为真 fetch！
```

---

## 二、 第 1 步：20 行看懂什么是“后端接口（API）”

打开 [01-mini-fastapi/main.py](file:///Users/hujianyu/Desktop/AI时代编程指南/episodes/ep06-fastapi-hello/01-mini-fastapi/main.py)，你只需要记住 3 件事：
1. `@app.get("/api/coffee")`：相当于在后厨门口挂一块牌子——“有人发 `GET /api/coffee` 请求，就执行下面这个函数”；
2. `return {"name": "冰萃美式", "price": 22}`：Python 字典会自动被 FastAPI 转成 **JSON**（前后端通用的数据语言）；
3. **FastAPI 杀手锏 `/docs`**：启动后端后打开 `http://localhost:8000/docs`，不用写任何测试代码，直接点 **Try it out → Execute** 就能可视化测试接口！

---

## 三、 第 2 步：前后端首次真实联调与 HTTP / CORS 3 分钟小课堂

```mermaid
sequenceDiagram
    participant FE as React 前端<br/>(http://localhost:5173)
    participant BE as FastAPI 后端<br/>(http://localhost:8000)

    FE->>BE: HTTP GET /api/menu<br/>Header: Origin: http://localhost:5173
    Note over BE: 检查 CORS 白名单：<br/>5173 在允许列表里 ✅
    BE-->>FE: HTTP 200 OK<br/>Access-Control-Allow-Origin: http://localhost:5173<br/>Body: [6 款咖啡 JSON 数组]
    Note over FE: React 收到 JSON 自动渲染 6 张卡片！
```

### 1. HTTP 协议 1 分钟极简速懂
浏览器和服务器对话靠的是 **HTTP 协议**，记住 4 个高频词就够了：
- **URL**：请求哪个接口地址（如 `http://localhost:8000/api/menu`）；
- **Method（请求方法）**：`GET` = 查数据（拉菜单），`POST` = 交新数据（下单/登录）；
- **JSON Body**：来回传递的数据包裹；
- **状态码**：`200` 一切正常、`404` 找不到路径、`500` 后端代码报错了。

### 2. 全栈新手 100% 会踩的坑：CORS 跨域报错！
- **为什么会报错？** 浏览器有一条安全规定叫**同源策略**——只要**协议、域名、端口**三者有任何一个不同，就叫“跨域”。我们的 React 在 `5173` 端口，FastAPI 在 `8000` 端口，端口不同就会被浏览器拦截！
- **怎么解决？** 由**后端**在响应头里明确放行（见 `backend/main.py` 里的 `CORSMiddleware`）。
- **强烈推荐做一个 10 秒实验**：把 `backend/main.py` 里的 `app.add_middleware(CORSMiddleware, ...)` 暂时注释掉，保存后刷新 `http://localhost:5173`，打开浏览器 Console 亲眼看一眼那个大名鼎鼎的红色 `blocked by CORS policy` 报错，再取消注释秒修！

---

## 四、 给 AI 的核心 Prompt 示范（学会“先定接口契约”）

```text
请帮我把咖啡店项目升级为前后端分离结构（backend/ + frontend/）：
1. 在 backend/main.py 用 Python FastAPI 编写两个接口：
   - GET /api/health：返回 {"status": "ok"}
   - GET /api/menu：返回 6 款咖啡的 JSON 数组，字段名严格与前端现有 CoffeeCard 保持一致（id/name/category/tag/emoji/coverClass/price/desc/temps/sugars/isAvailable）；
2. 在 FastAPI 中配置 CORSMiddleware，允许 http://localhost:5173 和 http://127.0.0.1:5173 跨域访问；
3. 只修改前端 src/services/api.js 中的 getMenuApi()，用 fetch 向 http://localhost:8000/api/menu 请求真实数据，其他页面组件尽量不要改动。
```

---

## 五、 本地运行与联调步骤（需要开 2 个终端窗口）

### 1. 先跑第 1 步极简 FastAPI（单终端）
```bash
source scripts/use-env.sh
cd episodes/ep06-fastapi-hello/01-mini-fastapi
uvicorn main:app --reload --port 8000
```
打开浏览器访问 `http://localhost:8000/docs` 体验可视化接口文档（体验完按 `Ctrl+C` 停止）。

### 2. 再跑第 2 步前后端完整联调（开 2 个终端）
**终端 A（启动 Python 后厨，8000 端口）**：
```bash
source scripts/use-env.sh
cd episodes/ep06-fastapi-hello/02-fullstack-menu/backend
uvicorn main:app --reload --port 8000
```

**终端 B（启动 React 门面，5173 端口）**：
```bash
source scripts/use-env.sh
cd episodes/ep06-fastapi-hello/02-fullstack-menu/frontend
npm run dev
```

打开 `http://localhost:5173`，右键 **检查 → Network（网络）** 刷新页面，亲眼看到那条绿色的 `200 OK` 的 `menu` 请求——恭喜，你已经是一名**真正打通前后端联调的全栈开发者**了！

### 3. 前端编译打包验证（可选）
```bash
cd episodes/ep06-fastapi-hello/02-fullstack-menu/frontend
npm run build
```

---

## 六、 下一集预告

现在菜单已经是从 Python 后端拉出来的了，但菜单还只是写在 `main.py` 里的一个 Python 列表，订单也还没真正存进后端。  
下一集 **EP07《把订单记进账本：SQLite 实现下单与取餐码》**，我们给后厨配上一本真正的账本——**SQLite 数据库**，实现商品入库、真实 `POST /api/orders` 下单生成取餐码，做到**刷新网页甚至重启电脑，订单都稳稳存在！**
