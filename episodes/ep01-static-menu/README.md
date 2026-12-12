# EP01：零环境 5 分钟开张！看懂 HTML/CSS 联动并做出线上咖啡菜单

> **所属系列**：《AI时代编程指南》第一季《从零开一家线上咖啡店》  
> **本集目录**：`episodes/ep01-static-menu/`  
> **零门槛承诺**：这一集**不需要安装任何开发环境、不敲命令行**，双击就能在浏览器打开。我们先用 **25 行极简案例** 看懂 HTML 基础结构与 CSS 联动，再用 AI 一键升级成完整的精品咖啡店页面！

---

## 一、 本集两步走路线

```text
episodes/ep01-static-menu/src/
├── 01-mini-demo/        # 第 1 步（先看这个！）：25 行极简“冰美式卡片”，彻底搞懂 HTML 与 CSS 怎么配合
│   ├── index.html
│   └── style.css
└── 02-full-menu/        # 第 2 步（再看这个！）：用 AI 扩容成的 6 款精品咖啡完整门店首页
    ├── index.html
    └── style.css
```

---

## 二、 第 1 步：用 25 行极简案例看懂 HTML 基础（不死背，看结构）

打开 [01-mini-demo/index.html](file:///Users/hujianyu/Desktop/AI时代编程指南/episodes/ep01-static-menu/src/01-mini-demo/index.html)，先认识 HTML 文件的**两大分区**：

```mermaid
flowchart TD
    HTML["&lt;html&gt; 整个网页"]
    HEAD["&lt;head&gt; 幕后配置区（网页上看不到）<br/>放网页标题 &lt;title&gt;、引入样式表 &lt;link&gt;"]
    BODY["&lt;body&gt; 舞台展示区（浏览器里看到的一切）<br/>放标题、文字、卡片、按钮"]
    HTML --> HEAD
    HTML --> BODY
```

### HTML 哪一块对应网页哪一块？（只需认识这 6 个高频标签）

| HTML 标签 | 大白话作用 | 在我们极简咖啡页里对应什么 |
| :--- | :--- | :--- |
| `<head>` / `<body>` | 幕后配置区 / 舞台展示区 | 浏览器标签页标题 vs 网页正文内容 |
| `<link>` | 牵线搭桥，引入外部 CSS 文件 | 把 `style.css` 皮肤连到当前网页上 |
| `<h1>`、`<h2>` | 大标题、二级标题（数字越小字越大） | `☕ 晨光咖啡`（店名）、`冰萃美式`（咖啡名） |
| `<p>` | 普通文字段落（Paragraph） | 店招标语、咖啡风味简介 |
| `<div>` | 万能盒子（用来把相关内容打包成一块） | 一整张“冰萃美式”白色卡片 |
| `<span>` / `<button>` | 行内小文字标签 / 可点击按钮 | 价格 `¥22` / 按钮 `来一杯` |

> **核心规律**：HTML 标签几乎都是**成对出现**的（像括号一样）：`<标签名>内容</标签名>`，比如 `<h2>冰萃美式</h2>`。

---

## 三、 最核心原理：HTML 和 CSS 到底是怎么联动的？

记住这 **2 步联动机制**，以后不管网页多复杂，你一眼就能看透：

```mermaid
flowchart LR
    subgraph H["index.html（骨架）"]
        L["&lt;link rel='stylesheet' href='style.css' /&gt;"]
        D["&lt;div class='coffee-card'&gt;...&lt;/div&gt;"]
        B["&lt;button class='buy-btn'&gt;来一杯&lt;/button&gt;"]
    end

    subgraph C["style.css（皮肤）"]
        C1[".coffee-card { background: #fff; border-radius: 14px; }"]
        C2[".buy-btn { background: #b45f2c; color: #fff; }"]
    end

    L -. "① 文件级联动：牵上线" .-> C
    D -- "② 元素级联动：贴名牌 class" --> C1
    B -- "② 元素级联动：点名打扮 .类名" --> C2
```

1. **第 1 步（文件级联动）**：在 `index.html` 的 `<head>` 里写 `<link rel="stylesheet" href="style.css" />`，告诉浏览器“去读取同目录下的 `style.css` 给我穿衣服”。
2. **第 2 步（元素级联动）**：
   - 在 HTML 里给标签贴一个**名牌**，比如 `class="coffee-card"`；
   - 在 CSS 里用 **点号 `.` + 名牌**（`.coffee-card { ... }`）精准点名，设置背景色、圆角、边距。
   - 也可以直接点标签名（比如 `body { ... }`），给整个页面统一换底色。

### 动手做 2 个 10 秒小实验（强烈推荐）
1. **看“素颜”**：把 `01-mini-demo/index.html` 第 7 行 `<link ...>` 删掉并保存，刷新浏览器——瞬间变回白底黑字的毛坯房！
2. **改“皮肤”**：恢复第 7 行，去 `01-mini-demo/style.css` 里把 `.buy-btn` 的 `background-color` 改成 `green`，刷新浏览器——按钮立刻变绿！

---

## 四、 第 2 步：用 AI 把 1 张卡片升级成完整精品咖啡店

看懂了上面的 25 行极简版后，你会发现：再复杂的商业页面，本质上也只是**更多的盒子（`div`）+ 更精致的皮肤（`style.css`）**。  
现在就可以把繁琐的排版交给 AI，让它直接扩容成 [02-full-menu/](file:///Users/hujianyu/Desktop/AI时代编程指南/episodes/ep01-static-menu/src/02-full-menu/index.html) 的完整 6 款咖啡精品店！

### 给 AI 的核心 Prompt 示范

#### 1. 从 0 生成极简入门版 Prompt
```text
我是零基础新手，请帮我写一个极简的线上咖啡店入门案例：
1. 拆分成 index.html 和 style.css 两个文件，每个文件控制在 30 行左右，不要复杂特效；
2. 页面只需要：1 个店名标题、1 句标语、1 张“冰萃美式”咖啡卡片（含名称、简介、价格 ¥22 和“来一杯”按钮）；
3. 用清晰的 class 名连接 HTML 和 CSS，并在关键位置加简短中文注释，方便我看懂哪一块对应哪一块。
```

#### 2. 让 AI 升级成完整 6 款咖啡店菜单 Prompt
```text
我已经看懂了极简版的结构，现在请基于同样的 index.html + style.css 双文件结构，帮我升级成完整的“晨光咖啡 Morning Brew”线上菜单：
1. 增加顶部渐变店招 Banner、4 个分类标签、6 款精品咖啡卡片网格（支持手机和电脑屏幕自动适配）；
2. 在 style.css 顶部用 CSS 变量统一管理主题色，方便我一键换肤；
3. 不要引入外部框架或外部图片链接，保持双击 index.html 就能直接打开。
```

---

## 五、 常见小坑与排错

| 现象 | 原因 | 解决办法 |
| :--- | :--- | :--- |
| 打开页面只有白底黑字，没有样式 | `style.css` 没和 `index.html` 放在同一文件夹，或 `<link>` 文件名拼错 | 确认两文件在同一目录，且拼写完全一致 |
| 改了 CSS 里的颜色，网页没变化 | ① 忘了按 `Cmd+S` / `Ctrl+S` 保存；② CSS 里类名漏写了前面的点 `.` | 保存文件并检查 HTML 的 `class="xxx"` 是否和 CSS 的 `.xxx` 严格对应 |
| 点“来一杯 / + 选规格”按钮没反应 | **正常现象！** 本集只有骨架（HTML）和皮肤（CSS），还没加交互（JS） | 下一集 EP02 立刻用 JavaScript 让它活起来！ |

---

## 六、 下一集预告

下一集 **EP02《让菜单活起来：选冷热甜度与本地购物车》**，我们继续零环境，在 `02-full-menu` 的基础上加上前端三件套的最后一件 **`app.js`（JavaScript）**，让分类筛选、选冰热甜度、购物车算总价全部真正跑起来！
