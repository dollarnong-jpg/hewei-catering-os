#!/bin/sh
# SQLite 一致性备份：用 .backup 而不是 cp，避免拷到写了一半的库
# 用法：DB_PATH=/data/app.db BACKUP_DIR=/data/backups sh deploy/backup.sh
set -e

DB="${DB_PATH:-./app.db}"
OUT="${BACKUP_DIR:-./backups}"
KEEP="${KEEP_DAYS:-7}"

mkdir -p "$OUT"
STAMP=$(date +%Y%m%d-%H%M%S)
TARGET="$OUT/app-$STAMP.db"

sqlite3 "$DB" ".backup '$TARGET'"
gzip -f "$TARGET"

# 删除超过保留期的备份
find "$OUT" -name 'app-*.db.gz' -mtime +"$KEEP" -delete 2>/dev/null || true

echo "备份完成：$TARGET.gz"
ls -lh "$OUT" | tail -3
