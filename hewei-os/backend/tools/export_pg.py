"""把 SQLite 现有数据导出为 PostgreSQL 可直接执行的 SQL。

用法：
    python3 tools/export_pg.py                 # 读 DB_PATH，写 deploy/data.postgres.sql
    python3 tools/export_pg.py --count         # 只统计各表行数

设计取舍：
- 日期、金额都按 TEXT 原样搬，不做类型转换，避免精度与时区问题。
- 自增表导入后重置序列，否则新插入会主键冲突。
"""
import io
import os
import sqlite3
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))

import config  # noqa: E402

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'deploy', 'data.postgres.sql')

# 这些表的 id 是自增列，导入后要重置序列
IDENTITY_TABLES = {}


def quote(v):
    if v is None:
        return 'NULL'
    if isinstance(v, (int, float)):
        return str(v)
    s = str(v).replace("'", "''")
    return "'" + s + "'"


def main():
    count_only = '--count' in sys.argv
    if not os.path.exists(config.DB_PATH):
        print('找不到数据库：%s' % config.DB_PATH)
        sys.exit(1)

    conn = sqlite3.connect(config.DB_PATH)
    conn.row_factory = sqlite3.Row
    tables = [r['name'] for r in conn.execute(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")]

    # 判断哪些表的 id 是 IDENTITY（建表语句里含 AUTOINCREMENT）
    for t in tables:
        ddl = conn.execute(
            "SELECT sql FROM sqlite_master WHERE type='table' AND name=?", (t,)).fetchone()['sql'] or ''
        if 'AUTOINCREMENT' in ddl.upper():
            IDENTITY_TABLES[t] = True

    stats = []
    for t in tables:
        n = conn.execute('SELECT COUNT(*) AS c FROM %s' % t).fetchone()['c']
        stats.append((t, n))

    total = sum(n for _, n in stats)
    if count_only:
        for t, n in stats:
            if n:
                print('%-16s %d' % (t, n))
        print('-' * 28)
        print('%-16s %d 行 / %d 张表' % ('合计', total, len([s for s in stats if s[1]])))
        return

    buf = io.StringIO()
    buf.write('-- 数据导入脚本，由 tools/export_pg.py 生成\n')
    buf.write('-- 源库：%s\n' % config.DB_PATH)
    buf.write('-- 使用：psql -d catering -f data.postgres.sql\n\n')
    buf.write('BEGIN;\n\n')

    for t in tables:
        rows = conn.execute('SELECT * FROM %s' % t).fetchall()
        if not rows:
            continue
        cols = rows[0].keys()
        collist = ', '.join('"%s"' % c for c in cols)
        buf.write('-- %s：%d 行\n' % (t, len(rows)))
        # 每 200 行一条 INSERT，兼顾可读与速度
        for i in range(0, len(rows), 200):
            chunk = rows[i:i + 200]
            values = ',\n  '.join(
                '(' + ', '.join(quote(r[c]) for c in cols) + ')' for r in chunk)
            buf.write('INSERT INTO %s (%s) VALUES\n  %s;\n' % (t, collist, values))
        if t in IDENTITY_TABLES:
            buf.write(
                "SELECT setval(pg_get_serial_sequence('%s','id'), "
                "COALESCE((SELECT MAX(id) FROM %s), 1));\n" % (t, t))
        buf.write('\n')

    buf.write('COMMIT;\n')

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with io.open(OUT, 'w', encoding='utf-8') as f:
        f.write(buf.getvalue())

    size = os.path.getsize(OUT) / 1024
    print('已导出 %s' % os.path.abspath(OUT))
    print('共 %d 张表、%d 行数据、%.0f KB' % (len([s for s in stats if s[1]]), total, size))
    for t, n in stats:
        if n:
            print('  %-16s %d' % (t, n))


if __name__ == '__main__':
    main()
