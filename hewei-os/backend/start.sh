#!/usr/bin/env bash
# Codespace 里启动后端：先释放 8080，再启动并自检
set -u
cd "$(dirname "$0")" || exit 1
pkill -9 -f "app.py" 2>/dev/null || true
sleep 1
if command -v fuser >/dev/null 2>&1; then
  fuser -k 8080/tcp 2>/dev/null || true
  sleep 1
fi
HOST=0.0.0.0 PORT=8080 nohup python3 app.py > /tmp/api.log 2>&1 &
sleep 3
if curl -sf -m 3 http://127.0.0.1:8080/health >/dev/null 2>&1; then
  echo "[start] 后端启动成功：http://0.0.0.0:8080"
else
  echo "[start] 启动失败，日志如下："
  cat /tmp/api.log 2>/dev/null | tail -40
fi
