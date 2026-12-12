# EP10 新服务器开荒与安全检查清单（Ubuntu 22.04 / 24.04 LTS）

> 买完云服务器后，按下面 5 步打勾推进，10 分钟把“毛坯房”变成干净安全的咖啡店门店服务器。

## 第 1 步：选购与系统选择（新手避坑）
- [ ] **配置**：入门级 `2 核 2G` 或 `2 核 4G` 足够跑通整个咖啡店（React + FastAPI + PostgreSQL + Nginx）；
- [ ] **操作系统**：强烈建议选 **Ubuntu 22.04 LTS** 或 **Ubuntu 24.04 LTS**（教程、文档和 AI 兼容性最好）；
- [ ] **记录公网 IP**：在云厂商控制台记下你的公网 IPv4（例如 `123.45.67.89`）。

## 第 2 步：配置云厂商安全组（防火墙门禁）
在云控制台「安全组 / 防火墙」入站规则中，**只放行必须的 3 个端口**：
- [ ] `22`（TCP）：SSH 远程连接管理用
- [ ] `80`（TCP）：HTTP 网页访问（EP12 Nginx）
- [ ] `443`（TCP）：HTTPS 加密访问（EP13 小绿锁）
- [ ] ⚠️ **切勿放行 `5432`（PostgreSQL）与 `8000`（FastAPI）给公网**——数据库和后端只对本机 `127.0.0.1` 开放，由 Nginx 统一对外接客！

## 第 3 步：本地终端 SSH 远程连上服务器
```bash
# 方式 1：密码登录（首次开荒）
ssh root@你的公网IP

# 方式 2：SSH 密钥登录（更安全，免输密码）
ssh -i ~/.ssh/coffee_server.pem ubuntu@你的公网IP
```

## 第 4 步：创建普通部署用户并拉取咖啡店代码
```bash
# 1. 创建日常运行服务用的普通用户 deploy（尽量别一直用 root 裸奔）
adduser deploy
usermod -aG sudo deploy

# 2. 切到 deploy 用户并准备项目目录
su - deploy
mkdir -p ~/apps && cd ~/apps

# 3. 从 GitHub 克隆你的咖啡店仓库（或用 scp 上传代码）
git clone https://github.com/你的账号/coffee-shop.git
```

## 第 5 步：开荒体检（确认基础环境到位）
```bash
uname -a          # 确认 Linux 内核与架构
lsb_release -a    # 确认 Ubuntu 版本
free -h           # 查看内存余量
df -h             # 查看硬盘余量
```
