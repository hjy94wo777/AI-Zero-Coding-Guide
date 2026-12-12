# EP07：把订单记进账本：PostgreSQL 实现下单与取餐码持久化

> **所属系列**：《AI时代编程指南》第一季《从零开一家线上咖啡店》  
> **本集目录**：`episodes/ep07-postgres-orders/`  
> **本集里程碑**：彻底告别“一刷新页面订单就清空”！我们直接接入业界与 AI 时代最主流的开源数据库 **PostgreSQL 16**（配合 SQLAlchemy + `psycopg`），建立**前端 `5173` → 后端 `8000` → 数据库 `5432`** 的标准三进程架构，实现商品入库与真实下单取餐码持久化！

---

## 一、 先看三进程架构图（非常重要！）

从本集开始，我们的系统不再只是“后端读写本地文件”，而是真实生产级的**三个独立服务通过网络协同工作**：

```mermaid
flowchart LR
    FE["React 前端门面<br/>http://localhost:5173"]
    BE["Python FastAPI 后厨<br/>http://localhost:8000"]
    DB[("PostgreSQL 16 独立账房<br/>127.0.0.1:5432 / coffee_shop")]

    FE -- "HTTP JSON<br/>POST /api/orders" --> BE
    BE -- "TCP + psycopg<br/>INSERT INTO orders" --> DB
    DB -- "持久化落盘并返回 A001" --> BE
    BE -- "HTTP 201 Created" --> FE
```

> **记住一个关键认知**：PostgreSQL 是一个**独立运行的后台服务**，和 `main.py` 分开启动。哪怕你把 `main.py` 关掉重启，PostgreSQL 依然稳稳在后台保存着所有订单！

---

## 二、 本集两阶段独立目录结构

```text
episodes/ep07-postgres-orders/
├── 01-mini-postgres/               # 第 1 步（纯享入门！）：30 行 psycopg 脚本，直观体验连库、建表、持久化
│   └── demo.py
└── 02-fullstack-orders/            # 第 2 步（正式分层全栈工程！）
    ├── backend/                    # 【重点看 5 文件分层结构！】
    │   ├── .env.example            # 数据库连接串模板（密码与代码分离）
    │   ├── database.py             # SQLAlchemy 连接池（读取 DATABASE_URL 连 5432 端口）
    │   ├── models.py               # 表结构定义：products（商品表）与 orders（订单表）
    │   ├── schemas.py              # Pydantic 入参校验（自动校验前端 JSON + 生成 /docs）
    │   ├── seed.py                 # 自动写入 6 款初始咖啡（首次启动幂等初始化）
    │   ├── main.py                 # 接口入口：GET /api/menu、POST /api/orders、GET /api/orders
    │   └── requirements.txt
    └── frontend/                   # 只改 src/services/api.js（createOrderApi / getOrdersApi 切真请求）
```

### 后端分层目录怎么记？（咖啡店后厨类比）
- `database.py` = **账房电话簿**（通过 `DATABASE_URL` 连到 `127.0.0.1:5432` 的 `coffee_shop` 数据库）
- `models.py` = **表格模板**（规定每张表有哪些列，比如订单表有取餐码、总价、状态）
- `schemas.py` = **点单核对员**（检查顾客传来的下单 JSON 格式对不对、价格是不是正数）
- `seed.py` = **开业备货单**（开张发现商品表是空的，自动摆上 6 款招牌咖啡）
- `main.py` = **接单窗口**（对外暴露 `/api/menu`、`/api/orders` 接口）

---

## 三、 3 分钟数据库基础与表设计速懂（用 Excel 类比，零门槛）

> 想系统学习 PostgreSQL 架构、常用 SQL（`SELECT/JOIN/GROUP BY`）、外键拆表、索引事务与 AI 向量插件 `pgvector`？可跳转总大纲的 **`Bonus-06：数据库基础与 PostgreSQL 实战精讲`**；正片里只需建立以下 3 个直觉就够用！

### 1. 用 Excel 秒懂数据库 4 个词
| 数据库术语 | 大白话 Excel 类比 | 咖啡店例子 |
| :--- | :--- | :--- |
| **Database（数据库）** | 整个 Excel 工作簿 | `coffee_shop`（在 PostgreSQL 5432 服务里） |
| **Table（数据表）** | 工作簿里的不同 Sheet 页 | `products`（商品表）、`orders`（订单表） |
| **Column（列 / 字段）** | 第一行的表头名称与格式 | `id`、`name`、`price`、`pickup_code` |
| **Row（行 / 记录）** | 下面每一行具体的数据 | 一杯“冰燕麦拿铁”、一笔 `A001` 订单 |

### 2. 咖啡店核心表设计图（ER 图）
```mermaid
erDiagram
    PRODUCTS {
        int id PK "主键：商品唯一身份证（自增）"
        string name "咖啡名称（如：冰燕麦拿铁）"
        string category "分类（燕麦奶咖/经典意式等）"
        int price "价格（元）"
        text temps_json "可选温度列表 JSON"
        text sugars_json "可选甜度列表 JSON"
        bool is_available "是否在售（店长上下架开关）"
    }

    ORDERS {
        int id PK "主键：订单唯一身份证（自增）"
        string pickup_code "取餐码（A001, A002...）"
        string username "下单人账号（EP08 关联 users 表）"
        string customer_name "下单人昵称"
        string status "pending / making / ready / completed"
        int total_price "订单实付总价"
        text items_json "订单明细 JSON（MVP 务实设计）"
        datetime created_at "下单时间"
    }
```

### 3. 零基础必须懂的 3 条表设计直觉
1. **为什么每张表都必须有 `id` 主键（Primary Key）？**  
   就像每个人的身份证号——哪怕店里以后出现两款同名咖啡或同一个顾客下了十笔单，数据库靠自增 `id` 永远能精准找到唯一那一条。
2. **字段类型怎么选？**  
   文字用 `String/Text`，金额/数量用 `Integer`，开关状态（上架/下架）用 `Boolean`，时间用 `DateTime`。
3. **为什么订单里的多杯咖啡直接存成 `items_json`？（MVP 工程取舍）**  
   传统教材上来就会把订单拆成 `orders`（主表）+ `order_items`（子表）再配外键 `JOIN`，新手极易晕头。在第一季 MVP 阶段，直接把每笔订单的商品快照存成 JSON 字符串最简洁直观（还能保留下单那一刻的价格快照，不怕以后涨价影响历史账单）；拆子表与 `JOIN` 留到 `Bonus-06` 系统深挖。

---

## 四、 给 AI 的核心 Prompt 示范

```text
请帮我将 EP06 的 FastAPI 后端升级为 SQLAlchemy + PostgreSQL 16（psycopg）分层架构，要求：
1. 拆分文件：database.py（通过 python-dotenv 读取 DATABASE_URL 连接本地 PostgreSQL 16）、models.py（Product 商品表 + Order 订单表）、schemas.py（Pydantic 校验）、seed.py（首次启动自动初始化 6 款咖啡）、main.py；
2. 实现接口：
   - GET /api/menu：从 products 表读取商品
   - POST /api/orders：将订单写入 orders 表，自动生成递增取餐码（A001, A002...）并返回完整订单 JSON
   - GET /api/orders：按 username（可选）倒序返回历史订单；
3. 只修改前端 src/services/api.js 中的 createOrderApi() 与 getOrdersApi() 对接真实后端接口。
```

---

## 五、 本地运行、联调与查看 PostgreSQL 数据

### 1. 先启动项目隔离版 PostgreSQL 16（只需执行一次）
```bash
# 在仓库根目录激活隔离环境并启动 PostgreSQL 16（自动建库 coffee_shop）
source scripts/use-env.sh
bash scripts/pg-local.sh start
```

### 2. 跑第 1 步极简 PostgreSQL 脚本（连跑两次看持久化！）
```bash
cd episodes/ep07-postgres-orders/01-mini-postgres
python demo.py
python demo.py
```

### 3. 跑第 2 步前后端完整联调（开 2 个终端）
**终端 A（启动 Python 后端，8000 端口）**：
```bash
source scripts/use-env.sh
cd episodes/ep07-postgres-orders/02-fullstack-orders/backend
uvicorn main:app --reload --port 8000
```
**终端 B（启动 React 前端，5173 端口）**：
```bash
source scripts/use-env.sh
cd episodes/ep07-postgres-orders/02-fullstack-orders/frontend
npm run dev
```

### 4. 怎么肉眼查看 PostgreSQL 里存下来的真实数据？
* **方式 1（一键命令行查看，零安装）**：在仓库根目录执行：
  ```bash
  bash scripts/pg-local.sh inspect
  ```
  直接打印 `coffee_shop` 库中所有表和最新订单记录！
* **方式 2（图形化表格查看，录视频/日常强烈推荐）**：安装免费软件 **DBeaver** 或 Cursor/VS Code 的 **PostgreSQL / Database Client** 插件，填入以下信息即可像 Excel 一样可视化浏览和编辑：
  * Host：`127.0.0.1` ｜ Port：`5432` ｜ Database：`coffee_shop` ｜ User：`coffee` ｜ Password：`coffee123`

### 5. 前端编译打包验证（可选）
```bash
cd episodes/ep07-postgres-orders/02-fullstack-orders/frontend
npm run build
```

---

## 六、 下一集预告

现在订单已经稳稳存进 PostgreSQL 16 了，但现在的登录还是前端假登录，任何人只要随便传个 `username="admin"` 就能冒充店长！  
下一集 **EP08《谁点了这杯咖啡？用户登录与角色鉴权》**，我们在 PostgreSQL 里新增 `users` 表，加上密码单向哈希加密与 **JWT Token**，真正把顾客与店长的权限锁死！
