#!/usr/bin/env bash
# 一台新服务器上执行：bash deploy.sh
set -eu
cd "$(dirname "$0")"

if ! command -v docker >/dev/null 2>&1; then
  echo "== 安装 Docker =="
  curl -fsSL https://get.docker.com | sh
fi

if ! docker compose version >/dev/null 2>&1; then
  echo "缺少 docker compose 插件，请先安装" >&2
  exit 1
fi

echo "== 准备前端站点 =="
rm -rf site
mkdir -p site
cp -R ../hewei-os/hq-admin/. site/
# 同源部署：前端直接调 /api/v1，不需要跨域和绝对地址
sed -i "s#window.API_DEFAULT = .*#window.API_DEFAULT = '/api/v1'#" site/assets/config.js

[ -f .env ] || echo "APP_SECRET=$(head -c 32 /dev/urandom | base64 | tr -dc 'a-zA-Z0-9' | head -c 40)" > .env

echo "== 启动 =="
docker compose up -d --build
sleep 3

IP=$(curl -s -m 5 https://api.ipify.org 2>/dev/null || echo "服务器IP")
echo
echo "部署完成：http://$IP/"
echo "后台：http://$IP/hq-admin/index.html"
echo "门店端：http://$IP/hq-admin/store/index.html"
echo "登录：13800000001 / 123456"
