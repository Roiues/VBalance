#!/usr/bin/env bash
set -euo pipefail

# Vbalance VPS Bootstrap Script
# Generates .env with a strong random ADMIN_PASSWORD and verifies Node.js

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

if ! command -v node >/dev/null 2>&1; then
  echo "未检测到 Node.js，请先安装 Node.js 18+ 后重试。" >&2
  exit 1
fi

if [[ ! -f .env ]]; then
  RAND_PW="$(node -e "console.log(require('crypto').randomBytes(12).toString('base64url'))")"
  cp .env.example .env
  sed -i "s/^ADMIN_PASSWORD=.*/ADMIN_PASSWORD=${RAND_PW}/" .env
  chmod 600 .env
  echo "已自动创建 .env 并生成随机管理密码："
  echo "  ADMIN_PASSWORD=${RAND_PW}"
  echo "（请妥善保存，此密码仅在此处显示一次）"
else
  echo "已存在 .env，保持原有配置不变。"
fi

chmod +x deploy.sh
echo "启动命令：node server.js"
echo "默认端口：8080（后台地址：/admin）"
