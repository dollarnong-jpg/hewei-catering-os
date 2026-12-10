#!/bin/sh
# 真机联调用：监听所有网卡，手机用电脑的局域网 IP 访问
cd "$(dirname "$0")/.." || exit 1
echo "手机与电脑需在同一个 Wi-Fi；下面会打印电脑的局域网地址"
HOST=0.0.0.0 PORT="${1:-8080}" exec python3 app.py
