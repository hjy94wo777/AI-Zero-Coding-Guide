"""
EP08 正式后端入口（main.py）
新增真实认证与权限隔离：
- POST /api/auth/register ：注册新顾客账号（密码 bcrypt 哈希入库）
- POST /api/auth/login    ：校验账号密码并签发 JWT Token
- GET  /api/auth/me       ：校验 Token 返回当前登录用户信息（前端刷新页面用）
- POST /api/orders        ：必须携带有效 Token（未登录返回 401），下单人直接从 Token 解析
- GET  /api/orders        ：顾客只能看自己的订单；店长可看全店所有订单
- GET  /api/admin/ping    ：店长专属权限探测接口（普通顾客访问返回 403）
"""

import json
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from auth import create_access_token, get_current_user, hash_password, require_admin, verify_password
from database import Base, SessionLocal, engine, get_db
from models import Order, Product, User
from schemas import LoginIn, OrderCreateIn, RegisterIn
from seed import seed_if_empty

app = FastAPI(
    title="晨光咖啡 Morning Brew API (EP08)",
    description="基于 PostgreSQL 16 + bcrypt + JWT 实现真实用户登录与角色权限隔离",
    version="0.8.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)
with SessionLocal() as _db:
    seed_if_empty(_db)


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


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "morning-brew-backend", "episode": "EP08"}


# ---------- 认证接口 ----------
@app.post("/api/auth/register", status_code=201)
def register(payload: RegisterIn, db: Session = Depends(get_db)):
    username = payload.username.strip()
    if db.query(User).filter(User.username == username).first():
        raise HTTPException(status_code=400, detail="该账号已被注册，请换一个用户名")
    new_user = User(
        username=username,
        name=payload.name.strip(),
        password_hash=hash_password(payload.password),
        role="customer",  # 注册接口强制只能创建普通顾客，防止提权漏洞！
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {"token": create_access_token(new_user), "user": serialize_user(new_user)}


@app.post("/api/auth/login")
def login(payload: LoginIn, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == payload.username.strip()).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="账号或密码错误（演示账号：customer / admin，密码均为 123）",
        )
    return {"token": create_access_token(user), "user": serialize_user(user)}


@app.get("/api/auth/me")
def get_me(current_user: User = Depends(get_current_user)):
    return {"user": serialize_user(current_user)}


# ---------- 菜单与订单接口 ----------
@app.get("/api/menu")
def get_menu(include_unavailable: bool = False, db: Session = Depends(get_db)):
    query = db.query(Product)
    if not include_unavailable:
        query = query.filter(Product.is_available.is_(True))
    return [serialize_product(p) for p in query.order_by(Product.id.asc()).all()]


@app.post("/api/orders", status_code=201)
def create_order(
    payload: OrderCreateIn,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    existing_count = db.query(Order).count()
    pickup_code = f"A{existing_count + 1:03d}"
    total_price = sum(item.unitPrice * item.qty for item in payload.items)
    items_data = [item.model_dump() for item in payload.items]

    new_order = Order(
        pickup_code=pickup_code,
        username=current_user.username,
        customer_name=current_user.name,
        status="pending",
        total_price=total_price,
        items_json=json.dumps(items_data, ensure_ascii=False),
    )
    db.add(new_order)
    db.commit()
    db.refresh(new_order)
    return serialize_order(new_order)


@app.get("/api/orders")
def list_orders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Order)
    if current_user.role != "admin":
        query = query.filter(Order.username == current_user.username)
    return [serialize_order(o) for o in query.order_by(Order.id.desc()).all()]


@app.get("/api/admin/ping")
def admin_ping(admin_user: User = Depends(require_admin)):
    """演示 403 Forbidden 角色拦截：仅 admin 可访问"""
    return {"ok": True, "admin": admin_user.name}
