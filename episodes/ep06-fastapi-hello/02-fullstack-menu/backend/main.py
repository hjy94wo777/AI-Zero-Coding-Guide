"""
EP06 第 2 步：晨光咖啡正式后端（Python FastAPI）
- 监听 8000 端口，向 5173 端口的 React 前端提供真实菜单接口 GET /api/menu
- 重点演示 CORS 跨域配置：试着把下面 app.add_middleware(...) 注释掉，刷新前端就能复现经典 CORS 报错！
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="晨光咖啡 Morning Brew API",
    description="《AI时代编程指南》第一季 EP06 后端接口",
    version="0.6.0",
)

# ==========================================================
# 【CS 核心知识点：CORS 跨域白名单】
# 前端在 http://localhost:5173，后端在 http://localhost:8000（端口不同 = 跨域）
# 浏览器出于安全默认拦截，必须由后端明确声明允许 5173 来访问！
# ==========================================================
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# EP06 先用 Python 内存列表返回菜单，下一集 EP07 将迁移到 SQLite 真实数据库
MENU_ITEMS = [
    {
        "id": 1,
        "name": "冰燕麦拿铁",
        "category": "燕麦奶咖",
        "tag": "招牌必点",
        "emoji": "🥛",
        "coverClass": "cover-latte",
        "price": 28,
        "desc": "中深烘坚果风味浓缩 + 丝滑燕麦奶，乳糖不耐受友好，尾韵带微微焦糖甜。",
        "temps": ["冰", "热"],
        "sugars": ["标准糖", "半糖", "无糖"],
        "isAvailable": True,
    },
    {
        "id": 2,
        "name": "冰萃美式",
        "category": "经典意式",
        "tag": "提神首选",
        "emoji": "🧊",
        "coverClass": "cover-americano",
        "price": 22,
        "desc": "埃塞俄比亚水洗豆双份浓缩，干净清冽，隐约柑橘与黑巧香气。",
        "temps": ["冰", "热"],
        "sugars": ["无糖", "半糖", "标准糖"],
        "isAvailable": True,
    },
    {
        "id": 3,
        "name": "厚乳 Dirty",
        "category": "经典意式",
        "tag": "店长推荐",
        "emoji": "🤎",
        "coverClass": "cover-dirty",
        "price": 30,
        "desc": "冰博克厚乳铺底，热浓缩缓慢萃取分层，建议不搅拌大口喝体验冰火层次。",
        "temps": ["仅冰饮"],
        "sugars": ["黄金比例(无额外糖)"],
        "isAvailable": True,
    },
    {
        "id": 4,
        "name": "生椰拿铁",
        "category": "燕麦奶咖",
        "tag": "人气爆款",
        "emoji": "🥥",
        "coverClass": "cover-coconut",
        "price": 26,
        "desc": "冷榨生椰乳碰撞现磨意式浓缩，入口清甜丝滑，下午茶解腻神器。",
        "temps": ["冰", "热"],
        "sugars": ["标准糖", "半糖", "无糖"],
        "isAvailable": True,
    },
    {
        "id": 5,
        "name": "鲜橙冰美式",
        "category": "清爽特调",
        "tag": "季节限定",
        "emoji": "🍊",
        "coverClass": "cover-orange",
        "price": 29,
        "desc": "现榨甜橙汁与气泡水打底，顶部注入浅烘浓缩，酸甜清爽像喝果汁。",
        "temps": ["仅冰饮"],
        "sugars": ["标准糖", "少糖"],
        "isAvailable": True,
    },
    {
        "id": 6,
        "name": "海盐黑巧摩卡",
        "category": "清爽特调",
        "tag": "甜品风味",
        "emoji": "🍫",
        "coverClass": "cover-mocha",
        "price": 32,
        "desc": "70% 法芙娜黑巧酱融合鲜奶与浓缩，点缀一抹海盐，甜而不腻。",
        "temps": ["冰", "热"],
        "sugars": ["标准糖", "半糖"],
        "isAvailable": True,
    },
]


@app.get("/api/health")
def health_check():
    """健康检查接口：用来快速确认后端服务是否正常运行"""
    return {"status": "ok", "service": "morning-brew-backend", "episode": "EP06"}


@app.get("/api/menu")
def get_menu(include_unavailable: bool = False):
    """获取咖啡菜单列表（前后端第一次真实联调接口！）"""
    if include_unavailable:
        return MENU_ITEMS
    return [item for item in MENU_ITEMS if item["isAvailable"]]
