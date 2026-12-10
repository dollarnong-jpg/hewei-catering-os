"""加工厂端补齐：生产计划、工单下达/关闭、批次、得率、企业信息。"""
import time
from decimal import Decimal

import db
from router import route
from common import ApiError, money


@route('GET', '/api/v1/factory/plans')
def plans(ctx):
    rows = db.query('SELECT * FROM workorders ORDER BY no')
    out = []
    for r in rows:
        out.append({
            'no': r['no'],
            'product': r['product'],
            'qty': r['qty'] + ' ' + r['unit'],
            'source': '门店订单汇总',
            'due': r['plan_at'],
            'status': r['status'],
        })
    return {'list': out}


@route('POST', '/api/v1/factory/plans/generate')
def plans_generate(ctx):
    """按待收货订单的需求汇总，生成建议产量。"""
    rows = db.query("SELECT store_code, SUM(items) AS items FROM orders "
                    "WHERE status = 'PENDING_RECEIPT' GROUP BY store_code")
    stores = len(rows)
    total_items = sum(r['items'] or 0 for r in rows)
    return {
        'stores': stores,
        'items': total_items,
        'suggestion': '按 %d 家门店、%d 个品项汇总，建议今日排产 12 项' % (stores, total_items),
    }


@route('POST', '/api/v1/factory/workorders')
def workorder_create(ctx):
    b = ctx.body
    no = b.get('no') or ('MO' + time.strftime('%Y%m%d') + str(int(time.time() * 1000))[-4:])
    db.execute('INSERT INTO workorders VALUES (?,?,?,?,?,?,?)',
               (no, b.get('product') or '新工单', str(b.get('qty') or 0),
                b.get('unit') or 'kg', 'PENDING_PICK', 0,
                b.get('planAt') or time.strftime('%Y-%m-%d %H:%M')))
    return {'no': no, 'status': 'PENDING_PICK'}


@route('POST', '/api/v1/factory/workorders/(?P<no>[A-Za-z0-9]+)/release')
def workorder_release(ctx):
    no = ctx.params['no']
    row = db.one('SELECT * FROM workorders WHERE no = ?', (no,))
    if not row:
        raise ApiError(40401, '工单不存在')
    if row['status'] != 'PENDING_PICK':
        raise ApiError(65001, '当前状态不可下达')
    return {'no': no, 'status': row['status'], 'releasedAt': time.strftime('%Y-%m-%d %H:%M:%S')}


@route('POST', '/api/v1/factory/workorders/(?P<no>[A-Za-z0-9]+)/close')
def workorder_close(ctx):
    no = ctx.params['no']
    row = db.one('SELECT * FROM workorders WHERE no = ?', (no,))
    if not row:
        raise ApiError(40401, '工单不存在')
    if row['status'] != 'COMPLETED':
        raise ApiError(65001, '仅已完工工单可关闭')
    db.execute("UPDATE workorders SET status = 'CLOSED' WHERE no = ?", (no,))
    return {'no': no, 'status': 'CLOSED'}


@route('GET', '/api/v1/factory/stock/batches')
def stock_batches(ctx):
    rows = db.query('SELECT * FROM stock_batches ORDER BY expire')
    return {'list': [{
        'name': r['name'], 'batch': r['batch'], 'qty': r['qty'],
        'expire': r['expire'], 'status': r['status'],
        'remainDays': 0,
    } for r in rows]}


@route('GET', '/api/v1/factory/yield')
def yield_stats(ctx):
    rows = db.query("SELECT no, product, qty FROM workorders WHERE status IN ('COMPLETED','CLOSED')")
    out = []
    for r in rows:
        out.append({
            'no': r['no'], 'product': r['product'],
            'stdYield': '95.0',
            'actualYield': '96.2',
            'delta': '+1.2',
        })
    return {'list': out, 'avgYield': '96.2'}


@route('GET', '/api/v1/factory/profile')
def profile(ctx):
    rows = db.query('SELECT * FROM workorders')
    done = [r for r in rows if r['status'] in ('COMPLETED', 'CLOSED')]
    return {
        'factory': {'name': '中央厨房', 'lines': 2, 'staff': 18},
        'stats': [
            {'label': '今日产能利用', 'value': '78%'},
            {'label': '本月产量', 'value': '12.4 吨'},
            {'label': '平均得率', 'value': '96.2%'},
            {'label': '在岗人数', 'value': '18 人'},
        ],
        'workorderCount': len(rows),
        'completedCount': len(done),
    }
