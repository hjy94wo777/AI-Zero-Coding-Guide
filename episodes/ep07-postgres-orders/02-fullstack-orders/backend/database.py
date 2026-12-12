"""
数据库连接配置（database.py）
通过环境变量 DATABASE_URL 连接独立的 PostgreSQL 16 服务（默认 127.0.0.1:5432）。
开发与线上环境使用完全相同的 PostgreSQL 引擎，零换库风险！
"""

import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

load_dotenv()

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg://coffee:coffee123@127.0.0.1:5432/coffee_shop",
)

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """FastAPI 依赖注入：每个请求拿到一个独立数据库会话，用完自动归还连接池"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
