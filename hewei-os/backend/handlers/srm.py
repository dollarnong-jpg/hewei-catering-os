"""供应商端：工作台、接单、发货、对账、商品。"""
import time
from decimal import Decimal

import db
from router import route
from common import ApiError, money
from handlers.store import STATUS_TEXT


def supplier_of(ctx):
    code = ctx.user['supplier_code'] or ctx.q('supplierCode') or 'S002'
    row = db.one('SELECT * FROM suppliers WHERE code = ?', (code,))
    if not row:
        raise ApiError(40401, '供应商不存在')
    return row


@route('GET', '/api/v1/srm/home')
def home(ctx):
    sup = supplier_of(ctx)
    rows = db.query('SELECT * FROM orders WHERE supplier_code = ?', (sup['code'],))
    pending_accept = [r for r in rows if r['status'] == 'PENDING_ACCEPT']
    pending_ship = [r for r in rows if r['status'] == 'PENDING_RECEIPT']
    total = sum(Decimal(r['total']) for r in rows)

    return {
        'supplier': {
            'code': sup['code'],
            'name': sup['name'],
            'level': 'A 级供应商',
            'score': sup['score'],
        },
        'stats': [
            {'label': '待接单', 'value': str(len(pending_accept)), 'unit': '单', 'hot': True},
            {'label': '待发货', 'value': str(len(pending_ship)), 'unit': '单', 'hot': True},
            {'label': '待对账', 'value': '1', 'unit': '笔', 'hot': False},
            {'label': '本月供货', 'value': money(total), 'unit': '元', 'hot': False},
        ],
        'orders': [{
            'no': r['no'],
            'storeCode': r['store_code'],
            'items': r['items'],
            'amount': r['total'],
            'expect': r['expected_at'],
            'status': r['status'],
        } for r in rows if r['status'] in ('PENDING_ACCEPT', 'PENDING_RECEIPT')],
    }


@route('GET', '/api/v1/srm/orders')
def orders(ctx):
    sup = supplier_of(ctx)
    status = ctx.q('status') or 'ALL'
    sql = 'SELECT * FROM orders WHERE supplier_code = ?'
    args = [sup['code']]
    if status and status != 'ALL':
        sql += ' AND status = ?'
        args.append(status)
    sql += ' ORDER BY created_at DESC'
    rows = db.query(sql, tuple(args))
    return {'list': [{
        'no': r['no'],
        'storeCode': r['store_code'],
        'items': r['items'],
        'amount': r['total'],
        'expectedAt': r['expected_at'],
        'status': r['status'],
        'statusText': STATUS_TEXT.get(r['status'], r['status']),
        'createdAt': r['created_at'],
    } for r in rows]}


@route('GET', '/api/v1/srm/orders/(?P<no>[A-Za-z0-9]+)')
def order_detail(ctx):
    no = ctx.params['no']
    o = db.one('SELECT * FROM orders WHERE no = ?', (no,))
    if not o:
        raise ApiError(40401, '订单不存在')
    lines = db.query('SELECT * FROM order_lines WHERE order_no = ?', (no,))
    return {
        'no': o['no'],
        'storeCode': o['store_code'],
        'status': o['status'],
        'total': o['total'],
        'expectedAt': o['expected_at'],
        'lines': [{
            'name': l['name'],
            'spec': l['spec'],
            'qty': l['qty'],
            'price': l['price'],
            'amount': l['amount'],
        } for l in lines],
    }


@route('POST', '/api/v1/srm/orders/(?P<no>[A-Za-z0-9]+)/accept')
def accept(ctx):
    no = ctx.params['no']
    o = db.one('SELECT * FROM orders WHERE no = ?', (no,))
    if not o:
        raise ApiError(40401, '订单不存在')
    if o['status'] != 'PENDING_ACCEPT':
        raise ApiError(40901, '该订单当前状态不可接单')
    db.execute("UPDATE orders SET status = 'PENDING_RECEIPT' WHERE no = ?", (no,))
    return {'no': no, 'status': 'PENDING_RECEIPT', 'acceptedAt': time.strftime('%Y-%m-%d %H:%M:%S')}


@route('POST', '/api/v1/srm/orders/(?P<no>[A-Za-z0-9]+)/reject')
def reject(ctx):
    no = ctx.params['no']
    reason = (ctx.body.get('reason') or '').strip()
    if not reason:
        raise ApiError(40001, '拒单原因必填')
    o = db.one('SELECT * FROM orders WHERE no = ?', (no,))
    if not o:
        raise ApiError(40401, '订单不存在')
    if o['status'] != 'PENDING_ACCEPT':
        raise ApiError(40901, '该订单当前状态不可拒单')
    db.execute("UPDATE orders SET status = 'PENDING_REVIEW', supplier_code = 'S001', remark = ? WHERE no = ?",
               ('供应商拒单：' + reason, no))
    return {'no': no, 'status': 'PENDING_REVIEW', 'rejectedReason': reason}


@route('POST', '/api/v1/srm/orders/(?P<no>[A-Za-z0-9]+)/ship')
def ship(ctx):
    no = ctx.params['no']
    o = db.one('SELECT * FROM orders WHERE no = ?', (no,))
    if not o:
        raise ApiError(40401, '订单不存在')
    if o['status'] != 'PENDING_RECEIPT':
        raise ApiError(40901, '该订单当前状态不可发货')
    db.execute("UPDATE orders SET status = 'PENDING_RECEIPT' WHERE no = ?", (no,))
    return {
        'no': no,
        'status': 'SHIPPED',
        'driver': ctx.body.get('driver') or '',
        'plate': ctx.body.get('plate') or '',
        'shippedAt': time.strftime('%Y-%m-%d %H:%M:%S'),
    }


@route('GET', '/api/v1/srm/recons')
def recons(ctx):
    sup = supplier_of(ctx)
    rows = db.query(
        "SELECT substr(created_at,1,7) AS period, SUM(CAST(total AS REAL)) AS amount "
        "FROM orders WHERE supplier_code = ? GROUP BY period ORDER BY period DESC", (sup['code'],))
    out = []
    for r in rows:
        out.append({
            'period': r['period'],
            'amount': money(r['amount'] or 0),
            'diff': '0.00',
            'status': 'CONFIRMED' if r['period'] < '2026-12' else 'PENDING',
        })
    return {'list': out}


@route('GET', '/api/v1/srm/products')
def products(ctx):
    rows = db.query('SELECT * FROM materials ORDER BY id')
    return {'list': [{
        'id': r['id'],
        'name': r['name'],
        'spec': r['unit'],
        'price': money(r['price']),
        'unit': r['unit'],
    } for r in rows]}
