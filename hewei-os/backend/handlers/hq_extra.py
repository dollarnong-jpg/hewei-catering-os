"""总部端补齐：营收、运营、商品、采购、财务、人事、培训、会员、数据、系统。"""
import time
from decimal import Decimal

import db
from router import route
from common import ApiError, money, camel_list, today_str
from handlers.store import STATUS_TEXT


# ---------------- 营收与运营 ----------------
@route('GET', '/api/v1/hq/revenue')
def hq_revenue(ctx):
    store = ctx.q('storeCode')
    date = ctx.q('date')
    sql = 'SELECT r.*, s.name AS store_name FROM revenues r LEFT JOIN stores s ON s.code = r.store_code WHERE 1=1'
    args = []
    if store:
        sql += ' AND r.store_code = ?'
        args.append(store)
    if date:
        sql += ' AND r.biz_date = ?'
        args.append(date)
    rows = db.query(sql + ' ORDER BY r.biz_date DESC', tuple(args))
    return {'list': [{
        'storeCode': r['store_code'],
        'storeName': r['store_name'] or r['store_code'],
        'bizDate': r['biz_date'],
        'netAmount': r['net'],
        'bills': r['bills'],
        'guests': r['guests'],
        'status': r['status'],
    } for r in rows]}


@route('POST', '/api/v1/hq/revenue/(?P<id>[A-Za-z0-9_-]+)/review')
def review_revenue(ctx):
    key = ctx.params['id']
    if '_' not in key:
        raise ApiError(40001, '参数格式应为 storeCode_date')
    store, date = key.split('_', 1)
    row = db.one('SELECT * FROM revenues WHERE store_code = ? AND biz_date = ?', (store, date))
    if not row:
        raise ApiError(40401, '日报不存在')
    db.execute("UPDATE revenues SET status = 'REVIEWED' WHERE store_code = ? AND biz_date = ?",
               (store, date))
    return {'storeCode': store, 'bizDate': date, 'status': 'REVIEWED'}


@route('GET', '/api/v1/hq/inspections')
def hq_inspections(ctx):
    rows = db.query('SELECT * FROM inspections ORDER BY id DESC')
    return {'list': camel_list(rows)}


@route('POST', '/api/v1/hq/inspections/(?P<id>[0-9]+)/rectify')
def rectify(ctx):
    row = db.one('SELECT * FROM inspections WHERE id = ?', (int(ctx.params['id']),))
    if not row:
        raise ApiError(40401, '巡检记录不存在')
    db.execute("UPDATE inspections SET status = '整改中' WHERE id = ?", (row['id'],))
    return {'id': str(row['id']), 'status': '整改中'}


@route('GET', '/api/v1/hq/cleaning')
def hq_cleaning(ctx):
    rows = db.query('SELECT * FROM cleaning ORDER BY store_code')
    return {'list': camel_list(rows)}


@route('GET', '/api/v1/hq/schedules')
def hq_schedules(ctx):
    rows = db.query('SELECT * FROM schedules ORDER BY store_code')
    return {'list': camel_list(rows)}


@route('POST', '/api/v1/hq/schedules/(?P<storeId>[A-Za-z0-9]+)/remind')
def remind_schedule(ctx):
    return {'storeCode': ctx.params['storeId'], 'reminded': True}


@route('GET', '/api/v1/hq/attendance')
def hq_attendance(ctx):
    rows = db.query('SELECT * FROM attendance ORDER BY store_code')
    return {'list': camel_list(rows)}


# ---------------- 商品与 BOM ----------------
@route('GET', '/api/v1/hq/dishes')
def hq_dishes(ctx):
    cat = ctx.q('category')
    kw = ctx.q('keyword')
    sql = 'SELECT * FROM dishes WHERE 1=1'
    args = []
    if cat and cat != '全部':
        sql += ' AND category = ?'
        args.append(cat)
    if kw:
        sql += ' AND (name LIKE ? OR code LIKE ?)'
        args += ['%' + kw + '%', '%' + kw + '%']
    rows = db.query(sql + ' ORDER BY code', tuple(args))
    return {'list': [{
        'code': r['code'], 'name': r['name'], 'category': r['category'],
        'price': r['price'], 'cost': r['cost'], 'rate': r['rate'],
        'sales': r['sales'], 'status': r['status'], 'hasBom': bool(r['has_bom']),
    } for r in rows]}


@route('GET', '/api/v1/hq/dishes/(?P<code>[A-Za-z0-9]+)')
def hq_dish_detail(ctx):
    r = db.one('SELECT * FROM dishes WHERE code = ?', (ctx.params['code'],))
    if not r:
        raise ApiError(40401, '菜品不存在')
    return {
        'code': r['code'], 'name': r['name'], 'category': r['category'],
        'price': r['price'], 'cost': r['cost'], 'rate': r['rate'],
        'sales': r['sales'], 'status': r['status'], 'hasBom': bool(r['has_bom']),
    }


@route('POST', '/api/v1/hq/dishes')
def hq_dish_create(ctx):
    b = ctx.body
    code = b.get('code') or ('D' + str(int(time.time()))[-4:])
    if db.one('SELECT code FROM dishes WHERE code = ?', (code,)):
        raise ApiError(40901, '菜品编码已存在')
    db.execute('INSERT INTO dishes VALUES (?,?,?,?,?,?,?,?,?)',
               (code, b.get('name') or '新菜品', b.get('category') or '其他',
                money(b.get('price') or 0), '0.00', '0', 0, '在售', 0))
    return {'code': code}


@route('GET', '/api/v1/hq/boms')
def hq_boms(ctx):
    rows = db.query('SELECT * FROM boms ORDER BY code')
    return {'list': camel_list(rows)}


@route('GET', '/api/v1/hq/boms/(?P<id>(?!diagnose)[A-Za-z0-9]+)')
def hq_bom_detail(ctx):
    code = ctx.params['id']
    r = db.one('SELECT * FROM boms WHERE code = ?', (code,))
    if not r:
        raise ApiError(40401, '成本卡不存在')
    lines = db.query('SELECT * FROM bom_lines WHERE bom_code = ?', (code,))
    return {
        'code': r['code'], 'dish': r['dish'], 'scope': r['scope'], 'version': r['version'],
        'cost': r['cost'], 'rate': r['rate'], 'effective': r['effective'], 'status': r['status'],
        'lines': camel_list(lines),
    }


@route('POST', '/api/v1/hq/boms')
def hq_bom_create(ctx):
    b = ctx.body
    code = b.get('code') or ('B' + str(int(time.time()))[-4:])
    db.execute('INSERT INTO boms VALUES (?,?,?,?,?,?,?,?)',
               (code, b.get('dish') or '新成本卡', b.get('scope') or '集团版',
                'v1', money(b.get('cost') or 0), b.get('rate') or '0',
                b.get('effective') or today_str(), '待审批'))
    return {'code': code, 'status': '待审批'}


@route('PUT', '/api/v1/hq/boms/(?P<id>[A-Za-z0-9]+)')
def hq_bom_update(ctx):
    code = ctx.params['id']
    r = db.one('SELECT * FROM boms WHERE code = ?', (code,))
    if not r:
        raise ApiError(40401, '成本卡不存在')
    if r['status'] == '生效':
        raise ApiError(40901, '已生效的成本卡需另存新版本')
    b = ctx.body
    db.execute('UPDATE boms SET cost = ?, rate = ? WHERE code = ?',
               (money(b.get('cost') or r['cost']), b.get('rate') or r['rate'], code))
    return {'code': code}


@route('POST', '/api/v1/hq/boms/(?P<id>[A-Za-z0-9]+)/publish')
def hq_bom_publish(ctx):
    code = ctx.params['id']
    r = db.one('SELECT * FROM boms WHERE code = ?', (code,))
    if not r:
        raise ApiError(40401, '成本卡不存在')
    db.execute("UPDATE boms SET status = '生效' WHERE code = ?", (code,))
    return {'code': code, 'status': '生效'}


@route('GET', '/api/v1/hq/boms/diagnose')
def bom_diagnose(ctx):
    missing = db.query('SELECT * FROM dishes WHERE has_bom = 0')
    return {
        'missingBom': [{'code': r['code'], 'name': r['name']} for r in missing],
        'abnormal': [{'code': 'D006', 'name': '可乐', 'reason': '成本率 36%，高于同品类均值'}],
    }


# ---------------- 采购 ----------------
@route('GET', '/api/v1/hq/plans')
def hq_plans(ctx):
    rows = db.query('SELECT p.*, s.name AS store_name FROM purchase_plans p '
                    'LEFT JOIN stores s ON s.code = p.store_code ORDER BY p.ts DESC')
    return {'list': [{
        'no': r['no'], 'storeCode': r['store_code'],
        'storeName': r['store_name'] or r['store_code'],
        'items': r['items'], 'amount': r['amount'], 'status': r['status'], 'time': r['ts'],
    } for r in rows]}


@route('POST', '/api/v1/hq/plans/(?P<no>[A-Za-z0-9]+)/approve')
def approve_plan(ctx):
    no = ctx.params['no']
    row = db.one('SELECT * FROM purchase_plans WHERE no = ?', (no,))
    if not row:
        raise ApiError(40401, '计划单不存在')
    if row['status'] != '待审核':
        raise ApiError(40901, '该计划单已处理')
    db.execute("UPDATE purchase_plans SET status = '已审核' WHERE no = ?", (no,))
    return {'no': no, 'status': '已审核'}


@route('GET', '/api/v1/hq/dispatch-board')
def dispatch_board(ctx):
    rows = db.query("SELECT * FROM orders WHERE status = 'PENDING_REVIEW' ORDER BY created_at")
    return {'list': [{
        'no': r['no'], 'storeCode': r['store_code'], 'supplierCode': r['supplier_code'],
        'items': r['items'], 'amount': r['total'], 'expectedAt': r['expected_at'],
    } for r in rows]}


@route('POST', '/api/v1/hq/dispatch-board/assign')
def dispatch_assign(ctx):
    orders = ctx.body.get('orders') or []
    supplier = ctx.body.get('supplierCode') or 'S001'
    done = 0
    for no in orders:
        row = db.one('SELECT * FROM orders WHERE no = ?', (no,))
        if row and row['status'] == 'PENDING_REVIEW':
            db.execute("UPDATE orders SET supplier_code = ?, status = 'PENDING_ACCEPT' WHERE no = ?",
                       (supplier, no))
            done += 1
    return {'assigned': done, 'supplierCode': supplier}


@route('GET', '/api/v1/hq/suppliers')
def hq_suppliers(ctx):
    rows = db.query('SELECT * FROM suppliers ORDER BY code')
    return {'list': camel_list(rows)}


@route('GET', '/api/v1/hq/suppliers/(?P<code>[A-Za-z0-9]+)')
def hq_supplier_detail(ctx):
    r = db.one('SELECT * FROM suppliers WHERE code = ?', (ctx.params['code'],))
    if not r:
        raise ApiError(40401, '供应商不存在')
    return {
        'code': r['code'], 'name': r['name'], 'type': r['type'], 'settle': r['settle'],
        'creditDays': r['credit_days'], 'score': r['score'], 'status': r['status'],
    }


@route('POST', '/api/v1/hq/suppliers')
def hq_supplier_create(ctx):
    b = ctx.body
    code = b.get('code') or ('S' + str(int(time.time()))[-3:])
    db.execute('INSERT INTO suppliers VALUES (?,?,?,?,?,?,?)',
               (code, b.get('name') or '新供应商', b.get('type') or '食材',
                b.get('settle') or '月结 30 天', int(b.get('creditDays') or 30), 80, '合作中'))
    return {'code': code}


@route('GET', '/api/v1/hq/recons')
def hq_recons(ctx):
    rows = db.query('SELECT r.*, s.name AS supplier_name FROM recons r '
                    'LEFT JOIN suppliers s ON s.code = r.supplier_code ORDER BY r.id')
    return {'list': [{
        'id': str(r['id']), 'supplierCode': r['supplier_code'],
        'supplierName': r['supplier_name'] or r['supplier_code'],
        'period': r['period'], 'payable': r['payable'], 'diff': r['diff'],
        'status': r['status'], 'date': r['ts'],
    } for r in rows]}


@route('POST', '/api/v1/hq/recons/(?P<id>[0-9]+)/confirm')
def hq_recon_confirm(ctx):
    row = db.one('SELECT * FROM recons WHERE id = ?', (int(ctx.params['id']),))
    if not row:
        raise ApiError(40401, '对账单不存在')
    db.execute("UPDATE recons SET status = '已确认' WHERE id = ?", (row['id'],))
    return {'id': str(row['id']), 'status': '已确认'}


@route('GET', '/api/v1/hq/stocktakes')
def hq_stocktakes(ctx):
    rows = db.query('SELECT * FROM stocktakes ORDER BY no DESC')
    return {'list': camel_list(rows)}


@route('POST', '/api/v1/hq/stocktakes/(?P<no>[A-Za-z0-9]+)/approve')
def hq_stocktake_approve(ctx):
    no = ctx.params['no']
    row = db.one('SELECT * FROM stocktakes WHERE no = ?', (no,))
    if not row:
        raise ApiError(40401, '盘点单不存在')
    if row['status'] != '待审核':
        raise ApiError(40901, '该盘点单已处理')
    db.execute("UPDATE stocktakes SET status = '已完成' WHERE no = ?", (no,))
    return {'no': no, 'status': '已完成'}


@route('GET', '/api/v1/hq/transfers')
def hq_transfers(ctx):
    rows = db.query('SELECT * FROM transfers ORDER BY no DESC')
    return {'list': camel_list(rows)}


@route('POST', '/api/v1/hq/transfers')
def hq_transfer_create(ctx):
    b = ctx.body
    no = 'TR' + time.strftime('%Y%m%d') + str(int(time.time() * 1000))[-3:]
    db.execute('INSERT INTO transfers VALUES (?,?,?,?,?,?)',
               (no, b.get('fromWh') or '中央厨房', b.get('toWh') or '天河店',
                int(b.get('items') or 1), '在途', time.strftime('%Y-%m-%d %H:%M')))
    return {'no': no, 'status': '在途'}


# ---------------- 财务 ----------------
@route('GET', '/api/v1/hq/expenses')
def hq_expenses(ctx):
    status = ctx.q('status')
    sql = 'SELECT e.*, s.name AS store_name FROM expenses e LEFT JOIN stores s ON s.code = e.store_code'
    args = ()
    if status and status != 'ALL':
        sql += ' WHERE e.status = ?'
        args = (status,)
    rows = db.query(sql + ' ORDER BY e.id DESC', args)
    return {'list': [{
        'id': str(r['id']), 'no': r['no'],
        'storeName': r['store_name'] or r['store_code'],
        'reason': r['reason'], 'category': r['category'], 'amount': r['amount'],
        'status': r['status'], 'who': r['who'], 'date': r['ts'],
    } for r in rows]}


@route('POST', '/api/v1/hq/expenses/(?P<id>[0-9]+)/approve')
def hq_expense_approve(ctx):
    row = db.one('SELECT * FROM expenses WHERE id = ?', (int(ctx.params['id']),))
    if not row:
        raise ApiError(40401, '费用单不存在')
    action = (ctx.body.get('action') or 'approve').lower()
    status = 'APPROVED' if action in ('approve', 'pass') else 'REJECTED'
    db.execute('UPDATE expenses SET status = ? WHERE id = ?', (status, row['id']))
    return {'id': str(row['id']), 'status': status}


@route('GET', '/api/v1/hq/vouchers')
def hq_vouchers(ctx):
    rows = db.query('SELECT * FROM vouchers ORDER BY period DESC')
    return {'list': camel_list(rows)}


@route('POST', '/api/v1/hq/vouchers/generate')
def vouchers_generate(ctx):
    period = ctx.body.get('period') or '2026-11'
    db.execute("UPDATE vouchers SET status = '待结账' WHERE period = ?", (period,))
    return {'period': period, 'generated': True}


@route('POST', '/api/v1/hq/vouchers/(?P<period>[0-9-]+)/close')
def vouchers_close(ctx):
    period = ctx.params['period']
    db.execute("UPDATE vouchers SET status = '已结账', ts = ? WHERE period = ?",
               (time.strftime('%Y-%m-%d %H:%M'), period))
    return {'period': period, 'status': '已结账'}


# ---------------- 人事与培训 ----------------
@route('GET', '/api/v1/hq/staff')
def hq_staff(ctx):
    rows = db.query('SELECT s.*, st.name AS store_name FROM staff s '
                    'LEFT JOIN stores st ON st.code = s.store_code ORDER BY s.code')
    return {'list': [{
        'code': r['code'], 'name': r['name'],
        'storeName': r['store_name'] or r['store_code'],
        'role': r['role'], 'joinDate': r['join_date'], 'status': r['status'],
    } for r in rows]}


@route('POST', '/api/v1/hq/staff')
def hq_staff_create(ctx):
    b = ctx.body
    code = b.get('code') or ('E' + str(int(time.time()))[-4:])
    db.execute('INSERT INTO staff VALUES (?,?,?,?,?,?)',
               (code, b.get('name') or '新员工', b.get('storeCode') or 'GZ001',
                b.get('role') or '服务员', today_str(), '试用期'))
    return {'code': code}


@route('GET', '/api/v1/hq/contracts')
def hq_contracts(ctx):
    rows = db.query('SELECT * FROM contracts ORDER BY id')
    return {'list': camel_list(rows)}


@route('GET', '/api/v1/hq/payroll')
def hq_payroll(ctx):
    stores = db.query('SELECT code,name,month_revenue FROM stores ORDER BY code LIMIT 6')
    out = []
    for s in stores:
        gross = int(float(s['month_revenue'] or 0) * 0.3)
        social = int(gross * 0.16)
        out.append({
            'storeCode': s['code'], 'storeName': s['name'], 'people': 12,
            'gross': str(gross), 'net': str(gross - social), 'social': str(social),
            'status': '待发放',
        })
    return {'list': out}


@route('POST', '/api/v1/hq/payroll/(?P<storeId>[A-Za-z0-9]+)/pay')
def hq_payroll_pay(ctx):
    return {'storeCode': ctx.params['storeId'], 'status': '已发放'}


@route('GET', '/api/v1/hq/docs')
def hq_docs(ctx):
    rows = db.query('SELECT id,title,category,version,read_rate,updated FROM docs ORDER BY id')
    return {'list': [{
        'id': str(r['id']), 'title': r['title'], 'category': r['category'],
        'version': r['version'], 'readRate': r['read_rate'] + '%', 'updated': r['updated'],
    } for r in rows]}


@route('POST', '/api/v1/hq/docs')
def hq_doc_create(ctx):
    b = ctx.body
    db.execute('INSERT INTO docs (title,category,version,read_rate,updated,content) '
               'VALUES (?,?,?,?,?,?)',
               (b.get('title') or '新资料', b.get('category') or '制度', 'v1',
                '0', today_str(), b.get('content') or ''))
    return {'ok': True}


@route('GET', '/api/v1/hq/quizzes')
def hq_quizzes(ctx):
    rows = db.query('SELECT * FROM quizzes ORDER BY id')
    return {'list': [{
        'id': str(r['id']), 'name': r['name'], 'count': r['qcount'],
        'scope': r['scope'], 'updated': r['updated'],
    } for r in rows]}


@route('GET', '/api/v1/hq/exams')
def hq_exams(ctx):
    rows = db.query('SELECT * FROM exams ORDER BY id DESC LIMIT 50')
    total = len(rows)
    passed = len([r for r in rows if r['result'] == '通过'])
    return {
        'list': camel_list(rows),
        'passRate': round(passed / max(total, 1) * 100, 1),
        'total': total,
    }


# ---------------- 会员 ----------------
@route('GET', '/api/v1/hq/members')
def hq_members(ctx):
    rows = db.query('SELECT * FROM members ORDER BY id')
    return {'list': camel_list(rows)}


@route('GET', '/api/v1/hq/campaigns')
def hq_campaigns(ctx):
    rows = db.query('SELECT * FROM campaigns ORDER BY id')
    return {'list': camel_list(rows)}


@route('POST', '/api/v1/hq/campaigns')
def hq_campaign_create(ctx):
    b = ctx.body
    db.execute('INSERT INTO campaigns (name,type,period,used,revenue,roi) VALUES (?,?,?,?,?,?)',
               (b.get('name') or '新活动', b.get('type') or '券',
                b.get('period') or today_str(), '0', '0.00', '0'))
    return {'ok': True}


# ---------------- 数据 ----------------
@route('GET', '/api/v1/hq/margin')
def hq_margin(ctx):
    rows = db.query('SELECT * FROM dishes ORDER BY sales DESC')
    out = []
    for r in rows:
        price = Decimal(r['price'])
        cost = Decimal(r['cost'])
        gross = price - cost
        contrib = gross * r['sales']
        out.append({
            'code': r['code'], 'dish': r['name'],
            'price': r['price'], 'cost': r['cost'],
            'gross': money(gross),
            'rate': r['rate'] + '%' if r['rate'] != '-' else '-',
            'qty': r['sales'],
            'contrib': money(contrib),
        })
    return {'list': out}


@route('GET', '/api/v1/hq/daily')
def hq_daily(ctx):
    store = ctx.q('storeCode') or 'GZ001'
    rows = db.query('SELECT * FROM revenues WHERE store_code = ? ORDER BY biz_date DESC LIMIT 10',
                    (store,))
    if rows:
        out = []
        for r in rows:
            guests = max(r['guests'], 1)
            out.append({
                'date': r['biz_date'][5:],
                'revenue': r['net'],
                'guests': r['guests'],
                'avg': money(Decimal(r['net']) / guests),
                'costRate': '-',
                'takeout': '-',
            })
        return {'list': out}
    return {'list': []}


@route('GET', '/api/v1/hq/reports')
def hq_reports(ctx):
    return {'list': [
        {'id': 'daily', 'name': '门店经营日报', 'tag': '常用'},
        {'id': 'margin', 'name': '菜品毛利分析', 'tag': '常用'},
        {'id': 'cost', 'name': '成本差异分析', 'tag': '财务'},
        {'id': 'stock', 'name': '库存周转分析', 'tag': '供应链'},
        {'id': 'srm', 'name': '供应商绩效', 'tag': '供应链'},
        {'id': 'hr', 'name': '人效与排班分析', 'tag': '人事'},
        {'id': 'expense', 'name': '费用结构分析', 'tag': '财务'},
        {'id': 'member', 'name': '会员消费分析', 'tag': '会员'},
    ]}


@route('GET', '/api/v1/hq/reports/(?P<id>[a-z]+)/data')
def hq_report_data(ctx):
    rid = ctx.params['id']
    if rid == 'margin':
        return hq_margin(ctx)
    if rid == 'daily':
        return hq_daily(ctx)
    return {'list': [], 'message': '该报表待接入'}


# ---------------- 系统 ----------------
@route('GET', '/api/v1/hq/roles')
def hq_roles(ctx):
    rows = db.query('SELECT * FROM roles ORDER BY id')
    return {'list': camel_list(rows)}


@route('PUT', '/api/v1/hq/roles/(?P<id>[0-9]+)')
def hq_role_update(ctx):
    rid = int(ctx.params['id'])
    row = db.one('SELECT * FROM roles WHERE id = ?', (rid,))
    if not row:
        raise ApiError(40401, '角色不存在')
    b = ctx.body
    db.execute('UPDATE roles SET scope = ?, perms = ? WHERE id = ?',
               (b.get('scope') or row['scope'], b.get('perms') or row['perms'], rid))
    return {'id': str(rid)}


@route('GET', '/api/v1/hq/approvals')
def hq_approvals(ctx):
    rows = db.query('SELECT * FROM approvals ORDER BY id')
    return {'list': camel_list(rows)}


@route('POST', '/api/v1/hq/approvals')
def hq_approval_create(ctx):
    b = ctx.body
    db.execute('INSERT INTO approvals (name,doc,cond,approver,status) VALUES (?,?,?,?,?)',
               (b.get('name') or '新流程', b.get('doc') or '采购订单',
                b.get('cond') or '全部', b.get('approver') or '区域经理', '启用'))
    return {'ok': True}


@route('GET', '/api/v1/hq/logs')
def hq_logs(ctx):
    rows = db.query('SELECT * FROM logs ORDER BY id DESC LIMIT 100')
    return {'list': camel_list(rows)}


# ---------------- 门店扩展 ----------------
@route('POST', '/api/v1/hq/stores')
def hq_store_create(ctx):
    b = ctx.body
    code = b.get('code') or ('GZ' + str(int(time.time()))[-3:])
    if db.one('SELECT code FROM stores WHERE code = ?', (code,)):
        raise ApiError(40901, '门店编码已存在')
    db.execute('INSERT INTO stores VALUES (?,?,?,?,?,?,?,?,?,?)',
               (code, b.get('name') or '新门店', b.get('region') or '广州',
                b.get('type') or '直营', b.get('manager') or '', int(b.get('seats') or 60),
                '筹备中', '0', '0', 0))
    return {'code': code}


@route('PUT', '/api/v1/hq/stores/(?P<code>[A-Za-z0-9]+)')
def hq_store_update(ctx):
    code = ctx.params['code']
    row = db.one('SELECT * FROM stores WHERE code = ?', (code,))
    if not row:
        raise ApiError(40401, '门店不存在')
    b = ctx.body
    db.execute('UPDATE stores SET name=?, manager=?, seats=?, status=? WHERE code=?',
               (b.get('name') or row['name'], b.get('manager') or row['manager'],
                int(b.get('seats') or row['seats']), b.get('status') or row['status'], code))
    return {'code': code}


@route('GET', '/api/v1/hq/stores/(?P<code>[A-Za-z0-9]+)/trend')
def hq_store_trend(ctx):
    code = ctx.params['code']
    rows = db.query('SELECT biz_date, net FROM revenues WHERE store_code = ? '
                    'ORDER BY biz_date DESC LIMIT 7', (code,))
    rows = list(reversed(rows))
    return {
        'storeCode': code,
        'labels': [r['biz_date'][5:] for r in rows],
        'values': [float(r['net']) for r in rows],
    }


# ---------------- 共享演示状态（部署后在多台设备间同步） ----------------
@route('GET', '/api/v1/demo-state')
def demo_state_get(ctx):
    row = db.one('SELECT payload, updated_at FROM demo_state WHERE id = 1')
    if not row:
        return {'payload': '', 'updatedAt': ''}
    return {'payload': row['payload'] or '', 'updatedAt': row['updated_at'] or ''}


@route('PUT', '/api/v1/demo-state')
def demo_state_put(ctx):
    payload = ctx.body.get('payload') or ''
    if not isinstance(payload, str):
        raise ApiError(40001, 'payload 必须是字符串')
    if len(payload) > 2000000:
        raise ApiError(40001, '数据过大')
    ts = time.strftime('%Y-%m-%d %H:%M:%S')
    row = db.one('SELECT id FROM demo_state WHERE id = 1')
    if row:
        db.execute('UPDATE demo_state SET payload=?, updated_at=? WHERE id=1', (payload, ts))
    else:
        db.execute('INSERT INTO demo_state (id, payload, updated_at) VALUES (1, ?, ?)', (payload, ts))
    return {'updatedAt': ts}
