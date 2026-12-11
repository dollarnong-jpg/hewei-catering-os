#!/usr/bin/env bash
# Codespace 里启动后端，带自检与日志
set -u
cd "$(dirname "$0")/hewei-os/backend" 2>/dev/null || cd /workspaces/hewei-catering-os/hewei-os/backend || exit 1
pkill -f "python3 app.py" 2>/dev/null || true
sleep 1
HOST=0.0.0.0 PORT=8080 nohup python3 app.py > /tmp/api.log 2>&1 &
sleep 3
if curl -sf -m 3 http://127.0.0.1:8080/health >/dev/null 2>&1; then
  echo "[start] 后端启动成功：http://0.0.0.0:8080"
else
  echo "[start] 启动失败，日志如下："
  cat /tmp/api.log 2>/dev/null | tail -40
fi
