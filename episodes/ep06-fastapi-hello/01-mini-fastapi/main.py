"""
EP06 第 1 步：20 行极简 FastAPI 入门（体验什么是后端接口）
运行方式（先在仓库根目录 source scripts/use-env.sh）：
    uvicorn main:app --reload --port 8000
启动后打开浏览器访问：
    1) http://localhost:8000/api/coffee   —— 直接看后端返回的 JSON 数据
    2) http://localhost:8000/docs         —— FastAPI 自动生成的可视化接口文档（神器！）
"""

from fastapi import FastAPI

app = FastAPI(title="晨光咖啡 · 极简后厨")


@app.get("/")
def home():
    return {"message": "欢迎来到晨光咖啡后厨！请访问 /docs 查看可视化接口文档"}


@app.get("/api/coffee")
def get_one_coffee():
    return {
        "id": 1,
        "name": "冰萃美式",
        "price": 22,
        "desc": "这是由 Python FastAPI 后端实时返回的第一杯咖啡数据！",
    }
