"""
接口数据校验模型（schemas.py）
FastAPI 靠 Pydantic 自动校验前端传来的 JSON 是否合法，并自动生成 /docs 文档示例！
"""

from typing import List
from pydantic import BaseModel, Field


class OrderItemIn(BaseModel):
    name: str
    specText: str
    unitPrice: int = Field(..., gt=0)
    qty: int = Field(..., gt=0)


class OrderCreateIn(BaseModel):
    username: str = "customer"
    customerName: str = "咖啡爱好者"
    items: List[OrderItemIn] = Field(..., min_length=1)
