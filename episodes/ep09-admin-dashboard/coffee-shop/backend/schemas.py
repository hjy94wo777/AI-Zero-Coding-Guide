from typing import List, Literal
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
    items: List[OrderItemIn] = Field(..., min_length=1)


class OrderStatusUpdateIn(BaseModel):
    status: Literal["pending", "making", "ready", "completed"]


class ProductCreateIn(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    category: str = Field(..., min_length=1, max_length=50)
    price: int = Field(..., gt=0)
    desc: str = ""
