"""统一模型序列化工具：将 SQLAlchemy ORM 对象转为前端约定好的 JSON 字段"""

import json
from models import Order, Product, User


def serialize_user(u: User) -> dict:
    return {"id": u.id, "username": u.username, "name": u.name, "role": u.role}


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
