"""
数据表结构定义（models.py）
EP08 新增核心表：users（用户表，密码只存 bcrypt 哈希值，role 区分 customer / admin）
"""

from datetime import datetime
from sqlalchemy import Boolean, Column, DateTime, Integer, String, Text
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(60), unique=True, nullable=False, index=True)
    name = Column(String(60), nullable=False)
    password_hash = Column(String(200), nullable=False)  # 绝不存明文密码！
    role = Column(String(20), default="customer")        # customer / admin
    created_at = Column(DateTime, default=datetime.now)


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    category = Column(String(50), nullable=False)
    tag = Column(String(50), default="招牌推荐")
    emoji = Column(String(16), default="☕")
    cover_class = Column(String(50), default="cover-latte")
    price = Column(Integer, nullable=False)
    desc = Column(Text, default="")
    temps_json = Column(Text, nullable=False)
    sugars_json = Column(Text, nullable=False)
    is_available = Column(Boolean, default=True)


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    pickup_code = Column(String(20), nullable=False, index=True)
    username = Column(String(60), nullable=False, index=True)
    customer_name = Column(String(60), nullable=False)
    status = Column(String(20), default="pending")
    total_price = Column(Integer, nullable=False)
    items_json = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.now)
