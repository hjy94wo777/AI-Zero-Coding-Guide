# EP04：单文件改不动了？用 React 乐高积木重构咖啡店

> **所属系列**：《AI时代编程指南》第一季《从零开一家线上咖啡店》  
> **本集目录**：`episodes/ep04-react-refactor/`  
> **本集目标**：不堆砌几十个 React 概念，只讲透 **3 个核心心法（组件、状态 `useState`、传参 `props`）**，然后把 EP02 的 270 行原生 JS 重构成干净的 React 乐高积木工程！  
> **想系统深挖？**：React 的 `useEffect`、`useContext`、列表 `key` 原理等细节已单独拆分到 [番外篇 Bonus-03](file:///Users/hujianyu/Desktop/AI时代编程指南/Season1-从零开一家线上咖啡店-大纲规划.md)，正片保持轻快不卡壳。

---

## 一、 为什么需要 React？（先看痛点）

回想 EP02 的 `02-full-cart/app.js`：
- 菜单、弹窗、购物车全部挤在一个文件里，动不动就要写 `getElementById`、`innerHTML` 手动拼 HTML 字符串；
- 接下来要加“登录页、订单页、店长后台”，单文件很快就会膨胀到上千行，AI 改一个按钮都可能把别处改崩。

**React 只用一件事就解决了这些问题：把网页拆成“乐高积木（组件）”，并且让“数据变化自动驱动画面更新”。**

---

## 二、 先看 30 行极简 React，彻底懂 3 个核心概念

打开独立极简工程 [01-mini-demo/src/App.jsx](file:///Users/hujianyu/Desktop/AI时代编程指南/episodes/ep04-react-refactor/01-mini-demo/src/App.jsx)（和 EP02 的 `01-mini-demo/app.js` 左右对比）：

| 对比维度 | EP02 原生 JS（手动档） | EP04 React（自动档） |
| :--- | :--- | :--- |
| **存数据** | `let count = 0;` | `const [count, setCount] = useState(0);` |
| **找元素** | 写一堆 `document.getElementById("...")` | **完全不需要！** 直接在 JSX 里写 `{count}` |
| **改画面** | 每次改完数据，必须手动调用 `render()` 改 `textContent` | 只要调 `setCount(count + 1)`，**React 自动刷新画面** |

### 新手只需要记住这 3 个词：
1. **组件（Component）**：一个独立的 `.jsx` 文件，就是一块乐高积木（例如 `CoffeeCard.jsx`）。
2. **状态（`useState`）**：积木里会变化的数据（比如当前选中了哪个分类、购物车数组里有哪些咖啡）。**改状态 = 自动刷新画面**。
3. **传参（`props`）**：父积木给子积木递材料（比如 `App.jsx` 把单杯咖啡数据 `item` 传给 `<CoffeeCard item={item} />`）。

---

## 三、 完整 React 咖啡店工程目录拆解（重点看结构！）

本集两个工程完全独立，互不干扰：

```text
episodes/ep04-react-refactor/
├── 01-mini-demo/                 # 第 1 步：极简 30 行 React 计数器工程（纯享入门）
│   └── src/
│       ├── main.jsx
│       ├── App.jsx               # 30 行极简案例
│       └── styles.css
└── 02-coffee-react/              # 第 2 步：正式组件化咖啡店工程
    ├── package.json              # 依赖清单（React 19 + Vite 6）和启动命令
    ├── index.html                # 唯一的空壳网页（里面只有一个 <div id="root">）
    ├── vite.config.js            # 本地开发服务器与打包配置（监听 5173 端口）
    └── src/
        ├── main.jsx              # 入口：把 <App /> 挂进 index.html 的 root 盒子里
        ├── App.jsx               # 总指挥：管理购物车、分类筛选等核心状态，拼装各积木
        ├── data/
        │   └── menu.js           # 纯数据层（EP06 将无缝替换为 Python 后端接口）
        └── components/           # 乐高积木仓库
            ├── CoffeeCard.jsx    # 单张咖啡卡片（只负责展示 1 杯咖啡）
            ├── SpecModal.jsx     # 规格弹窗（只负责选冰/热/糖度/杯型）
            └── CartDrawer.jsx    # 购物车抽屉（只负责展示已选列表和加减数量）
```

```mermaid
flowchart TD
    APP["App.jsx（总指挥：管理 cart / activeCategory 状态）"]
    DATA["data/menu.js（菜单数据）"]
    CARD["components/CoffeeCard.jsx（单张咖啡卡片）"]
    MODAL["components/SpecModal.jsx（规格弹窗）"]
    CART["components/CartDrawer.jsx（购物车抽屉）"]

    DATA --> APP
    APP -- "props: item, onSelect" --> CARD
    APP -- "props: product, onConfirm" --> MODAL
    APP -- "props: cart, onChangeQty" --> CART
```

---

## 四、 给 AI 的核心 Prompt 示范（学会指挥 AI 做重构）

```text
请将我 EP02 的纯 HTML/CSS/JS 咖啡店重构为 Vite + React 项目，要求：
1. 保持原有“晨光咖啡”暖色调视觉风格和全部交互功能（分类筛选、规格弹窗动态加价、购物车抽屉、模拟下单）完全不变；
2. 按职责拆分清晰的组件目录：
   - src/data/menu.js（咖啡数据与杯型配置）
   - src/components/CoffeeCard.jsx（单张商品卡片）
   - src/components/SpecModal.jsx（规格选择弹窗）
   - src/components/CartDrawer.jsx（右侧购物车抽屉）
   - src/App.jsx（组装页面并管理购物车与筛选状态）
3. 代码保持简洁易读，只使用基础的 useState 和 props，不要引入 Redux 等复杂状态库。
```

---

## 五、 本地运行、编译打包与 CS 知识点 3 分钟小课堂

### 1. 本地开发运行（先激活项目隔离环境）
```bash
# 在仓库根目录激活隔离环境
source scripts/use-env.sh

# 第 1 步：运行 30 行极简 React 入门版（首次运行如无 node_modules，先执行 npm install）
cd episodes/ep04-react-refactor/01-mini-demo
npm install
npm run dev

# 第 2 步：按 Ctrl+C 停止后，切到正式组件化咖啡店工程
cd ../02-coffee-react
npm install
npm run dev
```
终端会出现 `http://localhost:5173`，用浏览器打开即可分别体验极简版与正式版！

### 2. 编译与生产打包过程（`npm run build`）
开发时我们用 `npm run dev`（边改边看、实时热更新）；当准备验收或后续部署到 Nginx 服务器时，需要把 React 的 `.jsx` 源码**编译打包**成浏览器直接能跑的纯静态文件：

```bash
# 在 01-mini-demo 或 02-coffee-react 目录下执行编译打包
npm run build

# （可选）本地预览打包后的正式成品（默认监听 http://localhost:4173）
npm run preview
```

编译成功后，目录里会自动生成一个 **`dist/`** 文件夹，结构如下：
```text
dist/
├── index.html                  # 压缩后的入口网页
└── assets/
    ├── index-xxxxxxxx.css      # 合并压缩后的样式文件
    └── index-xxxxxxxx.js       # 把所有 .jsx 与 React 编译合并后的纯 JS 文件
```

> **为什么一定要理解 `dist/` 编译产物？**
> - **开发态（`npm run dev`）**：靠 Vite 实时翻译 `.jsx`，只适合写代码时在自己电脑上看；
> - **生产态（`npm run build`）**：Vite 把所有组件翻译、合并、压缩成纯静态 `HTML + CSS + JS` 放进 `dist/`。到了 **EP12（Nginx 部署）**，我们放到云服务器上的其实就是这个 `dist/` 文件夹！

### 3. CS 知识点：为什么不能双击 `index.html` 了？什么是 `localhost:5173`？
- **为什么需要 Vite 开发服务器？** 浏览器只认识原生的 HTML/CSS/JS，不认识 React 的 `.jsx` 写法。Vite 就像一个**实时同声传译**，在你改完代码按保存的瞬间，把 `.jsx` 翻译成浏览器能懂的 JS 并自动刷新页面（热更新 HMR）。
- **`localhost` 与 `5173` 端口是什么？**
  - `localhost`（等同于 `127.0.0.1`）就是“**你自己的这台电脑**”（本机回环地址）。
  - `5173` 是**端口号**（可以理解成你电脑这栋大楼里的 **5173 号房间**）。以后我们的 React 前端住 5173 室，Python 后端住 8000 室，互不打架！

---

## 六、 下一集预告

现在我们的咖啡店已经拆成了清爽的 React 乐高积木！  
下一集 **EP05《完整前端流转：登录页、下单页与店长端 UI》**，我们给咖啡店加上前端路由，一次配齐**登录页、顾客点单页、取餐码订单页、店长管理后台**四大页面，为阶段 3 接入 Python FastAPI 后端做好全部准备！
