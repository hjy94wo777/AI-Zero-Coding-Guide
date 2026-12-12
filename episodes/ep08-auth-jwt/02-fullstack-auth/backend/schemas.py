from typing import List
from pydantic import BaseModel, Field


class RegisterIn(BaseModel):
    username: str = Field(..., min_length=2, max_length=40)
    name: str = Field(..., min_length=1, max_length=40)
    password: str = Field(..., min_length=3, max_length=64)


class LoginIn(BaseModel):
    username: str
    password: str


class OrderItemIn(BaseModel):
    name: str
    specText: str
    unitPrice: int = Field(..., gt=0)
    qty: int = Field(..., gt=0)


class OrderCreateIn(BaseModel):
    # 【安全升级】不再信任前端传来的 username，下单人身份完全由后端从 JWT Token 解析！
    items: List[OrderItemIn] = Field(..., min_length=1)
