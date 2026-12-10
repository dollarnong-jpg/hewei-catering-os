#!/usr/bin/env python3
"""SQLite → PostgreSQL 一键迁移。

串起五步：预检 → 备份 → 建表 → 导数据 → 校验，最后打印切换指令。

用法：
    python3 tools/migrate_to_pg.py --dry-run      # 只做预检和准备，不连 PG
    python3 tools/migrate_to_pg.py                # 完整迁移
    python3 tools/migrate_to_pg.py --force        # 目标库非空时先清空再导
    python3 tools/migrate_to_pg.py --yes          # 跳过交互确认

安全约定：
- 不会自动停服务，只提示你停；导入期间如果在写，数据会对不上。
- 目标库非空默认中止，必须显式 --force。
- 每步失败立刻停，不继续往下走。
"""
import argparse
import os
import shutil
import sqlite3
import subprocess
import sys
import time

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE)

import config  # noqa: E402

SCHEMA_FILE = os.path.join(BASE, 'deploy', 'schema.postgres.sql')
DATA_FILE = os.path.join(BASE, 'deploy', 'data.postgres.sql')
BACKUP_DIR = os.path.join(BASE, 'deploy', 'backups')

STEP = [0]


def title(text):
    STEP[0] += 1
    print('\n[%d] %s' % (STEP[0], text))


def ok(text):
    print('    [OK]   %s' % text)


def warn(text):
    print('    [WARN] %s' % text)


def die(text, hint=''):
    print('    [FAIL] %s' % text)
    if hint:
        print('           %s' % hint)
    sys.exit(1)


def run(cmd, env=None):
    p = subprocess.run(cmd, shell=isinstance(cmd, str), capture_output=True,
                       text=True, env=env)
    return p.returncode, (p.stdout or '').strip(), (p.stderr or '').strip()


def psql(sql, url):
    code, out, err = run(['psql', url, '-v', 'ON_ERROR_STOP=1', '-tA', '-c', sql])
    if code != 0:
        raise RuntimeError(err or out)
    return out


def psql_file(path, url):
    code, out, err = run(['psql', url, '-v', 'ON_ERROR_STOP=1', '-q', '-f', path])
    if code != 0:
        raise RuntimeError(err or out)
    return out


def sqlite_tables(db_path):
    conn = sqlite3.connect(db_path)
    names = [r[0] for r in conn.execute(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")]
    conn.close()
    return names


def sqlite_count(db_path, table):
    conn = sqlite3.connect(db_path)
    n = conn.execute('SELECT COUNT(*) FROM %s' % table).fetchone()[0]
    conn.close()
    return n


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dry-run', action='store_true', help='只预检并生成脚本，不连 PG')
    ap.add_argument('--force', action='store_true', help='目标库非空时先清空')
    ap.add_argument('--yes', action='store_true', help='跳过交互确认')
    ap.add_argument('--url', default=os.environ.get('DATABASE_URL', ''), help='PG 连接串')
    args = ap.parse_args()

    url = args.url
    src = config.DB_PATH
    mode = 'DRY-RUN' if args.dry_run else '正式迁移'

    print('=' * 66)
    print(' SQLite → PostgreSQL 迁移（%s）' % mode)
    print(' 源库  %s' % src)
    print(' 目标  %s' % (url or '<未设置 DATABASE_URL>'))
    print('=' * 66)

    # ---------- 1. 预检 ----------
    title('预检')
    if not os.path.exists(src):
        die('源库不存在：%s' % src, '先启动一次服务生成，或设置 DB_PATH')
    ok('源库存在，%.0f KB' % (os.path.getsize(src) / 1024))

    if not args.dry_run:
        if not url:
            die('未设置 DATABASE_URL', "export DATABASE_URL='postgresql://user:pass@host:5432/catering'")
        if not shutil.which('psql'):
            die('找不到 psql 命令', '安装 PostgreSQL 客户端，或把 psql 加入 PATH')
        try:
            import psycopg2  # noqa: F401
        except ImportError:
            die('缺少 psycopg2', 'pip install psycopg2-binary')
        code, _, err = run(['psql', url, '-tA', '-c', 'SELECT 1'])
        if code != 0:
            die('连不上目标库', err)
        ok('目标库连接正常')
        version = psql('SHOW server_version', url)
        ok('PostgreSQL %s' % version)

    tables = sqlite_tables(src)
    total_rows = sum(sqlite_count(src, t) for t in tables)
    ok('源库 %d 张表、%d 行数据' % (len(tables), total_rows))

    # ---------- 2. 停机确认 ----------
    title('确认已停写')
    if not args.yes and not args.dry_run:
        print('    导入期间如果有写入，两边数据会对不上。')
        ans = input('    确认服务已停止写入？[y/N] ').strip().lower()
        if ans != 'y':
            die('已取消', '停掉服务后重跑，或加 --yes 跳过')
    ok('继续')

    # ---------- 3. 备份 ----------
    title('备份源库')
    os.makedirs(BACKUP_DIR, exist_ok=True)
    stamp = time.strftime('%Y%m%d-%H%M%S')
    backup = os.path.join(BACKUP_DIR, 'app-%s.db' % stamp)
    src_conn = sqlite3.connect(src)
    dst_conn = sqlite3.connect(backup)
    src_conn.backup(dst_conn)
    dst_conn.close()
    src_conn.close()
    if not os.path.exists(backup):
        die('备份失败')
    ok('已备份到 %s（%.0f KB）' % (backup, os.path.getsize(backup) / 1024))

    # ---------- 4. 生成建表脚本 ----------
    title('生成建表脚本')
    code, out, err = run([sys.executable, os.path.join(BASE, 'tools', 'gen_pg_schema.py')])
    if code != 0:
        die('生成失败', err)
    ok('已生成 %s' % os.path.basename(SCHEMA_FILE))

    # ---------- 5. 建表 ----------
    title('在目标库建表')
    if args.dry_run:
        ok('（dry-run 跳过）将执行：psql -f %s' % os.path.basename(SCHEMA_FILE))
    else:
        try:
            psql_file(SCHEMA_FILE, url)
        except RuntimeError as e:
            die('建表失败', str(e))
        n = psql("SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='public'", url)
        ok('目标库现有 %s 张表' % n)

        existing = psql('SELECT COALESCE(SUM(1),0) FROM stores', url) if 'stores' in \
            psql("SELECT table_name FROM information_schema.tables WHERE table_schema='public'", url) else '0'
        if int(existing or 0) > 0:
            if not args.force:
                die('目标库已有数据（stores=%s）' % existing, '确需覆盖请加 --force，会先清空全部表')
            warn('目标库非空，按 --force 清空')
            for t in reversed(tables):
                psql('TRUNCATE TABLE %s CASCADE' % t, url)
            ok('已清空')

    # ---------- 6. 导出数据 ----------
    title('导出源数据')
    code, out, err = run([sys.executable, os.path.join(BASE, 'tools', 'export_pg.py')])
    if code != 0:
        die('导出失败', err)
    for line in out.split('\n')[:2]:
        ok(line)
    if not os.path.exists(DATA_FILE):
        die('未生成数据文件')

    # ---------- 7. 导入 ----------
    title('导入目标库')
    if args.dry_run:
        ok('（dry-run 跳过）将执行：psql -f %s' % os.path.basename(DATA_FILE))
    else:
        try:
            psql_file(DATA_FILE, url)
        except RuntimeError as e:
            die('导入失败', str(e))
        ok('导入完成')

    # ---------- 8. 校验 ----------
    title('校验')
    if args.dry_run:
        warn('dry-run 不做真实比对')
        print('    将校验：逐表行数、金额合计、自增序列')
    else:
        bad = []
        for t in tables:
            s = sqlite_count(src, t)
            try:
                p = int(psql('SELECT COUNT(*) FROM %s' % t, url))
            except RuntimeError as e:
                bad.append('%s 查询失败：%s' % (t, e))
                continue
            if s != p:
                bad.append('%s 行数不一致（SQLite %d / PG %d）' % (t, s, p))
        if bad:
            for b in bad[:5]:
                print('    [FAIL] %s' % b)
            die('行数校验未通过，共 %d 张表不一致' % len(bad))
        ok('%d 张表行数全部一致' % len(tables))

        # 金额合计
        conn = sqlite3.connect(src)
        s_total = conn.execute('SELECT COALESCE(SUM(CAST(total AS REAL)),0) FROM orders').fetchone()[0]
        s_net = conn.execute('SELECT COALESCE(SUM(CAST(net AS REAL)),0) FROM revenues').fetchone()[0]
        conn.close()
        p_total = float(psql('SELECT COALESCE(SUM(CAST(total AS NUMERIC)),0) FROM orders', url))
        p_net = float(psql('SELECT COALESCE(SUM(CAST(net AS NUMERIC)),0) FROM revenues', url))
        if round(s_total, 2) != round(p_total, 2) or round(s_net, 2) != round(p_net, 2):
            die('金额合计不一致', 'orders %.2f/%.2f  revenues %.2f/%.2f' % (
                s_total, p_total, s_net, p_net))
        ok('金额合计一致（订单 %.2f，营收 %.2f）' % (p_total, p_net))

        # 自增序列
        seq_bad = []
        for t in tables:
            try:
                maxid = psql('SELECT COALESCE(MAX(id),0) FROM %s' % t, url)
            except RuntimeError:
                continue
            seqname = psql("SELECT pg_get_serial_sequence('%s','id')" % t, url)
            if not seqname or seqname == '':
                continue
            last = psql('SELECT last_value FROM %s' % seqname, url)
            if int(last) < int(maxid):
                seq_bad.append('%s 序列 %s 落后于最大 id %s' % (t, last, maxid))
        if seq_bad:
            for b in seq_bad:
                print('    [FAIL] %s' % b)
            die('自增序列未对齐，新插入会主键冲突')
        ok('自增序列全部对齐')

    # ---------- 9. 收尾 ----------
    title('迁移完成')
    print('''
    切换方式（改环境变量后重启服务）：

        export DB_DRIVER=postgres
        export DATABASE_URL='%s'

    重启后确认：
        curl /ready            → code=0，stores 数量与源库一致
        登录一次、下一单、报一次工

    回滚方式（30 天内都可用）：

        unset DB_DRIVER
        export DB_PATH=%s

    源库备份：%s
''' % (url or '<DATABASE_URL>', src, backup))


if __name__ == '__main__':
    main()
