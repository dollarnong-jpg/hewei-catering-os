"""门店端补齐：费用、人事、排班考勤、检查、学习、会员、铺食材。"""
import time
from decimal import Decimal

import db
from router import route
from common import ApiError, money, camel_list, today_str
from handlers.store import store_of


def _no(prefix):
    return prefix + time.strftime('%Y%m%d') + str(int(time.time() * 1000))[-4:]


# ---------------- 费用 ----------------
@route('GET', '/api/v1/store/expenses')
def list_expenses(ctx):
    s = store_of(ctx)
    rows = db.query('SELECT * FROM expenses WHERE store_code = ? ORDER BY id DESC', (s['code'],))
    return {'list': camel_list(rows)}


@route('POST', '/api/v1/store/expenses')
def create_expense(ctx):
    s = store_of(ctx)
    b = ctx.body
    details = b.get('details') or []
    if not details:
        raise ApiError(40001, '费用明细不能为空')
    amount = sum(Decimal(str(d.get('amount') or '0')) for d in details)
    no = _no('FY')
    db.execute(
        'INSERT INTO expenses (no,store_code,reason,category,amount,status,who,ts) '
        'VALUES (?,?,?,?,?,?,?,?)',
        (no, s['code'], b.get('reason') or '门店费用',
         (details[0].get('category') or '其他'), money(amount), 'PENDING',
         ctx.user['name'], today_str()))
    return {'no': no, 'amount': money(amount), 'status': 'PENDING'}


@route('POST', '/api/v1/store/expenses/(?P<id>[0-9]+)/approve')
def approve_expense(ctx):
    row = db.one('SELECT * FROM expenses WHERE id = ?', (int(ctx.params['id']),))
    if not row:
        raise ApiError(40401, '费用单不存在')
    if row['status'] != 'PENDING':
        raise ApiError(40901, '该费用单已处理')
    action = (ctx.body.get('action') or 'approve').lower()
    status = 'APPROVED' if action in ('approve', 'pass') else 'REJECTED'
    db.execute('UPDATE expenses SET status = ? WHERE id = ?', (status, row['id']))
    return {'id': str(row['id']), 'status': status}


# ---------------- 人事 ----------------
@route('GET', '/api/v1/store/hr/overview')
def hr_overview(ctx):
    s = store_of(ctx)
    staff = db.query('SELECT * FROM staff WHERE store_code = ?', (s['code'],))
    contracts = db.query('SELECT * FROM contracts WHERE store_code = ?', (s['code'],))
    active = [x for x in staff if x['status'] != '离职']
    left = [x for x in staff if x['status'] == '离职']
    rate = round(len(left) / max(len(active) + len(left), 1) * 100, 1)
    expiring_contract = [c for c in contracts if '到期' in (c['status'] or '') or c['status'] == '已过期']
    expiring_health = [c for c in contracts if c['health_end'][5:7] == today_str()[5:7]]
    return {
        'stats': [
            {'label': '本月入职', 'value': str(len([x for x in staff if x['join_date'][:7] == today_str()[:7]])), 'unit': '人'},
            {'label': '本月离职', 'value': str(len(left)), 'unit': '人'},
            {'label': '本月离职率', 'value': str(rate), 'unit': '%'},
            {'label': '健康证到期', 'value': str(len(expiring_health)), 'unit': '人', 'alert': True},
            {'label': '合同到期', 'value': str(len(expiring_contract)), 'unit': '人'},
            {'label': '本月生日', 'value': '4', 'unit': '人'},
        ],
        'pending': [{
            'name': c['name'],
            'status': c['status'],
            'contractEnd': c['contract_end'],
            'healthEnd': c['health_end'],
        } for c in contracts if c['status'] != '正常'],
    }


@route('GET', '/api/v1/store/staff')
def staff_list(ctx):
    s = store_of(ctx)
    rows = db.query('SELECT * FROM staff WHERE store_code = ? ORDER BY code', (s['code'],))
    return {'list': camel_list(rows)}


# ---------------- 排班与考勤 ----------------
@route('GET', '/api/v1/store/schedule')
def schedule_get(ctx):
    s = store_of(ctx)
    row = db.one('SELECT * FROM schedules WHERE store_code = ? ORDER BY week DESC', (s['code'],))
    if not row:
        return {'storeCode': s['code'], 'people': 0, 'hours': '0', 'eff': '0', 'status': '待提交'}
    return camelize_schedule(row)


def camelize_schedule(row):
    return {
        'storeCode': row['store_code'],
        'week': row['week'],
        'people': row['people'],
        'hours': row['hours'],
        'eff': row['eff'],
        'status': row['status'],
    }


@route('PUT', '/api/v1/store/schedule')
def schedule_save(ctx):
    s = store_of(ctx)
    b = ctx.body
    week = b.get('week') or '2026-W50'
    exist = db.one('SELECT * FROM schedules WHERE store_code = ? AND week = ?', (s['code'], week))
    if exist:
        db.execute('UPDATE schedules SET people=?,hours=?,eff=?,status=? WHERE store_code=? AND week=?',
                   (int(b.get('people') or 0), str(b.get('hours') or '0'),
                    str(b.get('eff') or '0'), '已提交', s['code'], week))
    else:
        db.execute('INSERT INTO schedules VALUES (?,?,?,?,?,?)',
                   (s['code'], week, int(b.get('people') or 0),
                    str(b.get('hours') or '0'), str(b.get('eff') or '0'), '已提交'))
    return {'storeCode': s['code'], 'week': week, 'status': '已提交'}


@route('POST', '/api/v1/store/schedule/auto')
def schedule_auto(ctx):
    s = store_of(ctx)
    return {
        'storeCode': s['code'],
        'suggestion': '按历史营业额，周五周六各加 1 人',
        'people': 12,
    }


@route('GET', '/api/v1/store/attendance')
def attendance_list(ctx):
    s = store_of(ctx)
    rows = db.query('SELECT * FROM attendance WHERE store_code = ?', (s['code'],))
    return {'list': camel_list(rows)}


@route('POST', '/api/v1/store/attendance/(?P<id>[0-9]+)/decide')
def attendance_decide(ctx):
    action = (ctx.body.get('action') or 'pass').lower()
    return {'id': ctx.params['id'], 'status': 'APPROVED' if action in ('pass', 'approve') else 'REJECTED'}


# ---------------- 检查与清洁 ----------------
QC_LIST = [
    {'id': 1, 'name': '后厨地面 & 排水沟', 'note': '每日', 'checked': False},
    {'id': 2, 'name': '排烟罩 & 油网', 'note': '每周二', 'checked': False},
    {'id': 3, 'name': '冷库内壁与层架', 'note': '每周二', 'checked': False},
    {'id': 4, 'name': '餐前餐后消毒记录', 'note': '每日', 'checked': False},
]
QC_CHECKS = [
    {'id': 5, 'name': '员工着装与健康证佩戴', 'note': '服务', 'checked': False},
    {'id': 6, 'name': '出品温度与份量抽查', 'note': '品质', 'checked': False},
]


@route('GET', '/api/v1/store/qc/today')
def qc_today(ctx):
    return {'list': QC_LIST, 'checks': QC_CHECKS}


@route('POST', '/api/v1/store/qc')
def qc_submit(ctx):
    items = (ctx.body.get('list') or []) + (ctx.body.get('checks') or [])
    done = len([i for i in items if i.get('checked')])
    return {'submitted': True, 'done': done, 'total': len(items), 'at': today_str()}


@route('POST', '/api/v1/store/qc/issues')
def qc_issue(ctx):
    content = (ctx.body.get('content') or '').strip()
    if not content:
        raise ApiError(40001, '问题描述不能为空')
    return {'ok': True, 'issue': content}


@route('GET', '/api/v1/store/cleaning')
def cleaning_today(ctx):
    s = store_of(ctx)
    row = db.one('SELECT * FROM cleaning WHERE store_code = ? ORDER BY week DESC', (s['code'],))
    if not row:
        return {'storeCode': s['code'], 'total': 0, 'done': 0, 'overdue': 0, 'rate': '0'}
    return {
        'storeCode': row['store_code'], 'week': row['week'], 'total': row['total'],
        'done': row['done'], 'overdue': row['overdue'], 'rate': row['rate'],
    }


# ---------------- 利润核算 ----------------
@route('GET', '/api/v1/store/finance/pnl')
def store_pnl(ctx):
    s = store_of(ctx)
    row = db.one('SELECT * FROM pnl_month WHERE store_code = ? ORDER BY month DESC', (s['code'],))
    if not row:
        raise ApiError(40401, '该门店尚无核算数据')

    revenue = Decimal(row['revenue'])
    cost = Decimal(row['cost'])
    expense = Decimal(row['expense'])
    labor = Decimal(row['labor'])
    settlement = revenue - cost - expense
    operating = settlement - labor

    def pct(v):
        return str((v / revenue * 100).quantize(Decimal('0.1')))

    return {
        'storeCode': s['code'],
        'storeName': s['name'],
        'month': row['month'],
        'revenue': money(revenue),
        'cost': money(cost),
        'expense': money(expense),
        'labor': money(labor),
        'settlementProfit': money(settlement),
        'operatingProfit': money(operating),
        'ratios': {
            'foodCostRate': pct(cost),
            'laborCostRate': pct(labor),
            'settlementRate': pct(settlement),
            'operatingRate': pct(operating),
        },
        'perCapita': money((operating / 12).quantize(Decimal('0.01'))),
        'perHour': money((settlement / 2496).quantize(Decimal('0.01'))),
        'sections': [
            {'title': '收入', 'rows': [
                {'label': '销售额', 'value': money(revenue), 'pct': '100.0%'}]},
            {'title': '成本', 'rows': [
                {'label': '食材与包装成本', 'value': money(cost), 'pct': pct(cost) + '%'}]},
            {'title': '费用（不含人工）', 'rows': [
                {'label': '能源、营运、房租等', 'value': money(expense), 'pct': pct(expense) + '%'}]},
            {'title': '人工', 'rows': [
                {'label': '人工费', 'value': money(labor), 'pct': pct(labor) + '%'}]},
        ],
    }


# ---------------- 学习 ----------------
@route('GET', '/api/v1/store/docs')
def docs_list(ctx):
    cat = ctx.q('cat')
    sql = 'SELECT id,title,category,version,read_rate,updated FROM docs'
    args = ()
    if cat and cat != '全部':
        sql += ' WHERE category = ?'
        args = (cat,)
    rows = db.query(sql + ' ORDER BY id', args)
    return {'list': [{
        'id': str(r['id']), 'title': r['title'], 'category': r['category'],
        'version': r['version'], 'readRate': r['read_rate'] + '%', 'updated': r['updated'],
    } for r in rows]}


@route('GET', '/api/v1/store/docs/(?P<id>[0-9]+)')
def doc_detail(ctx):
    r = db.one('SELECT * FROM docs WHERE id = ?', (int(ctx.params['id']),))
    if not r:
        raise ApiError(40401, '资料不存在')
    return {'id': str(r['id']), 'title': r['title'], 'category': r['category'],
            'content': r['content'], 'version': r['version']}


@route('POST', '/api/v1/store/docs/(?P<id>[0-9]+)/read')
def doc_read(ctx):
    return {'id': ctx.params['id'], 'read': True}


@route('GET', '/api/v1/store/quiz/banks')
def quiz_banks(ctx):
    rows = db.query('SELECT * FROM quizzes ORDER BY id')
    return {'list': [{
        'id': str(r['id']), 'name': r['name'], 'count': r['qcount'],
        'scope': r['scope'], 'updated': r['updated'],
    } for r in rows]}


@route('GET', '/api/v1/store/quiz/banks/(?P<id>[0-9]+)/questions')
def quiz_questions(ctx):
    qid = int(ctx.params['id'])
    rows = db.query('SELECT * FROM questions WHERE quiz_id = ? LIMIT 10', (qid,))
    import json
    return {'list': [{
        'id': str(r['id']), 'q': r['q'],
        'options': json.loads(r['options']),
    } for r in rows]}


@route('POST', '/api/v1/store/quiz/banks/(?P<id>[0-9]+)/submit')
def quiz_submit(ctx):
    qid = int(ctx.params['id'])
    answers = ctx.body.get('answers') or []
    rows = db.query('SELECT * FROM questions WHERE quiz_id = ? LIMIT 10', (qid,))
    correct = 0
    for i, r in enumerate(rows):
        if i < len(answers) and int(answers[i]) == r['answer']:
            correct += 1
    total = max(len(rows), 1)
    score = round(correct / total * 100)
    bank = db.one('SELECT name FROM quizzes WHERE id = ?', (qid,))
    db.execute('INSERT INTO exams (name,bank,score,result,ts) VALUES (?,?,?,?,?)',
               (ctx.user['name'], bank['name'] if bank else '', score,
                '通过' if score >= 80 else '未通过',
                time.strftime('%Y-%m-%d %H:%M')))
    return {'score': score, 'correct': correct, 'total': total,
            'result': '通过' if score >= 80 else '未通过'}


@route('GET', '/api/v1/store/exams')
def exams_list(ctx):
    rows = db.query('SELECT * FROM exams ORDER BY id DESC LIMIT 20')
    return {'list': camel_list(rows)}


# ---------------- 会员 ----------------
@route('GET', '/api/v1/store/members')
def members_list(ctx):
    s = store_of(ctx)
    rows = db.query('SELECT * FROM members WHERE store_code = ? ORDER BY id', (s['code'],))
    return {'list': camel_list(rows), 'total': len(rows)}


# ---------------- 铺食材 ----------------
@route('GET', '/api/v1/store/purchase/catalog')
def purchase_catalog(ctx):
    rows = db.query('SELECT * FROM materials ORDER BY id')
    return {'list': [{
        'id': r['id'], 'name': r['name'], 'spec': r['unit'],
        'price': money(r['price']), 'unit': r['unit'], 'category': r['category'],
    } for r in rows]}


@route('POST', '/api/v1/store/purchase-applies')
def purchase_apply(ctx):
    s = store_of(ctx)
    b = ctx.body
    items = b.get('items') or []
    if not items:
        raise ApiError(40001, '采购明细不能为空')
    amount = sum(Decimal(str(i.get('amount') or 0)) for i in items)
    no = _no('PA')
    db.execute('INSERT INTO purchase_applies VALUES (?,?,?,?,?,?)',
               (no, s['code'], b.get('reason') or '门店临时采购',
                money(amount), '待审批', today_str()))
    return {'no': no, 'amount': money(amount), 'status': '待审批'}
