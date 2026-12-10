"""加工厂端：工作台、工单、领料、报工、配送、半成品、损耗。"""
import time
from decimal import Decimal

import db
from router import route
from common import ApiError, money


@route('GET', '/api/v1/factory/home')
def home(ctx):
    rows = db.query('SELECT * FROM workorders ORDER BY no')
    pending = [r for r in rows if r['status'] == 'PENDING_PICK']
    done = [r for r in rows if r['status'] == 'COMPLETED']
    ship_rows = db.query("SELECT * FROM shipments WHERE status != 'SIGNED'")
    return {
        'factory': {'name': '中央厨房', 'lines': 2, 'staff': 18},
        'stats': [
            {'label': '今日计划', 'value': str(len(rows)), 'unit': '项'},
            {'label': '已完成', 'value': str(len(done)), 'unit': '项'},
            {'label': '待配送', 'value': str(len(ship_rows)), 'unit': '单'},
            {'label': '平均得率', 'value': '96.2', 'unit': '%'},
        ],
        'todayWork': [
            {'label': '领料待办', 'value': str(len(pending)), 'unit': '单'},
            {'label': '报工待办', 'value': '1', 'unit': '单'},
            {'label': '半成品临期', 'value': '2', 'unit': '批'},
        ],
        'plans': [{
            'product': r['product'],
            'qty': r['qty'] + ' ' + r['unit'],
            'status': r['status'],
            'planAt': r['plan_at'],
        } for r in rows],
    }


@route('GET', '/api/v1/factory/workorders')
def workorders(ctx):
    status = ctx.q('status') or 'ALL'
    sql = 'SELECT * FROM workorders'
    args = ()
    if status and status != 'ALL':
        sql += ' WHERE status = ?'
        args = (status,)
    rows = db.query(sql + ' ORDER BY no', args)
    return {'list': [{
        'no': r['no'],
        'product': r['product'],
        'qty': r['qty'] + ' ' + r['unit'],
        'status': r['status'],
        'progress': r['progress'],
        'planAt': r['plan_at'],
    } for r in rows]}


@route('GET', '/api/v1/factory/workorders/(?P<no>[A-Za-z0-9]+)')
def workorder_detail(ctx):
    no = ctx.params['no']
    r = db.one('SELECT * FROM workorders WHERE no = ?', (no,))
    if not r:
        raise ApiError(40401, '工单不存在')
    mats = db.query('SELECT * FROM wo_materials WHERE wo_no = ?', (no,))
    return {
        'no': r['no'],
        'product': r['product'],
        'qty': r['qty'] + ' ' + r['unit'],
        'status': r['status'],
        'progress': r['progress'],
        'planAt': r['plan_at'],
        'materials': [{
            'name': m['name'],
            'needQty': m['need_qty'],
            'pickedQty': m['picked_qty'],
            'unit': m['unit'],
        } for m in mats],
    }


@route('POST', '/api/v1/factory/workorders/(?P<no>[A-Za-z0-9]+)/pick')
def pick(ctx):
    no = ctx.params['no']
    r = db.one('SELECT * FROM workorders WHERE no = ?', (no,))
    if not r:
        raise ApiError(40401, '工单不存在')
    if r['status'] != 'PENDING_PICK':
        raise ApiError(65001, '工单状态不允许领料')

    lines = ctx.body.get('lines') or []
    if not lines:
        raise ApiError(40001, '领料明细不能为空')

    for line in lines:
        name = line.get('name')
        qty = str(line.get('actualQty') or line.get('picked') or '0')
        if not name:
            raise ApiError(40001, '领料明细缺少物料名称')
        db.execute('UPDATE wo_materials SET picked_qty = ? WHERE wo_no = ? AND name = ?',
                   (qty, no, name))

    db.execute("UPDATE workorders SET status = 'IN_PRODUCTION', progress = 30 WHERE no = ?", (no,))
    return {'no': no, 'status': 'IN_PRODUCTION', 'pickedAt': time.strftime('%Y-%m-%d %H:%M:%S')}


@route('POST', '/api/v1/factory/workorders/(?P<no>[A-Za-z0-9]+)/report')
def report(ctx):
    no = ctx.params['no']
    r = db.one('SELECT * FROM workorders WHERE no = ?', (no,))
    if not r:
        raise ApiError(40401, '工单不存在')
    if r['status'] != 'IN_PRODUCTION':
        raise ApiError(65001, '工单状态不允许报工')

    try:
        output = Decimal(str(ctx.body.get('outputQty') or '0'))
        loss = Decimal(str(ctx.body.get('lossQty') or '0'))
    except Exception:
        raise ApiError(40001, '产出与损耗必须是数字')
    if output <= 0:
        raise ApiError(40001, '实际产出必须大于 0')

    total = output + loss
    rate = (output / total * Decimal('100')).quantize(Decimal('0.1'))
    std = Decimal('95.0')

    db.execute("UPDATE workorders SET status = 'COMPLETED', progress = 100 WHERE no = ?", (no,))

    batch = ctx.body.get('batchNo') or ('B' + time.strftime('%Y%m%d'))
    db.execute(
        'INSERT INTO stock_batches (name,batch,qty,expire,status) VALUES (?,?,?,?,?)',
        (r['product'], batch, str(output), ctx.body.get('expireDate') or '2027-01-31', '正常'))

    return {
        'no': no,
        'status': 'COMPLETED',
        'yieldRate': str(rate),
        'stdYieldRate': str(std),
        'belowStd': rate < std - Decimal('3'),
        'batchNo': batch,
        'outputQty': str(output),
        'lossQty': str(loss),
    }


@route('GET', '/api/v1/factory/shipments')
def shipments(ctx):
    rows = db.query('SELECT * FROM shipments ORDER BY no')
    return {'list': [{
        'no': r['no'],
        'to': r['to_store'],
        'items': r['items'],
        'status': r['status'],
        'driver': r['driver'],
        'plate': r['plate'],
        'departAt': r['depart_at'],
    } for r in rows]}


@route('POST', '/api/v1/factory/shipments/(?P<no>[A-Za-z0-9]+)/depart')
def depart(ctx):
    no = ctx.params['no']
    r = db.one('SELECT * FROM shipments WHERE no = ?', (no,))
    if not r:
        raise ApiError(40401, '配送单不存在')
    if r['status'] != 'PENDING':
        raise ApiError(40901, '该配送单已发车')
    db.execute("UPDATE shipments SET status = 'IN_TRANSIT', depart_at = ? WHERE no = ?",
               (time.strftime('%Y-%m-%d %H:%M:%S'), no))
    return {'no': no, 'status': 'IN_TRANSIT', 'departAt': time.strftime('%Y-%m-%d %H:%M:%S')}


@route('GET', '/api/v1/factory/stock')
def stock(ctx):
    rows = db.query('SELECT * FROM stock_batches ORDER BY expire')
    return {'list': [{
        'name': r['name'],
        'batch': r['batch'],
        'qty': r['qty'],
        'expire': r['expire'],
        'status': r['status'],
    } for r in rows]}


@route('GET', '/api/v1/factory/losses')
def losses(ctx):
    rows = db.query('SELECT * FROM losses ORDER BY id DESC')
    return {'list': [{
        'id': str(r['id']),
        'time': r['ts'],
        'product': r['product'],
        'qty': r['qty'],
        'reason': r['reason'],
    } for r in rows]}


@route('POST', '/api/v1/factory/losses')
def add_loss(ctx):
    content = (ctx.body.get('content') or '').strip()
    if not content:
        raise ApiError(40001, '损耗内容不能为空')
    db.execute('INSERT INTO losses (ts,product,qty,reason) VALUES (?,?,?,?)',
               (time.strftime('%Y-%m-%d %H:%M'), content, '-', '其他'))
    return {'ok': True}
