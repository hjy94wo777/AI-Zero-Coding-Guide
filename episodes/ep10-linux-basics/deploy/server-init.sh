#!/usr/bin/env bash
# EP10：Ubuntu 22.04 / 24.04 云服务器基础初始化参考脚本
# 作用：更新软件源、安装后续 EP11~EP12 所需的基础工具，并配置 UFW 防火墙仅放行 22/80/443
# 用法（在 Ubuntu 服务器上以 root 或 sudo 运行）：
#   sudo bash server-init.sh

set -euo pipefail

echo "=== 1. 更新系统软件索引 ==="
apt-get update -y

echo "=== 2. 安装基础工具（Git / curl / Python3 / venv / 防火墙） ==="
apt-get install -y \
  git \
  curl \
  unzip \
  ca-certificates \
  python3 \
  python3-venv \
  python3-pip \
  ufw

echo "=== 3. 配置系统防火墙 UFW（先放行 22 端口防止把自己锁在外面！） ==="
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable
ufw status verbose

echo "=== 4. 创建咖啡店部署目录 /var/www/coffee ==="
mkdir -p /var/www/coffee

echo "✅ Ubuntu 服务器基础开荒完成！接下来可进入 EP11 安装 PostgreSQL 16 并部署 FastAPI。"
