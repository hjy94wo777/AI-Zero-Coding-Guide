"""
种子数据初始化（seed.py）
首次启动时自动初始化：
1. 6 款招牌咖啡（products 表）
2. 2 个演示账号（users 表）：customer/123（顾客）与 admin/123（店长），密码均经 bcrypt 哈希加密！
"""

import json
from sqlalchemy.orm import Session
from auth import hash_password
from models import Product, User

INITIAL_PRODUCTS = [
    {
        "name": "冰燕麦拿铁",
        "category": "燕麦奶咖",
        "tag": "招牌必点",
        "emoji": "🥛",
        "cover_class": "cover-latte",
        "price": 28,
        "desc": "中深烘坚果风味浓缩 + 丝滑燕麦奶，乳糖不耐受友好，尾韵带微微焦糖甜。",
        "temps": ["冰", "热"],
        "sugars": ["标准糖", "半糖", "无糖"],
    },
    {
        "name": "冰萃美式",
        "category": "经典意式",
        "tag": "提神首选",
        "emoji": "🧊",
        "cover_class": "cover-americano",
        "price": 22,
        "desc": "埃塞俄比亚水洗豆双份浓缩，干净清冽，隐约柑橘与黑巧香气。",
        "temps": ["冰", "热"],
        "sugars": ["无糖", "半糖", "标准糖"],
    },
    {
        "name": "厚乳 Dirty",
        "category": "经典意式",
        "tag": "店长推荐",
        "emoji": "🤎",
        "cover_class": "cover-dirty",
        "price": 30,
        "desc": "冰博克厚乳铺底，热浓缩缓慢萃取分层，建议不搅拌大口喝体验冰火层次。",
        "temps": ["仅冰饮"],
        "sugars": ["黄金比例(无额外糖)"],
    },
    {
        "name": "生椰拿铁",
        "category": "燕麦奶咖",
        "tag": "人气爆款",
        "emoji": "🥥",
        "cover_class": "cover-coconut",
        "price": 26,
        "desc": "冷榨生椰乳碰撞现磨意式浓缩，入口清甜丝滑，下午茶解腻神器。",
        "temps": ["冰", "热"],
        "sugars": ["标准糖", "半糖", "无糖"],
    },
    {
        "name": "鲜橙冰美式",
        "category": "清爽特调",
        "tag": "季节限定",
        "emoji": "🍊",
        "cover_class": "cover-orange",
        "price": 29,
        "desc": "现榨甜橙汁与气泡水打底，顶部注入浅烘浓缩，酸甜清爽像喝果汁。",
        "temps": ["仅冰饮"],
        "sugars": ["标准糖", "少糖"],
    },
    {
        "name": "海盐黑巧摩卡",
        "category": "清爽特调",
        "tag": "甜品风味",
        "emoji": "🍫",
        "cover_class": "cover-mocha",
        "price": 32,
        "desc": "70% 法芙娜黑巧酱融合鲜奶与浓缩，点缀一抹海盐，甜而不腻。",
        "temps": ["冰", "热"],
        "sugars": ["标准糖", "半糖"],
    },
]

DEMO_USERS = [
    {"username": "customer", "name": "咖啡爱好者", "password": "123", "role": "customer"},
    {"username": "admin", "name": "晨光店长", "password": "123", "role": "admin"},
]


def seed_if_empty(db: Session):
    if db.query(Product).count() == 0:
        for p in INITIAL_PRODUCTS:
            db.add(
                Product(
                    name=p["name"],
                    category=p["category"],
                    tag=p["tag"],
                    emoji=p["emoji"],
                    cover_class=p["cover_class"],
                    price=p["price"],
                    desc=p["desc"],
                    temps_json=json.dumps(p["temps"], ensure_ascii=False),
                    sugars_json=json.dumps(p["sugars"], ensure_ascii=False),
                    is_available=True,
                )
            )
    for u in DEMO_USERS:
        exists = db.query(User).filter(User.username == u["username"]).first()
        if not exists:
            db.add(
                User(
                    username=u["username"],
                    name=u["name"],
                    password_hash=hash_password(u["password"]),
                    role=u["role"],
                )
            )
    db.commit()
