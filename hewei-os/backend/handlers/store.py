"""门店端：工作台、订货、收货、营收、费用。"""
import json
import time
from decimal import Decimal

import db
from router import route
from common import ApiError, money, today_str

STATUS_TEXT = {
    'PENDING_REVIEW': '待审核',
    'REVIEWING': '复核中',
    'PENDING_ACCEPT': '待接单',
    'PENDING_RECEIPT': '待收货',
    'COMPLETED': '已完成',
    'CANCELLED': '已取消',
}

DEFAULT_SUPPLIER = 'S001'


def store_of(ctx):
    """当前用户的门店；总部账号可用 ?storeCode= 指定。"""
    code = ctx.q('storeCode') or ctx.user['store_code']
    if not code:
        raise ApiError(40001, '缺少门店')
    row = db.one('SELECT * FROM stores WHERE code = ?', (code,))
    if not row:
        raise ApiError(40401, '门店不存在')
    return row


def gen_no(prefix):
    return prefix + time.strftime('%Y%m%d') + str(int(time.time() * 1000))[-4:]


@route('GET', '/api/v1/store/home')
def home(ctx):
    s = store_of(ctx)
    rev = db.one(
        'SELECT * FROM revenues WHERE store_code = ? ORDER BY biz_date DESC LIMIT 1', (s['code'],))
    revenue_today = rev['net'] if rev else '0'
    cost_rate = s['cost_rate'] or '0'
    guests = rev['guests'] if rev else 0
    todo_rows = db.query('SELECT COUNT(*) AS c FROM todos WHERE store_code = ?', (s['code'],))
    todo_count = todo_rows[0]['c'] if todo_rows else 0

    counts = db.query(
        "SELECT COUNT(*) AS c FROM orders WHERE store_code = ? AND status = 'PENDING_REVIEW'",
        (s['code'],))
    pending_review = counts[0]['c'] if counts else 0

    return {
        'store': {
            'code': s['code'],
            'name': s['name'],
            'status': s['status'],
        },
        'overview': [
            {'label': '今日营业额', 'value': revenue_today, 'tone': ''},
            {'label': '食材成本率', 'value': cost_rate, 'unit': '%', 'tone': 'up'},
            {'label': '来客数', 'value': str(guests), 'tone': ''},
            {'label': '待办', 'value': str(todo_count), 'tone': 'warn'},
        ],
        'quickTodos': [
            {'label': '待审核订单', 'count': pending_review, 'unit': '单', 'hot': True},
            {'label': '待收货', 'count': 1, 'unit': '单', 'hot': True},
            {'label': '待审批', 'count': 3, 'unit': '项', 'hot': False},
            {'label': '今日检查', 'count': 4, 'unit': '项', 'hot': False},
            {'label': '证照到期', 'count': 1, 'unit': '人', 'hot': False},
        ],
        'todoCount': todo_count,
    }


@route('GET', '/api/v1/store/todos')
def todos(ctx):
    s = store_of(ctx)
    rows = db.query(
        'SELECT * FROM todos WHERE store_code = ? ORDER BY id', (s['code'],))
    groups = {}
    for r in rows:
        groups.setdefault(r['grp'], []).append({
            'id': str(r['id']),
            'title': r['title'],
            'sub': r['sub'],
            'tag': r['tag'],
            'tagType': r['tag_type'],
            'route': r['route'],
            'due': r['due'],
        })
    sections = [{
        'group': k,
        'title': '%s · %d 项' % (k, len(v)),
        'items': v,
    } for k, v in groups.items()]
    return {'sections': sections, 'total': len(rows)}


@route('GET', '/api/v1/store/order-draft')
def order_draft(ctx):
    s = store_of(ctx)
    rows = db.query('SELECT * FROM materials ORDER BY id')
    suggestion = {'M001': 6, 'M002': 8, 'M003': 5, 'M004': 4, 'M020': 2, 'M030': 4}
    items = []
    for m in rows:
        sug = suggestion.get(m['id'])
        if sug is None:
            continue
        items.append({
            'materialId': m['id'],
            'name': m['name'],
            'spec': m['unit'],
            'price': money(m['price']),
            'qty': str(sug),
            'unit': m['unit'],
            'suggestQty': str(sug),
        })
    return {
        'storeCode': s['code'],
        'supplierCode': DEFAULT_SUPPLIER,
        'period': 'DAY',
        'estimateRevenue': '9000.00',
        'items': items,
    }


@route('POST', '/api/v1/store/orders')
def create_order(ctx):
    s = store_of(ctx)
    body = ctx.body
    items = body.get('items') or []
    if not items:
        raise ApiError(40001, '订货明细不能为空')

    total = Decimal('0')
    lines = []
    for it in items:
        mid = it.get('materialId')
        q = Decimal(str(it.get('qty') or '0'))
        if q <= 0:
            continue
        m = db.one('SELECT * FROM materials WHERE id = ?', (mid,))
        if not m:
            raise ApiError(40001, '物料不存在：%s' % mid)
        price = Decimal(m['price'])
        amount = (price * q).quantize(Decimal('0.01'))
        total += amount
        lines.append((m['id'], m['name'], m['unit'], str(q), money(price), money(amount)))

    if not lines:
        raise ApiError(40001, '订货明细不能为空')
    if total < Decimal('300'):
        raise ApiError(62002, '低于起订金额 300 元', {'gap': money(Decimal('300') - total)})

    no = gen_no('OD')
    expected = body.get('expectedAt') or '2026-12-10 09:00'
    db.execute(
        'INSERT INTO orders (no,store_code,supplier_code,status,total,items,created_at,expected_at,erp_pushed,remark) '
        'VALUES (?,?,?,?,?,?,?,?,0,?)',
        (no, s['code'], body.get('supplierCode') or DEFAULT_SUPPLIER, 'PENDING_REVIEW',
         money(total), len(lines), time.strftime('%Y-%m-%d %H:%M'), expected, body.get('remark') or ''))
    for line in lines:
        db.execute(
            'INSERT INTO order_lines VALUES (?,?,?,?,?,?,?)', (no,) + line)

    return {
        'orderNo': no,
        'status': 'PENDING_REVIEW',
        'totalAmount': money(total),
        'expectedDelivery': expected,
    }


@route('GET', '/api/v1/store/orders')
def list_orders(ctx):
    s0 = store_of(ctx)
    status = ctx.q('status') or 'ALL'
    sql = 'SELECT * FROM orders WHERE store_code = ?'
    args = [s0['code']]
    if status and status != 'ALL':
        sql += ' AND status = ?'
        args.append(status)
    sql += ' ORDER BY created_at DESC'
    rows = db.query(sql, tuple(args))
    store = db.one('SELECT name FROM stores WHERE code = ?', (s0['code'],))
    store_name = store['name'] if store else s0['code']
    return {'list': [{
        'no': r['no'],
        'storeCode': r['store_code'],
        'storeName': store_name,
        'supplierCode': r['supplier_code'],
        'status': r['status'],
        'statusText': STATUS_TEXT.get(r['status'], r['status']),
        'total': r['total'],
        'items': r['items'],
        'createdAt': r['created_at'],
        'expectedAt': r['expected_at'],
        'erpPushed': bool(r['erp_pushed']),
    } for r in rows]}


@route('GET', '/api/v1/store/orders/(?P<no>[A-Za-z0-9]+)')
def order_detail(ctx):
    no = ctx.params['no']
    o = db.one('SELECT * FROM orders WHERE no = ?', (no,))
    if not o:
        raise ApiError(40401, '订单不存在')
    lines = db.query('SELECT * FROM order_lines WHERE order_no = ?', (no,))
    return {
        'no': o['no'],
        'storeCode': o['store_code'],
        'supplierCode': o['supplier_code'],
        'status': o['status'],
        'statusText': STATUS_TEXT.get(o['status'], o['status']),
        'total': o['total'],
        'createdAt': o['created_at'],
        'expectedAt': o['expected_at'],
        'remark': o['remark'],
        'lines': [{
            'materialId': l['material_id'],
            'name': l['name'],
            'spec': l['spec'],
            'qty': l['qty'],
            'price': l['price'],
            'amount': l['amount'],
        } for l in lines],
    }


@route('POST', '/api/v1/store/orders/(?P<no>[A-Za-z0-9]+)/cancel')
def cancel_order(ctx):
    no = ctx.params['no']
    o = db.one('SELECT * FROM orders WHERE no = ?', (no,))
    if not o:
        raise ApiError(40401, '订单不存在')
    if o['status'] != 'PENDING_REVIEW':
        raise ApiError(40901, '仅待审核订单可取消')
    db.execute("UPDATE orders SET status = 'CANCELLED' WHERE no = ?", (no,))
    return {'no': no, 'status': 'CANCELLED'}


@route('GET', '/api/v1/store/receipts')
def receipts(ctx):
    s = store_of(ctx)
    rows = db.query(
        "SELECT * FROM receipts WHERE store_code = ? AND status = 'PENDING'", (s['code'],))
    if not rows:
        rows = db.query(
            "SELECT o.no AS no, o.store_code, o.expected_at, 'PENDING' AS status "
            "FROM orders o WHERE o.store_code = ? AND o.status = 'PENDING_RECEIPT'", (s['code'],))
    return {'list': [{
        'no': r['no'],
        'storeCode': r['store_code'],
        'expectedAt': r['expected_at'],
        'status': r['status'],
    } for r in rows]}


@route('POST', '/api/v1/store/receipts/(?P<no>[A-Za-z0-9]+)/confirm')
def confirm_receipt(ctx):
    no = ctx.params['no']
    o = db.one('SELECT * FROM orders WHERE no = ?', (no,))
    if not o:
        raise ApiError(40401, '订单不存在')
    if o['status'] != 'PENDING_RECEIPT':
        raise ApiError(40901, '该订单当前状态不可收货')
    db.execute("UPDATE orders SET status = 'COMPLETED' WHERE no = ?", (no,))
    return {'no': no, 'status': 'COMPLETED', 'receivedAt': time.strftime('%Y-%m-%d %H:%M:%S')}


def _revenue_payload(row):
    payments = json.loads(row['payments']) if row['payments'] else []
    takeout = json.loads(row['takeout']) if row['takeout'] else []
    return {
        'storeCode': row['store_code'],
        'bizDate': row['biz_date'],
        'weather': row['weather'],
        'grossAmount': row['gross'],
        'discountAmount': row['discount'],
        'freeAmount': row['free'],
        'netAmount': row['net'],
        'bills': row['bills'],
        'guests': row['guests'],
        'payments': payments,
        'takeout': takeout,
        'remark': row['remark'],
        'status': row['status'],
        'submittedAt': row['submitted_at'],
    }


@route('GET', '/api/v1/store/revenue')
def get_revenue(ctx):
    s = store_of(ctx)
    date = ctx.q('date') or today_str()
    row = db.one('SELECT * FROM revenues WHERE store_code = ? AND biz_date = ?', (s['code'], date))
    if not row:
        return {
            'storeCode': s['code'],
            'bizDate': date,
            'weather': 'CLOUDY',
            'grossAmount': '0.00',
            'discountAmount': '0.00',
            'freeAmount': '0.00',
            'netAmount': '0.00',
            'bills': 0,
            'guests': 0,
            'payments': [],
            'takeout': [],
            'remark': '',
            'status': 'DRAFT',
        }
    return _revenue_payload(row)


def _save_revenue(ctx, status):
    s = store_of(ctx)
    b = ctx.body
    date = b.get('bizDate') or today_str()
    gross = Decimal(str(b.get('grossAmount') or '0'))
    discount = Decimal(str(b.get('discountAmount') or '0'))
    free = Decimal(str(b.get('freeAmount') or '0'))
    net = gross - discount - free

    payments = b.get('payments') or []
    pay_sum = sum(Decimal(str(p.get('amount') or '0')) for p in payments)
    if payments and pay_sum != net:
        diff = pay_sum - net
        raise ApiError(61001, '支付结构合计与实收不一致', {
            'netAmount': money(net),
            'paymentSum': money(pay_sum),
            'diff': money(diff),
        })

    exist = db.one('SELECT * FROM revenues WHERE store_code = ? AND biz_date = ?', (s['code'], date))
    if exist and exist['status'] == 'REVIEWED':
        raise ApiError(61002, '日报已复核，不可修改')

    payload = (
        b.get('weather') or 'CLOUDY',
        money(gross), money(discount), money(free), money(net),
        int(b.get('bills') or 0), int(b.get('guests') or 0),
        json.dumps(payments, ensure_ascii=False),
        json.dumps(b.get('takeout') or [], ensure_ascii=False),
        b.get('remark') or '',
        status,
        time.strftime('%Y-%m-%d %H:%M:%S') if status == 'SUBMITTED' else '',
    )
    if exist:
        db.execute(
            'UPDATE revenues SET weather=?,gross=?,discount=?,free=?,net=?,bills=?,guests=?,'
            'payments=?,takeout=?,remark=?,status=?,submitted_at=? WHERE store_code=? AND biz_date=?',
            payload + (s['code'], date))
    else:
        db.execute(
            'INSERT INTO revenues (weather,gross,discount,free,net,bills,guests,payments,takeout,'
            'remark,status,submitted_at,store_code,biz_date) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
            payload + (s['code'], date))
    return {
        'storeCode': s['code'],
        'bizDate': date,
        'netAmount': money(net),
        'status': status,
    }


@route('PUT', '/api/v1/store/revenue')
def save_revenue(ctx):
    return _save_revenue(ctx, 'DRAFT')


@route('POST', '/api/v1/store/revenue/submit')
def submit_revenue(ctx):
    return _save_revenue(ctx, 'SUBMITTED')


@route('GET', '/api/v1/store/expense/categories')
def expense_categories(ctx):
    from handlers.pub import DICT
    return {'list': DICT['expenseCategory']}


@route('GET', '/api/v1/store/revenue/history')
def revenue_history(ctx):
    s = store_of(ctx)
    rows = db.query(
        'SELECT * FROM revenues WHERE store_code = ? ORDER BY biz_date DESC LIMIT 30', (s['code'],))
    return {'list': [_revenue_payload(r) for r in rows]}
