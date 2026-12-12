"""
EP07 第 1 步：30 行极简 PostgreSQL 入门演示（使用 psycopg 驱动）
运行前请确保已启动本地隔离版 PostgreSQL 16：
    source scripts/use-env.sh
    bash scripts/pg-local.sh start
然后运行：
    python demo.py
多运行几次试试：你会发现数据通过网络存进了 5432 端口的 PostgreSQL 服务里，
即使本脚本退出重跑，订单记录依然稳稳留在数据库里！
"""

import os
import psycopg

DSN = os.getenv(
    "MINI_PG_DSN",
    "postgresql://coffee:coffee123@127.0.0.1:5432/coffee_shop",
)

# 1. 通过网络连接到本机 5432 端口的 PostgreSQL 服务
with psycopg.connect(DSN) as conn:
    with conn.cursor() as cur:
        # 2. 建一张极简订单表（SERIAL = PostgreSQL 自增主键）
        cur.execute("""
            CREATE TABLE IF NOT EXISTS mini_orders (
                id SERIAL PRIMARY KEY,
                coffee_name VARCHAR(100) NOT NULL,
                price INTEGER NOT NULL
            )
        """)

        # 3. 写入一条新订单（with 语句结束自动 commit 落盘）
        cur.execute(
            "INSERT INTO mini_orders (coffee_name, price) VALUES (%s, %s)",
            ("冰萃美式", 22),
        )

        # 4. 查询并打印所有持久化订单
        rows = cur.execute("SELECT id, coffee_name, price FROM mini_orders ORDER BY id").fetchall()
        print(f"🐘 当前 PostgreSQL (coffee_shop.mini_orders) 共有 {len(rows)} 条持久化订单：")
        for row in rows:
            print(f"   订单 #{row[0]} | {row[1]} | ¥{row[2]}")
