#!/usr/bin/env bash
set -euo pipefail

# Vbalance One-Click Deploy Script
# Called by /api/admin/deploy or manually via `bash deploy.sh`

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

COMMIT_HASH="${VB_COMMIT_HASH:-$(git rev-parse --short HEAD 2>/dev/null || echo 'unknown')}"
BRANCH="${VB_BRANCH:-$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo 'main')}"
BUILD_TIME="$(date -u +"%Y-%m-%dT%H:%M:%SZ")"

echo "[1/4] 检查必需文件..."
for f in index.html admin.html styles/tokens.css styles/animations.css styles/components.css js/app.js server.js; do
  if [[ ! -f "$f" ]]; then
    echo "缺少必需文件: $f" >&2
    exit 1
  fi
done
echo "核心文件完整。"

echo "[2/4] 校验 JavaScript 语法..."
for f in js/*.js server.js; do
  node --check "$f"
  echo "  ✓ $f"
done

if [[ -f build.js ]]; then
  echo "  打包前端经典脚本 bundle..."
  node build.js
fi

echo "[3/4] 写入版本清单 version.json..."
cat > version.json <<EOF
{
  "name": "Vbalance",
  "commit": "${COMMIT_HASH}",
  "branch": "${BRANCH}",
  "deployedAt": "${BUILD_TIME}"
}
EOF
echo "  ✓ version.json (${COMMIT_HASH} @ ${BUILD_TIME})"

echo "[4/4] 执行可选重载钩子..."
if [[ -n "${NGINX_RELOAD:-}" ]]; then
  echo "正在重载 Nginx..."
  nginx -t && systemctl reload nginx
fi

if [[ -n "${POST_DEPLOY_CMD:-}" ]]; then
  echo "执行自定义部署命令 POST_DEPLOY_CMD..."
  eval "$POST_DEPLOY_CMD"
else
  echo "静态资源已就绪，无需重启容器即可实时生效。"
fi

echo "部署完成 (${COMMIT_HASH})"
