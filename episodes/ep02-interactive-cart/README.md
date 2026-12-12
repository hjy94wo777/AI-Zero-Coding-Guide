# EP02：让菜单活起来：看懂 JS 交互原理并做出选规格与购物车

> **所属系列**：《AI时代编程指南》第一季《从零开一家线上咖啡店》  
> **本集目录**：`episodes/ep02-interactive-cart/`  
> **零门槛承诺**：依然**不需要安装任何开发环境**，直接双击 `index.html` 即可运行！本集补齐前端三件套最后一块拼图——**JavaScript（肌肉与神经）**。

---

## 一、 本集两步走路线

```text
episodes/ep02-interactive-cart/src/
├── 01-mini-demo/        # 第 1 步（先看这个！）：25 行极简 JS，看懂“点按钮 → 算总价 → 改画面”
│   ├── index.html
│   ├── style.css
│   └── app.js
└── 02-full-cart/        # 第 2 步（再看这个！）：AI 升级完整交互版（分类筛选 + 规格弹窗 + 购物车抽屉 + 模拟取餐码）
    ├── index.html
    ├── style.css
    └── app.js
```

---

## 二、 第 1 步：25 行极简案例看懂 JavaScript 怎么工作

如果说 EP01 的 `HTML` 是骨架、`CSS` 是皮肤，那 **`JavaScript (JS)` 就是肌肉和神经**——负责听用户的操作（点击、输入）、算数据、改画面。

打开 [01-mini-demo/index.html](file:///Users/hujianyu/Desktop/AI时代编程指南/episodes/ep02-interactive-cart/src/01-mini-demo/index.html) 和 [01-mini-demo/app.js](file:///Users/hujianyu/Desktop/AI时代编程指南/episodes/ep02-interactive-cart/src/01-mini-demo/app.js)，你只需要掌握这 **1 根连接线 + 3 步固定套路**：

```mermaid
flowchart LR
    subgraph HTML["index.html（骨架）"]
        BTN["&lt;button id='buy-btn'&gt;+ 来一杯&lt;/button&gt;"]
        CNT["&lt;strong id='count'&gt;0&lt;/strong&gt;"]
        SCR["&lt;script src='app.js'&gt;&lt;/script&gt;"]
    end

    subgraph JS["app.js（肌肉与神经）"]
        S1["① 存数据<br/>let count = 0"]
        S2["② 找元素<br/>getElementById('buy-btn')"]
        S3["③ 监听点击 → 改数据 → 刷画面<br/>addEventListener('click', ...)"]
    end

    SCR -. "文件联动（放 &lt;/body&gt; 前）" .-> JS
    BTN -- "通过 id 身份证被 JS 抓到" --> S2
    S2 --> S3
    S1 --> S3
    S3 -- "把新数字写回网页" --> CNT
```

### 不背语法，只记 4 个关键词直觉

| JS 写法 | 大白话作用 | 在极简案例里干嘛用 |
| :--- | :--- | :--- |
| `<script src="app.js"></script>` | 把 JS 文件连到网页上（放 `</body>` 前，等骨架画完再执行） | 启动 `app.js` |
| `const` / `let` | 存数据（`const` 固定不变，`let` 以后会变） | `UNIT_PRICE = 22`、`count = 0` |
| `document.getElementById("...")` | 凭 HTML 里的 `id` 身份证，把按钮或文字区抓到手里 | 抓住 `buy-btn`、`count`、`total` |
| `addEventListener("click", ...)` | 派个哨兵盯着按钮，一旦被点击就执行里面的逻辑 | 点一次 `+ 来一杯`，`count + 1` 并重算总价 |

> **核心思维（非常关键）**：在现代前端里，永远是 **“数据变了 → 重新渲染画面”**，而不是直接去硬改网页文字。这个思想会在 EP04 的 React 里被无限放大！

---

## 三、 第 2 步：用 AI 升级成完整可点单的咖啡店

看懂 25 行极简版后，打开 [02-full-cart/index.html](file:///Users/hujianyu/Desktop/AI时代编程指南/episodes/ep02-interactive-cart/src/02-full-cart/index.html) 体验完整交互：
1. **分类筛选**：点击“经典意式 / 燕麦奶咖 / 清爽特调”即时切换菜单；
2. **规格弹窗**：选冷热、甜度、杯型（大杯自动 `+¥4`），单价实时联动；
3. **右侧购物车抽屉**：同款同规格自动合并，支持 `+ / -` 改数量、一键清空、实时算总价；
4. **模拟下单**：点击结算生成模拟取餐码 `A001`！

### 只需要看清 `02-full-cart/app.js` 的 4 大分区（不用逐行读）
1. **数据区**：`MENU_ITEMS`（6 款咖啡数据数组）+ `cart`（购物车数组）
2. **菜单渲染 & 分类筛选**：把数组画成卡片，按分类过滤
3. **规格弹窗**：打开弹窗 → 选中规格 → 重算单价 → 塞进 `cart` 数组
4. **购物车抽屉**：统计总杯数/总价、增减数量、模拟结算

---

## 四、 给 AI 的核心 Prompt 示范

### 1. 先让 AI 写极简 JS 入门版
```text
基于我现有的“冰萃美式”极简 HTML/CSS 页面，请帮我新增一个不超过 30 行的 app.js：
1. 点击“+ 来一杯”按钮，已点杯数加 1，总价按每杯 22 元实时更新；
2. 增加一个“清空”按钮，点击归零；
3. 按“① 存数据 → ② 通过 id 找元素 → ③ 监听点击更新画面”的三段结构写，并加简短中文注释。
```

### 2. 让 AI 升级成完整规格弹窗与购物车（学会“按交互流提需求”）
```text
请基于 EP01 的 6 款咖啡完整页面，新增 app.js 实现完整本地点单交互，要求：
1. 咖啡数据统一放在 app.js 的 MENU_ITEMS 数组里，由 JS 动态渲染卡片，并支持顶部分类标签筛选；
2. 点击任意咖啡“+ 选规格”弹出规格框：可选温度、甜度、杯型（中杯 +¥0，大杯 +¥4），弹窗内单价实时变化；
3. 右下角增加悬浮购物车按钮（带数量角标和总价），点击滑出右侧购物车抽屉，支持同规格合并、加减数量、清空和“模拟下单”生成取餐码（如 A001）；
4. 纯原生 HTML/CSS/JS，零外部依赖，双击 index.html 即可运行。
```

---

## 五、 3 分钟小课堂：报错排查神器 + 埋下两大真实痛点

### 1. AI 写的 JS 没反应怎么办？打开 Console（控制台）！
右键网页 → **检查（Inspect）** → 切到 **Console（控制台）** 标签：
- 我们在 `01-mini-demo/app.js` 里故意留了一行 `console.log(...)`，每次点按钮都会在控制台打印最新杯数和总价。
- 以后 AI 改出 Bug，把控制台里的**红色报错信息**完整复制丢给 AI，99% 都能一秒定位修复！

### 2. 做完这一集，请立刻做两个“扎心小实验”
1. **实验一（刷新页面）**：加 3 杯咖啡进购物车，按一下浏览器刷新——**全清空了！**
   - *原因*：现在的 `cart` 数组只存在浏览器的**内存**里，刷新网页内存就释放了。（这就是为什么阶段 3 必须请来 **Python 后端 + 数据库** 记账！）
2. **实验二（看看代码长度）**：打开 `02-full-cart/app.js`，光一个菜单 + 购物车就已经 270+ 行代码了！如果接下来还要加**登录页、订单列表页、店长后台页**，全塞在原生 JS 里很快就会改崩、一团乱麻。
   - *解法*：这就自然引出了下一集 **EP03（搭建工程工作台 + Git 存档防改崩）** 和 **EP04（用 React 组件化重构）**！
