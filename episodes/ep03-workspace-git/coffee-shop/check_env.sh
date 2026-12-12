#!/usr/bin/env bash
# EP01 一键开发环境体检脚本（兼容 macOS / Linux）

set -u

echo "=========================================="
echo " ☕ 线上咖啡店 · 开发环境一键体检 (EP01)"
echo "=========================================="

PASS_COUNT=0
FAIL_COUNT=0

check_cmd() {
  local label="$1"
  local cmd="$2"
  local version_cmd="$3"

  if command -v "$cmd" >/dev/null 2>&1; then
    local ver
    ver=$(eval "$version_cmd" 2>&1 | head -n 1)
    echo "✅ $label : 已就绪 ($ver)"
    echo "   路径   : $(command -v "$cmd")"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "❌ $label : 未检测到 ($cmd)"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
}

check_cmd "Git" "git" "git --version"
check_cmd "Node.js" "node" "node -v"
check_cmd "npm" "npm" "npm -v"

if command -v python >/dev/null 2>&1; then
  check_cmd "Python" "python" "python --version"
else
  check_cmd "Python3" "python3" "python3 --version"
fi

if command -v nginx >/dev/null 2>&1; then
  check_cmd "Nginx (可选/部署阶段)" "nginx" "nginx -v"
else
  echo "ℹ️  Nginx  : 暂未安装（阶段 4 部署篇才会用到，前期不影响）"
fi

echo "------------------------------------------"
if [ "$FAIL_COUNT" -eq 0 ]; then
  echo "🎉 体检全部通过！（$PASS_COUNT 项就绪）可以进入 EP02 开店写界面了！"
  exit 0
else
  echo "⚠️  有 $FAIL_COUNT 项未就绪。如果你使用本仓库隔离环境，请先在根目录执行："
  echo "    source scripts/use-env.sh"
  exit 1
fi
