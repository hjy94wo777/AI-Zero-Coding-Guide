# EP10：买台云主机当门店：初识 Linux 与远程连接

> **所属系列**：《AI时代编程指南》第一季《从零开一家线上咖啡店》  
> **本集目录**：`episodes/ep10-linux-basics/`  
> **本集目标**：正式迈入**阶段 4：云端开业**！告别只能在自己电脑 `localhost` 上自嗨，我们租一台真正的 **Linux（Ubuntu）云服务器**，用 SSH 远程连上去，掌握 10 个够用 90% 场景的 Linux 命令，并把咖啡店代码准备好，为下两集部署后端与 Nginx 铺平道路。

---

## 一、 为什么不能用自己笔记本直接开店？

- 你自己的电脑一合盖就断网、没有固定公网 IP、24 小时开机费电；
- **云服务器（VPS / ECS）** 就像在数据中心租了一间 **24 小时不断电、自带固定门牌号（公网 IP）的商铺**。

```mermaid
flowchart LR
    MAC["你的本地电脑（macOS / Windows）<br/>打开终端敲 ssh 命令"]
    NET(("互联网<br/>TCP 22 端口加密通道"))
    VPS["云端 Linux 服务器（Ubuntu）<br/>公网 IP：123.45.67.89<br/>24 小时在线"]

    MAC -- "ssh root@123.45.67.89" --> NET
    NET -- "加密远程登录" --> VPS
```

---

## 二、 日常够用 90% 场景的 10 个 Linux 核心命令（不用死背！）

> **AI 时代原则**：Linux 有几百个命令、上千个参数，**千万别背**！下面 10 个命令混个脸熟，遇到复杂操作直接用中文让 AI 翻译成命令即可。

| 分类 | 命令 | 大白话作用 | 常见用法示例 |
| :--- | :--- | :--- | :--- |
| **找位置** | `pwd` / `ls -la` | 我在哪 / 这个目录有哪些文件（含隐藏文件） | `ls -la /var/www/coffee` |
| **进目录** | `cd` | 切换文件夹 | `cd ~/apps/coffee-shop` |
| **看文件** | `cat` / `tail -f` | 看文件内容 / **实时盯最新日志（排错神器！）** | `tail -f app.log` |
| **建目录/删文件** | `mkdir -p` / `rm` | 建文件夹 / 删除文件（⚠️ 慎用 `rm -rf`） | `mkdir -p /var/www/coffee` |
| **改权限** | `chmod` | 修改文件可执行/读写权限 | `chmod +x deploy.sh` |
| **查资源** | `free -h` / `df -h` | 看内存还剩多少 / 看硬盘满没满 | `df -h` |
| **查进程** | `ps aux \| grep ...` | 看看我们的 Python / Nginx 进程还在不在 | `ps aux \| grep uvicorn` |
| **查端口** | `ss -tlnp` | 看看 80 / 8000 / 5432 端口分别被谁占着 | `sudo ss -tlnp` |
| **装软件** | `apt update && apt install` | Ubuntu 的“应用商店”命令行版 | `sudo apt install -y git` |
| **提权执行** | `sudo` | 临时借用管理员权限执行敏感操作 | `sudo systemctl status nginx` |

---

## 三、 给 AI 的核心 Prompt 示范（把 AI 当你的 Linux 运维翻译官）

### 1. 日常需求翻译 Prompt
```text
我现在登录在一台 Ubuntu 24.04 云服务器上，我想：
「查一下 8000 端口当前被哪个进程占用了，并安全地停掉它」。
请给我最直接的 1~2 条 Linux 命令，逐个参数用大白话解释作用，并告诉我有没有误操作风险。
```

### 2. ⚠️ AI 时代操作服务器的 3 条安全红线
1. **看到 `rm -rf`、`chmod 777`、`ufw disable` 先停 3 秒**：执行前一定让 AI 解释清楚影响范围，绝不闭眼复制粘贴！
2. **开防火墙前先放行 `22` 端口**：否则一开防火墙，你自己就被锁在服务器门外了！
3. **云控制台安全组只开 `22 / 80 / 443`**：绝不要把 `5432`（PostgreSQL）直接暴露给全网！

---

## 四、 CS 知识点 3 分钟小课堂（操作系统核心）

1. **为什么全世界 90% 以上的服务器都跑 Linux，而不是 Windows？**
   - 免费开源、没有花哨桌面耗内存（2G 内存就能稳跑全栈服务）、命令行极其适合自动化脚本和远程管理、连续跑几年不用重启。
2. **`root` 超级管理员 vs 普通用户（`deploy`）**：
   - `root` 拥有毁天灭地的最高权限，一不小心敲错命令就能删光整个系统；
   - 正常工程习惯是用 `root` 做好初始化后，建一个普通用户（如 `deploy`）来跑代码，需要管理员权限时再临时加 `sudo`。
3. **SSH 远程连接为什么安全？**
   - SSH（Secure Shell）默认走 `22` 端口，你敲的每一行命令和密码在互联网上传输时都是**全程加密**的，不怕中间被窃听。

---

## 五、 本集配套交付文件

- 开荒打勾清单：[deploy/linux-checklist.md](file:///Users/hujianyu/Desktop/AI时代编程指南/episodes/ep10-linux-basics/deploy/linux-checklist.md)
- Ubuntu 基础初始化参考脚本：[deploy/server-init.sh](file:///Users/hujianyu/Desktop/AI时代编程指南/episodes/ep10-linux-basics/deploy/server-init.sh)

---

## 六、 下一集预告

现在我们已经成功 SSH 连上了自己的云端“门店毛坯房”！  
下一集 **EP11《让后厨 24 小时待命：部署后端与 PostgreSQL》**，我们在 Ubuntu 上安装生产级 **PostgreSQL 16**，用 `.env` 安全配置数据库与 JWT 密钥，并用 Linux 灵魂工具 **`systemd`** 把 FastAPI 变成关闭电脑也不掉线的 24 小时后台守护进程！
