"""
数据表结构定义（models.py）
用 Python 类定义数据库里的两张核心表：
1. products（咖啡商品表）
2. orders（顾客订单表，含取餐码、规格明细 JSON、总价、制作状态）
"""

from datetime import datetime
from sqlalchemy import Boolean, Column, DateTime, Integer, String, Text
from database import Base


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
    temps_json = Column(Text, nullable=False)    # 例如 '["冰", "热"]'
    sugars_json = Column(Text, nullable=False)   # 例如 '["标准糖", "半糖", "无糖"]'
    is_available = Column(Boolean, default=True)


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    pickup_code = Column(String(20), nullable=False, index=True)  # 例如 A001
    username = Column(String(60), nullable=False, index=True)
    customer_name = Column(String(60), nullable=False)
    status = Column(String(20), default="pending")                # pending / making / ready / completed
    total_price = Column(Integer, nullable=False)
    items_json = Column(Text, nullable=False)                     # 订单商品明细 JSON 字符串
    created_at = Column(DateTime, default=datetime.now)
