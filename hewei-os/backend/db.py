"""SQLite 存储：建表与种子数据。首次启动自动初始化。"""
import os
import sqlite3

import config
import security

DB_PATH = config.DB_PATH

SCHEMA = """
CREATE TABLE IF NOT EXISTS stores (
  code TEXT PRIMARY KEY, name TEXT, region TEXT, type TEXT, manager TEXT,
  seats INTEGER, status TEXT, month_revenue TEXT, cost_rate TEXT, todo INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY, name TEXT, phone TEXT, password TEXT, role TEXT, store_code TEXT, supplier_code TEXT
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY, user_id INTEGER, expires_at TEXT
);
CREATE TABLE IF NOT EXISTS suppliers (
  code TEXT PRIMARY KEY, name TEXT, type TEXT, settle TEXT, credit_days INTEGER,
  score INTEGER, status TEXT
);
CREATE TABLE IF NOT EXISTS materials (
  id TEXT PRIMARY KEY, name TEXT, category TEXT, unit TEXT, price TEXT, safe_stock TEXT
);
CREATE TABLE IF NOT EXISTS orders (
  no TEXT PRIMARY KEY, store_code TEXT, supplier_code TEXT, status TEXT, total TEXT,
  items INTEGER, created_at TEXT, expected_at TEXT, erp_pushed INTEGER DEFAULT 0, remark TEXT
);
CREATE TABLE IF NOT EXISTS order_lines (
  order_no TEXT, material_id TEXT, name TEXT, spec TEXT, qty TEXT, price TEXT, amount TEXT
);
CREATE TABLE IF NOT EXISTS receipts (
  no TEXT PRIMARY KEY, order_no TEXT, store_code TEXT, status TEXT, expected_at TEXT, received_at TEXT
);
CREATE TABLE IF NOT EXISTS revenues (
  store_code TEXT, biz_date TEXT, weather TEXT, gross TEXT, discount TEXT, free TEXT,
  net TEXT, bills INTEGER, guests INTEGER, payments TEXT, takeout TEXT, remark TEXT,
  status TEXT, submitted_at TEXT, PRIMARY KEY (store_code, biz_date)
);
CREATE TABLE IF NOT EXISTS workorders (
  no TEXT PRIMARY KEY, product TEXT, qty TEXT, unit TEXT, status TEXT, progress INTEGER, plan_at TEXT
);
CREATE TABLE IF NOT EXISTS wo_materials (
  wo_no TEXT, name TEXT, need_qty TEXT, picked_qty TEXT, unit TEXT
);
CREATE TABLE IF NOT EXISTS shipments (
  no TEXT PRIMARY KEY, to_store TEXT, items INTEGER, status TEXT, driver TEXT, plate TEXT, depart_at TEXT
);
CREATE TABLE IF NOT EXISTS stock_batches (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, batch TEXT, qty TEXT, expire TEXT, status TEXT
);
CREATE TABLE IF NOT EXISTS losses (
  id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT, product TEXT, qty TEXT, reason TEXT
);
CREATE TABLE IF NOT EXISTS params (
  key TEXT PRIMARY KEY, label TEXT, value INTEGER, grp TEXT, description TEXT
);
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, title TEXT, body TEXT,
  tag TEXT, tag_type TEXT, is_read INTEGER DEFAULT 0, created_at TEXT
);
CREATE TABLE IF NOT EXISTS todos (
  id INTEGER PRIMARY KEY AUTOINCREMENT, store_code TEXT, grp TEXT, title TEXT,
  sub TEXT, tag TEXT, tag_type TEXT, route TEXT, due TEXT
);
CREATE TABLE IF NOT EXISTS pnl_month (
  store_code TEXT, month TEXT, revenue TEXT, cost TEXT, expense TEXT, labor TEXT,
  PRIMARY KEY (store_code, month)
);
"""


def is_pg():
    return config.DB_DRIVER == 'postgres'


def connect():
    if is_pg():
        try:
            import psycopg2
            from psycopg2.extras import RealDictCursor
        except ImportError:
            raise RuntimeError(
                'DB_DRIVER=postgres 需要 psycopg2：pip install psycopg2-binary')
        return psycopg2.connect(config.DATABASE_URL, cursor_factory=RealDictCursor)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def _cur(conn):
    """SQLite 的 Connection 自带 execute，psycopg2 需要显式 cursor。"""
    return conn.cursor() if is_pg() else conn


def _sql(sql):
    """统一用 ? 占位符，PG 下转成 %s。"""
    return sql.replace('?', '%s') if is_pg() else sql


def _exec(cur, sql, args):
    """执行并返回可用于 fetchall/lastrowid 的对象。

    sqlite3 的 execute 返回 cursor；psycopg2 返回 None，得用 cursor 自己。
    """
    if is_pg():
        cur.execute(_sql(sql), args)
        return cur
    return cur.execute(_sql(sql), args)


def query(sql, args=()):
    conn = connect()
    try:
        res = _exec(_cur(conn), sql, args)
        return [dict(r) for r in res.fetchall()]
    finally:
        conn.close()


def one(sql, args=()):
    rows = query(sql, args)
    return rows[0] if rows else None


def execute(sql, args=()):
    conn = connect()
    try:
        res = _exec(_cur(conn), sql, args)
        conn.commit()
        return None if is_pg() else res.lastrowid
    finally:
        conn.close()


STORES = [
    ('GZ001', '天河店', '广州', '直营', '陈晓', 86, '营业中', '286420', '30.8', 5),
    ('GZ002', '越秀店', '广州', '直营', '李强', 72, '营业中', '254180', '31.5', 2),
    ('GZ003', '海珠店', '广州', '直营', '王芳', 90, '营业中', '241600', '29.9', 3),
    ('GZ004', '荔湾店', '广州', '直营', '周敏', 64, '营业中', '232050', '32.1', 1),
    ('GZ005', '白云店', '广州', '直营', '黄敏', 78, '营业中', '218760', '30.2', 0),
    ('GZ006', '番禺店', '广州', '加盟', '刘伟', 68, '营业中', '205430', '33.4', 4),
    ('GZ007', '花都店', '广州', '加盟', '陈鹏', 60, '营业中', '188920', '30.6', 1),
    ('GZ008', '增城店', '广州', '加盟', '张伟', 56, '营业中', '176300', '31.0', 0),
    ('GZ009', '黄埔店', '广州', '直营', '李婷', 62, '营业中', '169880', '29.7', 2),
    ('GZ010', '南沙店', '广州', '加盟', '周浩', 54, '营业中', '152400', '30.5', 0),
    ('GZ011', '从化店', '广州', '加盟', '吴强', 48, '营业中', '141260', '34.2', 6),
    ('FS001', '佛山南海店', '佛山', '直营', '林静', 70, '筹备中', '119220', '31.8', 0),
]

USERS = [
    (1, '张伟', '13800000001', '123456', 'HQ_ADMIN', None, None),
    (2, '陈晓', '13800000002', '123456', 'STORE_MANAGER', 'GZ001', None),
    (3, '王磊', '13800000003', '123456', 'SRM_USER', None, 'S002'),
    (4, '周建国', '13800000004', '123456', 'FACTORY_MANAGER', None, None),
    (5, '王采购', '13800000005', '123456', 'PURCHASER', None, None),
    (6, '陈商品', '13800000006', '123456', 'MERCHANDISER', None, None),
    (7, '李财务', '13800000007', '123456', 'FINANCE', None, None),
    (8, '张区域', '13800000008', '123456', 'REGION_MANAGER', None, None),
]

SUPPLIERS = [
    ('S001', '中央厨房', '内部', '月结 30 天', 30, 96, '合作中'),
    ('S002', '华南生鲜', '食材', '周结', 7, 88, '合作中'),
    ('S003', '顺发粮油', '粮油', '月结 15 天', 15, 92, '合作中'),
    ('S004', '粤包材', '包材', '现结', 0, 85, '合作中'),
    ('S005', '清源清洁', '易耗', '月结 30 天', 30, 79, '暂停'),
]

MATERIALS = [
    ('M001', '丝苗米', '米面粮油', 'kg', '6.00', '150'),
    ('M002', '广式腊肠', '肉禽蛋', 'kg', '46.00', '25'),
    ('M003', '五花腊肉', '肉禽蛋', 'kg', '42.00', '20'),
    ('M004', '菜心', '蔬菜', 'kg', '5.00', '20'),
    ('M010', '干香菇', '干货', 'kg', '30.00', '10'),
    ('M020', '煲仔酱油', '调味', 'L', '9.00', '15'),
    ('M021', '花生油', '米面粮油', 'L', '14.00', '10'),
    ('M022', '葱花', '蔬菜', 'kg', '6.00', '3'),
    ('M030', '外卖打包盒', '包材', '个', '0.60', '3000'),
]

ORDERS = [
    ('OD20261209002', 'GZ001', 'S001', 'PENDING_REVIEW', '1674.00', 6, '2026-12-09 21:08', '2026-12-10 09:00', 0, '本次不订：瓦煲'),
    ('OD20261209001', 'GZ001', 'S001', 'PENDING_REVIEW', '486.00', 3, '2026-12-09 16:40', '2026-12-10 09:00', 0, ''),
    ('OD20261208001', 'GZ001', 'S001', 'PENDING_RECEIPT', '2120.00', 8, '2026-12-08 17:20', '2026-12-09 09:00', 1, ''),
    ('OD20261208003', 'GZ002', 'S001', 'PENDING_RECEIPT', '2120.00', 8, '2026-12-08 17:20', '2026-12-09 09:00', 1, ''),
    ('OD20261208002', 'GZ003', 'S002', 'REVIEWING', '2340.00', 5, '2026-12-08 16:05', '2026-12-09 06:00', 0, ''),
    ('OD20261207004', 'GZ006', 'S001', 'PENDING_RECEIPT', '1420.00', 5, '2026-12-07 20:15', '2026-12-08 09:00', 1, ''),
    ('OD20261207002', 'GZ004', 'S001', 'COMPLETED', '1905.00', 7, '2026-12-07 19:30', '2026-12-08 09:00', 1, ''),
]

ORDER_LINES = {
    'OD20261209002': [
        ('M001', '丝苗米', '25kg/袋', '6', '128.00', '768.00'),
        ('M002', '广式腊肠', '1kg/包', '8', '46.00', '368.00'),
        ('M003', '五花腊肉', '1kg/包', '5', '42.00', '210.00'),
        ('M004', '菜心', '5kg/箱', '4', '35.00', '140.00'),
        ('M020', '煲仔酱油', '5L/桶', '2', '58.00', '116.00'),
        ('M030', '外卖打包盒', '100 个/包', '4', '18.00', '72.00'),
    ],
    'OD20261209001': [
        ('M010', '干香菇', '1kg/包', '3', '30.00', '90.00'),
        ('M021', '花生油', '5L/桶', '2', '168.00', '336.00'),
        ('M022', '葱花', '1kg/包', '10', '6.00', '60.00'),
    ],
}

WORKORDERS = [
    ('MO2026120901', '煲仔酱油', '120.0', 'L', 'PENDING_PICK', 0, '2026-12-09 10:00'),
    ('MO2026120902', '腌制排骨', '80.0', 'kg', 'IN_PRODUCTION', 60, '2026-12-09 14:00'),
    ('MO2026120903', '腊味料包', '200.0', '包', 'COMPLETED', 100, '2026-12-09 09:00'),
    ('MO2026120904', '高汤底', '150.0', 'L', 'PENDING_PICK', 0, '2026-12-09 16:00'),
]

WO_MATERIALS = [
    ('MO2026120901', '生抽', '72.0', '', 'L'),
    ('MO2026120901', '老抽', '24.0', '', 'L'),
    ('MO2026120901', '冰糖', '18.0', '', 'kg'),
    ('MO2026120901', '香料包', '6.0', '', 'kg'),
    ('MO2026120902', '猪肋排', '92.0', '', 'kg'),
    ('MO2026120902', '腌料', '8.0', '', 'kg'),
]

SHIPMENTS = [
    ('SH2026120901', '天河店', 6, 'PENDING', '陈师傅', '粤A·12345', ''),
    ('SH2026120902', '越秀店', 8, 'IN_TRANSIT', '李师傅', '粤A·66888', '2026-12-09 07:40'),
    ('SH2026120903', '海珠店', 4, 'PENDING', '—', '', ''),
]

STOCK = [
    ('煲仔酱油', 'B20261205', '86.0', '2026-12-20', '正常'),
    ('腌制排骨', 'B20261204', '12.0', '2026-12-12', '临期'),
    ('腊味料包', 'B20261203', '48.0', '2027-01-15', '正常'),
    ('高汤底', 'B20261202', '20.0', '2026-12-11', '临期'),
]

LOSSES = [
    ('2026-12-09 09:20', '煲仔酱油', '2.4', '灌装洒漏'),
    ('2026-12-08 15:10', '腌制排骨', '1.8', '切配损耗'),
    ('2026-12-08 11:05', '腊味料包', '6', '封口不良'),
]

PARAMS = [
    ('poApprove', '采购订单需区域经理审批', 1, '采购', '金额超过 5000 元时触发'),
    ('mustPlan', '订货必须选择订货方案', 1, '采购', '未选订货方案不能提交'),
    ('autoErp', '入库单自动生成 ERP 单据', 0, '采购', '关闭时需人工推送'),
    ('negativeStock', '门店允许负库存', 0, '库存', '开启后按最近进价暂估成本'),
    ('bomApprove', '成本卡变更需审批', 1, '商品', '门店版 BOM 变更走商品部审批'),
    ('revenueManual', '营收日报需手工确认', 1, '门店', 'POS 带出后仍需店长确认'),
    ('supplierRecon', '供应商可主动发起对账', 1, '财务', '关闭后仅采购方可发起'),
    ('stocktakeReview', '盘点差异超 5% 需复盘', 1, '库存', '触发二次盘点任务'),
]

MESSAGES = [
    (1, '费用申请已通过', '区域经理 张伟 · 10:24', '通过', 'ok'),
    (1, '食材成本率超阈值', '昨日 31.2%，超目标 2.7 个点 · 08:05', '预警', 'bad'),
    (1, '12 月新品培训已发布', '总部运营部 · 昨天', '通知', ''),
    (1, '供应商已接单', '中央厨房 · 昨天 17:20', '接单', 'ok'),
]

TODOS = [
    ('GZ001', '订货', '订货单 OD20261209002', '中央厨房 · 6 个品项 · ¥1,674.00', '待审核', 'warn', '/pages/order-list/order-list', '今日'),
    ('GZ001', '订货', '到货单 RK20261209001', '中央厨房 · 预计 14:30 送达', '待收货', 'ok', '/pages/order-list/order-list', '今日'),
    ('GZ001', '审批', '费用申请 · 厨房排烟维修', '陈小燕提交 · ¥806.00 · 昨天', '待审批', 'warn', '/pages/expense/expense', '3 个工作日'),
    ('GZ001', '审批', '补卡申请 · 李婷', '12-08 下班漏打卡', '待审批', 'warn', '/pages/attendance/attendance', '今日'),
    ('GZ001', '检查', '周清洁计划 · 后厨地面', '每周二 · 需拍照', '未完成', 'bad', '/pages/qc/qc', '22:00'),
    ('GZ001', '人事', '陈小燕 · 健康证 12-21 到期', '还剩 12 天，需重新体检', '紧急', 'bad', '/pages/hr/hr', '提前 30 天'),
]


TABLES = [
    'sessions', 'messages', 'todos', 'losses', 'stock_batches', 'shipments',
    'wo_materials', 'workorders', 'revenues', 'receipts', 'order_lines', 'orders',
    'params', 'pnl_month', 'materials', 'suppliers', 'users', 'stores',
    'expenses', 'staff', 'contracts', 'schedules', 'attendance', 'inspections',
    'cleaning', 'docs', 'quizzes', 'questions', 'exams', 'members', 'campaigns',
    'dishes', 'boms', 'bom_lines', 'purchase_plans', 'recons', 'stocktakes',
    'transfers', 'vouchers', 'roles', 'approvals', 'logs', 'quotes',
    'quote_lines', 'purchase_applies', 'auth_fails', 'srm_quals', 'srm_staff',
]


def reset():
    """清空并重新灌入演示数据（仅演示用）。"""
    conn = connect()
    cur = _cur(conn)
    for t in TABLES:
        cur.execute('DROP TABLE IF EXISTS %s%s' % (t, ' CASCADE' if is_pg() else ''))
    conn.commit()
    conn.close()
    init()



SCHEMA_EXTRA = """
CREATE TABLE IF NOT EXISTS demo_state (
  id INTEGER PRIMARY KEY, payload TEXT, updated_at TEXT
);
CREATE TABLE IF NOT EXISTS expenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT, no TEXT, store_code TEXT, reason TEXT,
  category TEXT, amount TEXT, status TEXT, who TEXT, ts TEXT
);
CREATE TABLE IF NOT EXISTS staff (
  code TEXT PRIMARY KEY, name TEXT, store_code TEXT, role TEXT, join_date TEXT, status TEXT
);
CREATE TABLE IF NOT EXISTS contracts (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, store_code TEXT,
  contract_end TEXT, health_end TEXT, status TEXT
);
CREATE TABLE IF NOT EXISTS schedules (
  store_code TEXT, week TEXT, people INTEGER, hours TEXT, eff TEXT, status TEXT
);
CREATE TABLE IF NOT EXISTS attendance (
  store_code TEXT, month TEXT, should INTEGER, actual INTEGER,
  late INTEGER, leave_days INTEGER, abnormal INTEGER
);
CREATE TABLE IF NOT EXISTS inspections (
  id INTEGER PRIMARY KEY AUTOINCREMENT, store_code TEXT, type TEXT, score INTEGER,
  issues INTEGER, status TEXT, ts TEXT
);
CREATE TABLE IF NOT EXISTS cleaning (
  store_code TEXT, week TEXT, total INTEGER, done INTEGER, overdue INTEGER, rate TEXT
);
CREATE TABLE IF NOT EXISTS docs (
  id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, category TEXT, version TEXT,
  read_rate TEXT, updated TEXT, content TEXT
);
CREATE TABLE IF NOT EXISTS quizzes (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, qcount INTEGER, scope TEXT, updated TEXT
);
CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT, quiz_id INTEGER, q TEXT, options TEXT, answer INTEGER
);
CREATE TABLE IF NOT EXISTS exams (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, bank TEXT, score INTEGER, result TEXT, ts TEXT
);
CREATE TABLE IF NOT EXISTS members (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, phone TEXT, level TEXT,
  balance TEXT, last_visit TEXT, store_code TEXT
);
CREATE TABLE IF NOT EXISTS campaigns (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, type TEXT, period TEXT,
  used TEXT, revenue TEXT, roi TEXT
);
CREATE TABLE IF NOT EXISTS dishes (
  code TEXT PRIMARY KEY, name TEXT, category TEXT, price TEXT, cost TEXT,
  rate TEXT, sales INTEGER, status TEXT, has_bom INTEGER
);
CREATE TABLE IF NOT EXISTS boms (
  code TEXT PRIMARY KEY, dish TEXT, scope TEXT, version TEXT, cost TEXT,
  rate TEXT, effective TEXT, status TEXT
);
CREATE TABLE IF NOT EXISTS bom_lines (
  bom_code TEXT, material TEXT, qty TEXT, net_rate TEXT, gross TEXT, price TEXT, amount TEXT
);
CREATE TABLE IF NOT EXISTS purchase_plans (
  no TEXT PRIMARY KEY, store_code TEXT, items INTEGER, amount TEXT, status TEXT, ts TEXT
);
CREATE TABLE IF NOT EXISTS recons (
  id INTEGER PRIMARY KEY AUTOINCREMENT, supplier_code TEXT, period TEXT,
  payable TEXT, diff TEXT, status TEXT, ts TEXT
);
CREATE TABLE IF NOT EXISTS stocktakes (
  no TEXT PRIMARY KEY, store_code TEXT, warehouse TEXT, type TEXT, diff TEXT, status TEXT
);
CREATE TABLE IF NOT EXISTS transfers (
  no TEXT PRIMARY KEY, from_wh TEXT, to_wh TEXT, items INTEGER, status TEXT, ts TEXT
);
CREATE TABLE IF NOT EXISTS vouchers (
  period TEXT, store_code TEXT, vcount INTEGER, status TEXT, ts TEXT
);
CREATE TABLE IF NOT EXISTS roles (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, users INTEGER, scope TEXT, perms TEXT
);
CREATE TABLE IF NOT EXISTS approvals (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, doc TEXT, cond TEXT, approver TEXT, status TEXT
);
CREATE TABLE IF NOT EXISTS logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT, who TEXT, action TEXT, target TEXT, ip TEXT
);
CREATE TABLE IF NOT EXISTS quotes (
  no TEXT PRIMARY KEY, supplier_code TEXT, title TEXT, items INTEGER, deadline TEXT, status TEXT
);
CREATE TABLE IF NOT EXISTS quote_lines (
  quote_no TEXT, name TEXT, spec TEXT, ref_price TEXT, my_price TEXT
);
CREATE TABLE IF NOT EXISTS srm_quals (
  id INTEGER PRIMARY KEY AUTOINCREMENT, supplier_code TEXT, name TEXT,
  expire TEXT, status TEXT, file_id TEXT
);
CREATE TABLE IF NOT EXISTS srm_staff (
  code TEXT PRIMARY KEY, supplier_code TEXT, name TEXT, phone TEXT,
  role TEXT, status TEXT
);
CREATE TABLE IF NOT EXISTS auth_fails (
  phone TEXT PRIMARY KEY, fails INTEGER, locked_until TEXT
);
CREATE TABLE IF NOT EXISTS purchase_applies (
  no TEXT PRIMARY KEY, store_code TEXT, reason TEXT, amount TEXT, status TEXT, ts TEXT
);
"""

SEED_EXTRA = {
    'expenses': [
        ('FY2026120901', 'GZ001', '厨房排烟维修', '设备采购、维修', '806.00', 'PENDING', '陈晓', '2026-12-09'),
        ('FY2026120801', 'GZ002', '门店海报制作', '营销宣传推广', '1200.00', 'PENDING', '李强', '2026-12-08'),
        ('FY2026120701', 'GZ003', '清洁用品补货', '清洁用品', '326.00', 'APPROVED', '王芳', '2026-12-07'),
        ('FY2026120601', 'GZ006', '员工节日福利', '员工福利', '2400.00', 'APPROVED', '刘伟', '2026-12-06'),
        ('FY2026120501', 'GZ004', '快递物流费', '交通快递物流', '180.00', 'REJECTED', '周敏', '2026-12-05'),
    ],
    'staff': [
        ('E001', '陈晓', 'GZ001', '店长', '2023-04-12', '在职'),
        ('E002', '李敏', 'GZ001', '收银', '2024-06-01', '在职'),
        ('E003', '陈小燕', 'GZ001', '服务员', '2025-02-18', '在职'),
        ('E004', '刘伟', 'GZ001', '厨师', '2022-11-05', '在职'),
        ('E005', '周浩', 'GZ001', '厨工', '2026-12-01', '试用期'),
        ('E006', '黄敏', 'GZ002', '收银', '2024-03-20', '在职'),
        ('E007', '吴强', 'GZ006', '服务员', '2023-08-15', '离职'),
    ],
    'contracts': [
        ('陈晓', 'GZ001', '2027-04-11', '2027-01-20', '正常'),
        ('李敏', 'GZ001', '2026-12-31', '2026-12-28', '30 天内到期'),
        ('陈小燕', 'GZ001', '2027-02-17', '2026-12-21', '7 天内到期'),
        ('刘伟', 'GZ001', '2026-12-31', '2027-03-10', '30 天内到期'),
        ('周浩', 'GZ001', '2029-11-30', '2027-05-06', '正常'),
        ('黄敏', 'GZ002', '2027-03-19', '2026-12-05', '已过期'),
    ],
    'schedules': [
        ('GZ001', '2026-W50', 12, '2496', '412', '已提交'),
        ('GZ002', '2026-W50', 10, '2080', '438', '已提交'),
        ('GZ003', '2026-W50', 11, '2288', '395', '待提交'),
        ('GZ006', '2026-W50', 9, '1872', '368', '待提交'),
    ],
    'attendance': [
        ('GZ001', '2026-12', 12, 11, 1, 1, 0),
        ('GZ002', '2026-12', 10, 10, 0, 0, 0),
        ('GZ003', '2026-12', 11, 10, 2, 1, 1),
        ('GZ006', '2026-12', 9, 8, 1, 1, 2),
    ],
    'inspections': [
        ('GZ001', 'QSC 月度巡检', 92, 2, '已完成', '2026-12-08'),
        ('GZ002', 'QSC 月度巡检', 88, 3, '待复查', '2026-12-07'),
        ('GZ006', '食安专项', 76, 6, '整改中', '2026-12-06'),
        ('GZ011', 'QSC 月度巡检', 71, 8, '整改中', '2026-12-05'),
        ('GZ003', '食安专项', 94, 1, '已完成', '2026-12-04'),
    ],
    'cleaning': [
        ('GZ001', '2026-W50', 24, 22, 1, '91.7'),
        ('GZ002', '2026-W50', 24, 24, 0, '100'),
        ('GZ003', '2026-W50', 24, 20, 2, '83.3'),
        ('GZ006', '2026-W50', 24, 17, 4, '70.8'),
        ('GZ011', '2026-W50', 24, 15, 6, '62.5'),
    ],
    'docs': [
        ('门店消防安全操作规范', '安全', 'v3', '96', '2026-11-20', '消防通道、灭火器、应急疏散要求'),
        ('食材留样与食安台账要求', '安全', 'v2', '92', '2026-11-18', '每餐留样 125g，冷藏 48 小时'),
        ('瓦煲饭出品标准（SOP 图解）', '产品', 'v5', '88', '2026-12-01', '米量、火候、出品时间'),
        ('12 月新品：腊味双拼煲仔饭', '产品', 'v1', '74', '2026-12-05', '新品配方与话术'),
        ('员工考勤与请假管理制度', '制度', 'v4', '100', '2026-10-08', '打卡、补卡、请假流程'),
        ('店长日周月工作清单', '管理', 'v2', '85', '2026-09-15', '日结、周盘、月度复盘'),
    ],
    'quizzes': [
        ('员工入职训练题库', 42, '入职必考', '2026-11-02'),
        ('门店运营服务训练题库', 88, '月度考核', '2026-12-01'),
        ('厨房生产训练题库', 56, '新品上市', '2026-11-20'),
        ('运营管理训练题库', 34, '店长晋升', '2026-10-15'),
    ],
    'exams': [
        ('李婷', '员工入职训练题库', 92, '通过', '2026-12-08 14:20'),
        ('周浩', '员工入职训练题库', 76, '未通过', '2026-12-08 15:05'),
        ('陈小燕', '门店运营服务训练题库', 88, '通过', '2026-12-06 10:12'),
        ('刘伟', '厨房生产训练题库', 96, '通过', '2026-12-05 16:40'),
        ('黄敏', '门店运营服务训练题库', 72, '未通过', '2026-12-04 11:30'),
    ],
    'members': [
        ('王芳', '138****6621', '金卡', '1280.00', '今天 12:20', 'GZ001'),
        ('李强', '139****3345', '银卡', '460.00', '昨天 19:05', 'GZ001'),
        ('周敏', '137****9082', '普卡', '128.00', '12-03', 'GZ002'),
        ('陈鹏', '136****4410', '金卡', '2180.00', '11-28', 'GZ003'),
        ('黄丽', '135****7723', '银卡', '860.00', '11-20', 'GZ004'),
    ],
    'campaigns': [
        ('双十二满减', '满减', '12-10 ~ 12-12', '1260', '42860.00', '3.4'),
        ('会员日 8 折', '会员价', '每周三', '860', '28420.00', '2.8'),
        ('新品尝鲜券', '券', '12-05 ~ 12-20', '420', '12600.00', '2.1'),
        ('美团团购套餐', '团购', '长期', '1860', '86420.00', '1.9'),
    ],
    'dishes': [
        ('D001', '腊味瓦煲饭', '煲仔饭', '22.00', '6.27', '28.5', 3842, '在售', 1),
        ('D002', '香菇滑鸡瓦煲饭', '煲仔饭', '22.00', '6.05', '27.5', 3210, '在售', 1),
        ('D003', '排骨煲仔饭', '煲仔饭', '24.00', '7.12', '29.7', 2860, '在售', 1),
        ('D004', '腊味双拼煲仔饭', '煲仔饭', '26.00', '8.40', '32.3', 1960, '在售', 1),
        ('D005', '例汤', '汤类', '6.00', '1.32', '22.0', 4520, '在售', 1),
        ('D006', '可乐', '饮料', '5.00', '1.80', '36.0', 3180, '在售', 1),
        ('D007', '腊味炒饭', '炒饭', '20.00', '0.00', '0', 420, '在售', 0),
    ],
    'boms': [
        ('B001', '腊味瓦煲饭', '集团版', 'v2', '6.27', '28.5', '2026-06-01', '生效'),
        ('B002', '香菇滑鸡瓦煲饭', '集团版', 'v1', '6.05', '27.5', '2026-01-01', '生效'),
        ('B003', '排骨煲仔饭', '集团版', 'v3', '7.12', '29.7', '2026-08-01', '生效'),
        ('B004', '腊味双拼煲仔饭', '门店版', 'v1', '8.40', '32.3', '2026-09-15', '待审批'),
        ('B005', '煲仔酱油（半成品）', '半成品', 'v2', '11.60', '-', '2026-03-01', '生效'),
    ],
    'purchase_plans': [
        ('PP2026121001', 'GZ001', 6, '1674.00', '待审核', '2026-12-09 21:08'),
        ('PP2026121002', 'GZ002', 4, '1120.00', '待审核', '2026-12-09 18:30'),
        ('PP2026120901', 'GZ003', 8, '2480.00', '已审核', '2026-12-08 20:15'),
        ('PP2026120902', 'GZ006', 5, '1420.00', '已审核', '2026-12-08 19:40'),
        ('PP2026120801', 'GZ004', 3, '860.00', '已驳回', '2026-12-07 21:10'),
    ],
    'recons': [
        ('S001', '2026-11', '186420.00', '0.00', '待确认', '2026-12-05'),
        ('S002', '2026-11', '42860.00', '-320.00', '有差异', '2026-12-04'),
        ('S003', '2026-11', '28140.00', '0.00', '已确认', '2026-12-03'),
        ('S004', '2026-11', '9260.00', '0.00', '已确认', '2026-12-02'),
    ],
    'stocktakes': [
        ('ST2026120801', 'GZ001', '原料仓', '月度全盘', '-680.00', '待审核'),
        ('ST2026120802', 'GZ002', '原料仓', '循环盘点', '120.00', '已完成'),
        ('ST2026120701', 'GZ006', '原料仓', '月度全盘', '-2340.00', '差异待复盘'),
        ('ST2026120702', 'GZ003', '包材仓', '循环盘点', '0.00', '已完成'),
    ],
    'transfers': [
        ('TR2026120901', '中央厨房', '天河店', 6, '在途', '2026-12-09 08:20'),
        ('TR2026120902', '中央厨房', '越秀店', 8, '已签收', '2026-12-09 07:40'),
        ('TR2026120801', '海珠店', '荔湾店', 2, '已签收', '2026-12-08 15:10'),
    ],
    'vouchers': [
        ('2026-11', 'GZ001', 86, '已结账', '2026-12-03 18:20'),
        ('2026-11', 'GZ002', 72, '已结账', '2026-12-03 18:05'),
        ('2026-11', 'GZ003', 78, '待结账', ''),
        ('2026-11', 'ALL', 842, '待结账', ''),
    ],
    'roles': [
        ('集团管理员', 2, '全部数据', '全部功能'),
        ('区域经理', 6, '本区域门店', '审批、查看、巡店'),
        ('采购员', 3, '采购与供应商', '分派、下单、询价'),
        ('商品部', 4, '菜品与 BOM', '成本卡、菜品上下架'),
        ('财务', 2, '全部财务数据', '对账、结算、核算表'),
        ('门店店长', 12, '本店', '订货、收货、填报、检查'),
    ],
    'approvals': [
        ('采购订单审批', '采购订单', '金额 > 5,000', '区域经理 → 采购总监', '启用'),
        ('费用报销审批', '费用申请', '金额 > 500', '区域经理 → 财务', '启用'),
        ('BOM 变更审批', '成本卡', '全部', '商品部', '启用'),
        ('盘点差异审批', '盘点单', '差异率 > 5%', '店长 → 区域经理', '启用'),
    ],
    'logs': [
        ('2026-12-09 20:40', '陈晓', '提交营收日报', '天河店 12-09', '10.2.1.31'),
        ('2026-12-09 18:22', '张伟', '审批通过', '费用申请 FY2026120701', '10.2.0.8'),
        ('2026-12-09 16:05', '王磊', '分派采购订单', 'OD20261208003', '10.2.0.15'),
        ('2026-12-09 10:12', '李敏', '导出核算表', '天河店 2026-11', '10.2.0.22'),
        ('2026-12-08 16:20', '张伟', '修改业务参数', '门店允许负库存 → 关闭', '10.2.0.8'),
        ('2026-12-08 09:30', '陈晓', '审核盘点单', 'ST2026120801', '10.2.1.31'),
    ],
    'quotes': [
        ('RFQ2026120901', 'S002', '12 月中旬蔬菜询价', 6, '2026-12-10 18:00', '待报价'),
        ('RFQ2026120801', 'S002', '腊味补货询价', 3, '2026-12-09 18:00', '已报价'),
        ('RFQ2026120501', 'S002', '包材年度询价', 8, '已截止', '已中标'),
    ],
    'purchase_applies': [
        ('PA2026120901', 'GZ001', '厨房设备突发故障', '750.00', '待审批', '2026-12-09'),
        ('PA2026120801', 'GZ003', '临时补充一次性餐具', '320.00', '已通过', '2026-12-08'),
    ],
    'srm_quals': [
        ('S002', '营业执照', '2028-05-20', '有效', ''),
        ('S002', '食品经营许可证', '2027-03-15', '有效', ''),
        ('S002', '农产品检验报告', '2026-12-31', '30 天内到期', ''),
        ('S002', '开户许可证', '长期', '有效', ''),
    ],
    'srm_staff': [
        ('U2001', 'S002', '王磊', '13800000003', '管理员', '在职'),
        ('U2002', 'S002', '李芳', '13812341234', '业务员', '在职'),
        ('U2003', 'S002', '陈强', '13856785678', '司机', '在职'),
    ],
}

BOM_LINES = [
    ('B001', '丝苗米', '220', '1.00', '220.0 g', '6.00 元/kg', '1.32'),
    ('B001', '广式腊肠', '45', '0.95', '47.4 g', '46.00 元/kg', '2.18'),
    ('B001', '五花腊肉', '35', '0.95', '36.8 g', '42.00 元/kg', '1.55'),
    ('B001', '菜心', '60', '0.80', '75.0 g', '5.00 元/kg', '0.38'),
    ('B001', '干香菇', '15', '0.85', '17.6 g', '30.00 元/kg', '0.53'),
    ('B001', '煲仔酱油', '15', '1.00', '15.0 ml', '9.00 元/L', '0.14'),
    ('B001', '花生油', '10', '1.00', '10.0 ml', '14.00 元/L', '0.14'),
    ('B001', '葱花', '5', '1.00', '5.0 g', '6.00 元/kg', '0.03'),
]

QUESTION_ROWS = [
    (1, '腊味瓦煲饭一份的标准米量是多少？', '["150 g","220 g","300 g","250 g"]', 1),
    (1, '从业人员健康证的有效期是多久？', '["半年","一年","两年","三年"]', 1),
    (1, '顾客反映菜品中有异物，第一步应该怎么做？', '["先向顾客解释原因","立即道歉并撤下菜品，同时上报店长","请顾客自行挑出","等顾客离开再处理"]', 1),
    (1, '餐饮单位食品留样应冷藏保存多少小时？', '["12 小时","24 小时","48 小时","72 小时"]', 2),
    (1, '外卖订单即将超时，正确的处理方式是？', '["等平台自动处理","主动联系顾客说明并同步门店","直接取消订单","不做处理"]', 1),
]


COLUMNS = {
    'expenses': 'no,store_code,reason,category,amount,status,who,ts',
    'staff': 'code,name,store_code,role,join_date,status',
    'contracts': 'name,store_code,contract_end,health_end,status',
    'schedules': 'store_code,week,people,hours,eff,status',
    'attendance': 'store_code,month,should,actual,late,leave_days,abnormal',
    'inspections': 'store_code,type,score,issues,status,ts',
    'cleaning': 'store_code,week,total,done,overdue,rate',
    'docs': 'title,category,version,read_rate,updated,content',
    'quizzes': 'name,qcount,scope,updated',
    'exams': 'name,bank,score,result,ts',
    'members': 'name,phone,level,balance,last_visit,store_code',
    'campaigns': 'name,type,period,used,revenue,roi',
    'dishes': 'code,name,category,price,cost,rate,sales,status,has_bom',
    'boms': 'code,dish,scope,version,cost,rate,effective,status',
    'purchase_plans': 'no,store_code,items,amount,status,ts',
    'recons': 'supplier_code,period,payable,diff,status,ts',
    'stocktakes': 'no,store_code,warehouse,type,diff,status',
    'transfers': 'no,from_wh,to_wh,items,status,ts',
    'vouchers': 'period,store_code,vcount,status,ts',
    'roles': 'name,users,scope,perms',
    'approvals': 'name,doc,cond,approver,status',
    'logs': 'ts,who,action,target,ip',
    'quotes': 'no,supplier_code,title,items,deadline,status',
    'purchase_applies': 'no,store_code,reason,amount,status,ts',
    'srm_quals': 'supplier_code,name,expire,status,file_id',
    'srm_staff': 'code,supplier_code,name,phone,role,status',
}


def seed_extra(conn):
    import time as _t
    for table, rows in SEED_EXTRA.items():
        marks = ','.join('?' * len(rows[0]))
        conn.executemany(
            'INSERT INTO %s (%s) VALUES (%s)' % (table, COLUMNS[table], marks), rows)
    # 初始营收：让门店首页一进去就有数据（日期用当天，避免过期）
    import json as _json
    pays = _json.dumps([
        {'channel': 'CASH', 'amount': '1320.00'},
        {'channel': 'WECHAT', 'amount': '3860.00'},
        {'channel': 'ALIPAY', 'amount': '1120.00'},
        {'channel': 'MEITUAN_GROUP', 'amount': '1240.00'},
        {'channel': 'DOUYIN_GROUP', 'amount': '640.00'},
        {'channel': 'MEMBER_CARD', 'amount': '472.00'},
    ], ensure_ascii=False)
    takeout = _json.dumps([
        {'channel': 'MEITUAN', 'orders': 42, 'amount': '1860.00'},
        {'channel': 'TAOBAO', 'orders': 16, 'amount': '748.00'},
        {'channel': 'JD', 'orders': 5, 'amount': '236.00'},
    ], ensure_ascii=False)
    for offset, net in ((0, '8652.00'), (-1, '9420.00')):
        day = _t.strftime('%Y-%m-%d', _t.localtime(_t.time() + offset * 86400))
        conn.execute(
            'INSERT INTO revenues (store_code,biz_date,weather,gross,discount,free,net,bills,guests,'
            'payments,takeout,remark,status,submitted_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
            ('GZ001', day, 'CLOUDY', '9860.00', '880.00', '328.00', net, 98, 126,
             pays, takeout, '午市暴雨，堂食少约 15 单', 'SUBMITTED', day + ' 21:30:00'))

    for row in BOM_LINES:
        conn.execute('INSERT INTO bom_lines VALUES (?,?,?,?,?,?,?)', row)
    for q in QUESTION_ROWS:
        conn.execute('INSERT INTO questions (quiz_id,q,options,answer) VALUES (?,?,?,?)', q)
    for name, spec, ref in [
        ('菜心', '5kg/箱', '35.00'), ('生菜', '5kg/箱', '28.00'),
        ('番茄', '10kg/箱', '62.00'), ('土豆', '20kg/袋', '76.00'),
        ('洋葱', '10kg/袋', '42.00'), ('生姜', '5kg/箱', '48.00'),
    ]:
        conn.execute('INSERT INTO quote_lines VALUES (?,?,?,?,?)',
                     ('RFQ2026120901', name, spec, ref, ''))

EXTRA_TABLES = [
    'expenses', 'staff', 'contracts', 'schedules', 'attendance', 'inspections',
    'cleaning', 'docs', 'quizzes', 'questions', 'exams', 'members', 'campaigns',
    'dishes', 'boms', 'bom_lines', 'purchase_plans', 'recons', 'stocktakes',
    'transfers', 'vouchers', 'roles', 'approvals', 'logs', 'quotes',
    'quote_lines', 'purchase_applies', 'auth_fails', 'srm_quals', 'srm_staff',
]


BOOTSTRAP = {}


PG_SCHEMA_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                              'deploy', 'schema.postgres.sql')


def _pg_schema_sql():
    """去掉 psql 专用语句，psycopg2 里不能执行 CREATE DATABASE 与 \\connect。"""
    lines = []
    for ln in open(PG_SCHEMA_FILE, encoding='utf-8'):
        if ln.strip().upper().startswith('CREATE DATABASE'):
            continue
        if ln.strip().startswith('\\connect'):
            continue
        lines.append(ln)
    return ''.join(lines)


def init():
    conn = connect()
    if is_pg():
        cur = conn.cursor()
        cur.execute(_pg_schema_sql())
        conn.commit()
    else:
        conn.executescript(SCHEMA)
        conn.executescript(SCHEMA_EXTRA)
    cur = conn.execute('SELECT COUNT(*) AS c FROM stores')
    if cur.fetchone()['c']:
        conn.close()
        return

    if config.SEED_MODE == 'none':
        conn.commit()
        conn.close()
        return

    if config.SEED_MODE == 'minimal':
        import secrets as _s
        pwd = config.ADMIN_PASSWORD or _s.token_hex(6)
        conn.execute('INSERT INTO users VALUES (?,?,?,?,?,?,?)',
                     (1, '系统管理员', config.ADMIN_PHONE,
                      security.hash_password(pwd), 'HQ_ADMIN', None, None))
        conn.execute('INSERT INTO params VALUES (?,?,?,?,?)',
                     ('poApprove', '采购订单需区域经理审批', 1, '采购', '金额超过 5000 元时触发'))
        conn.commit()
        conn.close()
        BOOTSTRAP['admin'] = (config.ADMIN_PHONE, pwd)
        return

    conn.executemany('INSERT INTO stores VALUES (?,?,?,?,?,?,?,?,?,?)', STORES)
    conn.executemany('INSERT INTO users VALUES (?,?,?,?,?,?,?)', [
        (u[0], u[1], u[2], security.hash_password(u[3]), u[4], u[5], u[6]) for u in USERS
    ])
    conn.executemany('INSERT INTO suppliers VALUES (?,?,?,?,?,?,?)', SUPPLIERS)
    conn.executemany('INSERT INTO materials VALUES (?,?,?,?,?,?)', MATERIALS)
    conn.executemany('INSERT INTO orders VALUES (?,?,?,?,?,?,?,?,?,?)', ORDERS)

    for order_no, lines in ORDER_LINES.items():
        for line in lines:
            conn.execute(
                'INSERT INTO order_lines VALUES (?,?,?,?,?,?,?)',
                (order_no,) + line)

    conn.executemany('INSERT INTO workorders VALUES (?,?,?,?,?,?,?)', WORKORDERS)
    conn.executemany('INSERT INTO wo_materials VALUES (?,?,?,?,?)', WO_MATERIALS)
    conn.executemany('INSERT INTO shipments VALUES (?,?,?,?,?,?,?)', SHIPMENTS)
    conn.executemany('INSERT INTO stock_batches (name,batch,qty,expire,status) VALUES (?,?,?,?,?)', STOCK)
    conn.executemany('INSERT INTO losses (ts,product,qty,reason) VALUES (?,?,?,?)', LOSSES)
    conn.executemany('INSERT INTO params VALUES (?,?,?,?,?)', PARAMS)
    conn.executemany(
        'INSERT INTO messages (user_id,title,body,tag,tag_type) VALUES (?,?,?,?,?)', MESSAGES)
    conn.executemany(
        'INSERT INTO messages (user_id,title,body,tag,tag_type) VALUES (?,?,?,?,?)', [
            (3, '新订单待接单', '天河店 · 6 个品项 · ¥1,674.00', '接单', 'warn'),
            (3, '11 月对账单已生成', '应付 ¥42,860.00，差异 -320.00', '对账', 'blue'),
            (3, '询价单待报价', '12 月中旬蔬菜询价 · 截止 12-10 18:00', '报价', 'warn'),
            (3, '资质到期提醒', '农产品检验报告 12-31 到期', '资质', 'bad'),
        ])
    conn.executemany(
        'INSERT INTO todos (store_code,grp,title,sub,tag,tag_type,route,due) VALUES (?,?,?,?,?,?,?,?)', TODOS)

    conn.execute(
        'INSERT INTO pnl_month VALUES (?,?,?,?,?,?)',
        ('GZ001', '2026-11', '286420.00', '94630.00', '42248.00', '52000.00'))

    seed_extra(conn)
    conn.commit()
    conn.close()
