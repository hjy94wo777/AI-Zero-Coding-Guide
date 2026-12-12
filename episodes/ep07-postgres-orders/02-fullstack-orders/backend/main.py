"""
EP07 正式后端入口（main.py）
新增能力：
- 启动时自动在 PostgreSQL 16 (coffee_shop) 中建表并写入 6 款初始咖啡
- GET  /api/menu    ：从 PostgreSQL 实时读取商品列表
- POST /api/orders  ：将订单落盘 PostgreSQL，并自动生成递增取餐码（A001, A002...）
- GET  /api/orders  ：查询持久化订单列表（刷新网页/重启后端订单都不会丢！）
"""

import json
from typing import Optional
from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import Base, SessionLocal, engine, get_db
from models import Order, Product
from schemas import OrderCreateIn
from seed import seed_products_if_empty

app = FastAPI(
    title="晨光咖啡 Morning Brew API (EP07)",
    description="引入 PostgreSQL 16 + SQLAlchemy，实现商品入库与订单取餐码持久化",
    version="0.7.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 启动时自动建表 & 初始化测试咖啡
Base.metadata.create_all(bind=engine)
with SessionLocal() as _db:
    seed_products_if_empty(_db)


def serialize_product(p: Product) -> dict:
    return {
        "id": p.id,
        "name": p.name,
        "category": p.category,
        "tag": p.tag,
        "emoji": p.emoji,
        "coverClass": p.cover_class,
        "price": p.price,
        "desc": p.desc,
        "temps": json.loads(p.temps_json),
        "sugars": json.loads(p.sugars_json),
        "isAvailable": p.is_available,
    }


def serialize_order(o: Order) -> dict:
    return {
        "id": o.id,
        "pickupCode": o.pickup_code,
        "username": o.username,
        "customerName": o.customer_name,
        "status": o.status,
        "totalPrice": o.total_price,
        "createdAt": o.created_at.strftime("%H:%M:%S"),
        "items": json.loads(o.items_json),
    }


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "morning-brew-backend", "episode": "EP07"}


@app.get("/api/menu")
def get_menu(include_unavailable: bool = False, db: Session = Depends(get_db)):
    query = db.query(Product)
    if not include_unavailable:
        query = query.filter(Product.is_available.is_(True))
    products = query.order_by(Product.id.asc()).all()
    return [serialize_product(p) for p in products]


@app.post("/api/orders", status_code=201)
def create_order(payload: OrderCreateIn, db: Session = Depends(get_db)):
    # 根据已有订单数量生成递增取餐码：A001, A002, A003...
    existing_count = db.query(Order).count()
    pickup_code = f"A{existing_count + 1:03d}"

    total_price = sum(item.unitPrice * item.qty for item in payload.items)
    items_data = [item.model_dump() for item in payload.items]

    new_order = Order(
        pickup_code=pickup_code,
        username=payload.username,
        customer_name=payload.customerName,
        status="pending",
        total_price=total_price,
        items_json=json.dumps(items_data, ensure_ascii=False),
    )
    db.add(new_order)
    db.commit()
    db.refresh(new_order)
    return serialize_order(new_order)


@app.get("/api/orders")
def list_orders(username: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(Order)
    if username:
        query = query.filter(Order.username == username)
    orders = query.order_by(Order.id.desc()).all()
    return [serialize_order(o) for o in orders]
