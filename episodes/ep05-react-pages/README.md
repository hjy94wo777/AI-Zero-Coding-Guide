# EP05：完整前端流转：登录页、下单页与店长端 UI（前端路由 + Mock 接口层）

> **所属系列**：《AI时代编程指南》第一季《从零开一家线上咖啡店》  
> **本集目录**：`episodes/ep05-react-pages/`  
> **核心理念**：真实商业开发采用**“前后端分离 + 前端先行”**。本集不接真实后端，而是用前端路由配齐 4 大核心页面，并把所有数据读写收口到 `src/services/api.js`（Mock 假数据层）——到了阶段 3（EP06~EP09）写好 Python FastAPI 后，**页面 UI 一行不用大改，只换 `api.js` 即可无缝切真后端！**

---

## 一、 本集两个完全独立的工程

```text
episodes/ep05-react-pages/
├── 01-mini-router/            # 第 1 步（纯享入门！）：35 行极简前端路由演示
│   └── src/
│       ├── main.jsx           # 用 <BrowserRouter> 包裹应用
│       ├── App.jsx            # 只讲 3 个标签：<Link>、<Routes>、<Route>
│       └── styles.css
└── 02-coffee-react/           # 第 2 步（正式工程！）：完整 4 页面咖啡店 + Mock 接口层
    └── src/
        ├── App.jsx            # 路由总表（/login、/、/orders、/admin）+ 角色路由守卫
        ├── services/
        │   └── api.js         # 【架构亮点】Mock 接口层（EP06~EP09 唯一要替换真接口的文件）
        ├── data/
        │   └── menu.js        # 初始菜单与订单状态定义
        ├── components/        # 通用积木：Navbar / CoffeeCard / SpecModal / CartDrawer
        └── pages/             # 4 个独立业务页面
            ├── LoginPage.jsx  # 登录页（支持 customer / admin 账号一键演示）
            ├── MenuPage.jsx   # 顾客点单页
            ├── OrdersPage.jsx # 我的订单 & 取餐码进度条页
            └── AdminPage.jsx  # 店长后台（订单状态推进 + 商品上下架/新增新品）
```

---

## 二、 第 1 步：35 行看懂前端路由（SPA 单页应用）

打开 [01-mini-router/src/App.jsx](file:///Users/hujianyu/Desktop/AI时代编程指南/episodes/ep05-react-pages/01-mini-router/src/App.jsx)，只记这 **3 个标签**：

| 标签 | 大白话作用 | 咖啡店里的例子 |
| :--- | :--- | :--- |
| `<BrowserRouter>` | 装在 `main.jsx` 最外层的“总电源”，让全站支持路由切换 | 赋予整个应用感知网址变化的能力 |
| `<Link to="/orders">` | 代替传统 `<a href>`，点击切换网址但**不整页刷新白屏** | 顶部导航栏点击切到“我的订单” |
| `<Routes>` & `<Route>` | 网址和页面的“映射表” | `/orders` → 显示 `<OrdersPage />` |

### CS 知识点：什么是 SPA（单页应用）？
- 传统网站每点一个链接，浏览器都要向服务器重新下载一整套新 HTML，屏幕会闪一下白屏；
- **React SPA** 只在首次打开时下载一个 `index.html`，后面点导航栏切 `/orders`、`/admin` 时，浏览器**没有重新向服务器要网页**，而是 React 在本地瞬间把旧页面组件换成新页面组件（这就是为什么左上角刷新图标不会转圈！）。
- *(伏笔：到了 EP12 用 Nginx 部署时，因为服务器上其实只有这一个 `index.html`，我们必须配一行 `try_files` 才能防止刷新 `/orders` 报 404！)*

---

## 三、 第 2 步：完整 4 页面架构与 Mock 接口层设计

```mermaid
flowchart LR
    subgraph Pages["src/pages/（4 个业务页面）"]
        P1["/login<br/>LoginPage"]
        P2["/<br/>MenuPage"]
        P3["/orders<br/>OrdersPage"]
        P4["/admin<br/>AdminPage（仅店长）"]
    end

    API["src/services/api.js<br/>（统一接口层）"]
    MOCK["EP05：本地内存 Mock 假数据"]
    REAL["EP06~EP09：Python FastAPI 真后端"]

    Pages --> API
    API -. "当前阶段" .-> MOCK
    API -. "下一阶段无缝替换" .-> REAL
```

### 体验完整双角色闭环（推荐按这个顺序点一遍）
1. 进入 `/login`，点 **🙂 顾客账号一键登录**（账号 `customer`，密码 `123`）；
2. 在 `/` 点单页选一杯咖啡加入购物车 → 确认下单 → 自动跳到 `/orders` 看到取餐码 `A002` 与四步进度条；
3. 点右上角“退出”，改点 **🧑‍🍳 店长账号一键登录**（账号 `admin`，密码 `123`）；
4. 自动进入 `/admin` 店长后台：点击 **“推进到「制作中」→”**，再试着上架一款新品或下架某款咖啡，切回点单页立刻生效！

---

## 四、 给 AI 的核心 Prompt 示范

```text
请基于我 EP04 的 02-coffee-react 工程，引入 react-router-dom 升级为完整 4 页面前端原型：
1. 新增 4 个页面放在 src/pages/：
   - /login（LoginPage）：账号密码登录 + 顾客(customer)/店长(admin)一键体验按钮；
   - /（MenuPage）：保留原有分类筛选、规格弹窗与购物车，下单后自动跳 /orders；
   - /orders（OrdersPage）：展示取餐码（如 A001）与四步状态进度条（待制作→制作中→待取餐→已完成）；
   - /admin（AdminPage）：仅店长可进，支持推进订单状态、商品上下架和表单新增新品；
2. 把所有数据读写（loginApi / getMenuApi / createOrderApi / getOrdersApi / updateOrderStatusApi / toggleProductApi / addProductApi）全部收口到独立的 src/services/api.js（本集先用内存 Mock 实现），方便下一集无缝切换 Python FastAPI 后端。
```

---

## 五、 本地运行与编译打包

### 1. 启动开发服务器（先激活项目隔离环境）
```bash
# 在仓库根目录激活隔离环境
source scripts/use-env.sh

# 第 1 步：体验 35 行极简路由演示
cd episodes/ep05-react-pages/01-mini-router
npm install
npm run dev

# 第 2 步：按 Ctrl+C 停止后，启动完整 4 页面咖啡店工程
cd ../02-coffee-react
npm install
npm run dev
```

### 2. 编译与生产打包（验证 `dist/` 产物）
```bash
# 在 01-mini-router 或 02-coffee-react 目录下执行
npm run build

# （可选）本地预览打包后的生产成品（默认监听 http://localhost:4173）
npm run preview
```

---

## 六、 下一集预告（前端阶段完美收官 → 正式进入 Python 后端！）

恭喜！到这里**阶段 2（现代 React 前端）已经全部打通**。  
如果你现在刷新一下浏览器，会发现刚才新下的订单和上架的新品又变回初始状态了——因为 `api.js` 目前只是内存里的假数据。

下一集 **EP06《给咖啡店请个后厨：FastAPI 跑通第一个接口》**，我们正式请出 AI 时代最火的 **Python + FastAPI**，写出第一个真实后端接口，并亲手解决前后端联调人生第一大坑——**CORS 跨域报错**！
