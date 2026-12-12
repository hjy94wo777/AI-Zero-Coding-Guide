"""
EP08 第 1 步：35 行极简密码哈希（bcrypt）+ JWT 通行证演示
运行方式（先在仓库根目录 source scripts/use-env.sh）：
    python demo.py
30 秒看懂两个核心安全原理：
1. 数据库绝不存明文密码，而是存 bcrypt 单向哈希后的乱码；
2. 登录成功后后端签发一张带防伪签名的 JWT 通行证，篡改任意字符都会立刻验签失败！
"""

from datetime import datetime, timedelta, timezone
import bcrypt
import jwt

SECRET_KEY = "morning-brew-demo-secret-key-at-least-32-bytes"

# 1. 密码单向哈希：明文 "123" → 不可逆乱码（每次加盐结果都不同）
raw_password = "123"
hashed = bcrypt.hashpw(raw_password.encode(), bcrypt.gensalt()).decode()
print("🔐 明文密码:", raw_password)
print("🔐 存进数据库的哈希值:", hashed)
print("✅ 校验正确密码 '123':", bcrypt.checkpw(b"123", hashed.encode()))
print("❌ 校验错误密码 '999':", bcrypt.checkpw(b"999", hashed.encode()))

# 2. 签发 JWT 通行证（包含用户身份 + 角色 + 过期时间）
payload = {
    "sub": "customer",
    "role": "customer",
    "exp": datetime.now(timezone.utc) + timedelta(hours=2),
}
token = jwt.encode(payload, SECRET_KEY, algorithm="HS256")
print("\n🎫 签发的 JWT 通行证:\n  ", token)

# 3. 后端收到请求时验签解密
decoded = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
print("\n✅ 验签成功，识别出当前用户:", decoded)

# 4. 模拟黑客篡改 Token 最后一个字符 → 立刻拦截！
tampered_token = token[:-1] + ("A" if token[-1] != "A" else "B")
try:
    jwt.decode(tampered_token, SECRET_KEY, algorithms=["HS256"])
except jwt.InvalidTokenError as err:
    print("🚫 篡改后的 Token 被立刻拦截:", type(err).__name__)
