"""
EP09 正式后端入口（main.py）—— 本地全栈 MVP 100% 闭环版！
- 公共接口：/api/health、/api/menu
- 认证接口：/api/auth/register、/api/auth/login、/api/auth/me
- 订单接口：/api/orders（下单与按角色查询）
- 店长后台：通过 routers/admin.py 独立模块化挂载（全量受 require_admin 保护）
"""

import json
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from auth import create_access_token, get_current_user, hash_password, verify_password
from database import Base, SessionLocal, engine, get_db
from models import Order, Product, User
from routers.admin import router as admin_router
from schemas import LoginIn, OrderCreateIn, RegisterIn
from seed import seed_if_empty
from serializers import serialize_order, serialize_product, serialize_user

app = FastAPI(
    title="晨光咖啡 Morning Brew API (EP09 全栈闭环版)",
    description="完整本地全栈 MVP：PostgreSQL 16 + bcrypt/JWT + 店长后台全真接口",
    version="1.0.0",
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

# 挂载店长后台独立路由模块
app.include_router(admin_router)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "morning-brew-backend", "episode": "EP09"}


@app.post("/api/auth/register", status_code=201)
def register(payload: RegisterIn, db: Session = Depends(get_db)):
    username = payload.username.strip()
    if db.query(User).filter(User.username == username).first():
        raise HTTPException(status_code=400, detail="该账号已被注册，请换一个用户名")
    new_user = User(
        username=username,
        name=payload.name.strip(),
        password_hash=hash_password(payload.password),
        role="customer",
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
    # 【电商核心防线】下单前实时校验每款商品在数据库中仍处于上架状态，防止前端未刷新误下单已下架商品
    item_names = list({item.name for item in payload.items})
    products = db.query(Product).filter(Product.name.in_(item_names)).all()
    available_names = {p.name for p in products if p.is_available}
    unavailable = [name for name in item_names if name not in available_names]
    if unavailable:
        raise HTTPException(
            status_code=400,
            detail=f"抱歉，以下商品已下架或暂不可售，无法下单：{'、'.join(unavailable)}",
        )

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
