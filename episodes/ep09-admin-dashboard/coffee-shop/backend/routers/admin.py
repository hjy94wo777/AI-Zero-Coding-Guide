"""
店长后台独立路由模块（routers/admin.py）
架构亮点：在 APIRouter 层统一挂载 dependencies=[Depends(require_admin)]，
一行代码为所有 /api/admin/* 接口加上店长权限锁（非店长一律返回 403 Forbidden）！
"""

import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from auth import require_admin
from database import get_db
from models import Order, Product, User
from schemas import OrderStatusUpdateIn, ProductCreateIn
from serializers import serialize_order, serialize_product

router = APIRouter(
    prefix="/api/admin",
    tags=["店长后台"],
    dependencies=[Depends(require_admin)],
)


@router.get("/ping")
def admin_ping(admin_user: User = Depends(require_admin)):
    return {"ok": True, "admin": admin_user.name}


@router.patch("/orders/{order_id}/status")
def update_order_status(
    order_id: int,
    payload: OrderStatusUpdateIn,
    db: Session = Depends(get_db),
):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="订单不存在")
    order.status = payload.status
    db.commit()
    db.refresh(order)
    return serialize_order(order)


@router.post("/products", status_code=201)
def create_product(payload: ProductCreateIn, db: Session = Depends(get_db)):
    new_product = Product(
        name=payload.name.strip(),
        category=payload.category.strip(),
        tag="新品上市",
        emoji="✨",
        cover_class="cover-latte",
        price=payload.price,
        desc=payload.desc.strip() or "店长今日特调新品，欢迎品尝。",
        temps_json=json.dumps(["冰", "热"], ensure_ascii=False),
        sugars_json=json.dumps(["标准糖", "半糖", "无糖"], ensure_ascii=False),
        is_available=True,
    )
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    return serialize_product(new_product)


@router.patch("/products/{product_id}/toggle")
def toggle_product_available(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="商品不存在")
    product.is_available = not product.is_available
    db.commit()
    db.refresh(product)
    return serialize_product(product)
