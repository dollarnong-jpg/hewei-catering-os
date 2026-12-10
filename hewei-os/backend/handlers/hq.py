"""总部端：驾驶舱、门店、采购订单、库存、核算、参数。"""
import json
from decimal import Decimal

import db
from router import route
from common import ApiError, money
from handlers.store import STATUS_TEXT


@route('GET', '/api/v1/hq/dashboard')
def dashboard(ctx):
    stores = db.query('SELECT * FROM stores ORDER BY month_revenue DESC')
    total = sum(Decimal(s['month_revenue'] or '0') for s in stores)
    avg_cost = sum(Decimal(s['cost_rate'] or '0') for s in stores) / max(len(stores), 1)

    ranking = [{
        'code': s['code'],
        'name': s['name'],
        'revenue': money(Decimal(s['month_revenue'] or '0') / Decimal('10000')),
        'costRate': s['cost_rate'],
    } for s in stores]

    return {
        'kpi': [
            {'label': '本月营业额', 'value': money(total / Decimal('10000')), 'unit': '万', 'delta': '+6.8%', 'tone': 'up'},
            {'label': '食材成本率', 'value': str(round(avg_cost, 1)), 'unit': '%', 'delta': '+0.9pt', 'tone': 'down'},
            {'label': '综合毛利率', 'value': '66.9', 'unit': '%', 'delta': '-0.7pt', 'tone': 'down'},
            {'label': '人工成本率', 'value': '18.2', 'unit': '%', 'delta': '持平', 'tone': 'flat'},
            {'label': '异常待处理', 'value': '7', 'unit': '项', 'delta': '2 家门店', 'tone': 'warn'},
        ],
        'storeCount': len(stores),
        'ranking': ranking,
        'alerts': [
            {'level': 'high', 'title': '食材成本率连续 3 天超阈值', 'store': '番禺店', 'value': '33.4%'},
            {'level': 'high', 'title': '理论耗用与实际差异 8.2%', 'store': '从化店', 'value': '差异 ¥6,240'},
            {'level': 'mid', 'title': '健康证 7 天内到期 3 人', 'store': '天河店', 'value': '3 人'},
            {'level': 'low', 'title': '库存低于安全线', 'store': '天河店', 'value': '菜心 13kg'},
        ],
    }


@route('GET', '/api/v1/hq/stores')
def stores(ctx):
    region = ctx.q('region')
    stype = ctx.q('type')
    kw = ctx.q('keyword')

    sql = 'SELECT * FROM stores WHERE 1=1'
    args = []
    if region and region != '全部':
        sql += ' AND region = ?'
        args.append(region)
    if stype and stype != '全部':
        sql += ' AND type = ?'
        args.append(stype)
    if kw:
        sql += ' AND (name LIKE ? OR code LIKE ? OR manager LIKE ?)'
        like = '%' + kw + '%'
        args += [like, like, like]
    sql += ' ORDER BY month_revenue DESC'

    rows = db.query(sql, tuple(args))
    return {'list': [{
        'code': r['code'],
        'name': r['name'],
        'region': r['region'],
        'type': r['type'],
        'manager': r['manager'],
        'seats': r['seats'],
        'status': r['status'],
        'monthRevenue': r['month_revenue'],
        'costRate': r['cost_rate'],
        'todo': r['todo'],
    } for r in rows], 'total': len(rows)}


@route('GET', '/api/v1/hq/stores/(?P<code>[A-Za-z0-9]+)')
def store_detail(ctx):
    r = db.one('SELECT * FROM stores WHERE code = ?', (ctx.params['code'],))
    if not r:
        raise ApiError(40401, '门店不存在')
    return {
        'code': r['code'], 'name': r['name'], 'region': r['region'], 'type': r['type'],
        'manager': r['manager'], 'seats': r['seats'], 'status': r['status'],
        'monthRevenue': r['month_revenue'], 'costRate': r['cost_rate'], 'todo': r['todo'],
    }


@route('GET', '/api/v1/hq/orders')
def hq_orders(ctx):
    status = ctx.q('status') or 'ALL'
    store = ctx.q('storeCode')
    sql = 'SELECT o.*, s.name AS store_name FROM orders o LEFT JOIN stores s ON s.code = o.store_code WHERE 1=1'
    args = []
    if status and status != 'ALL':
        sql += ' AND o.status = ?'
        args.append(status)
    if store:
        sql += ' AND o.store_code = ?'
        args.append(store)
    sql += ' ORDER BY o.created_at DESC'
    rows = db.query(sql, tuple(args))
    return {'list': [{
        'no': r['no'],
        'storeCode': r['store_code'],
        'storeName': r['store_name'],
        'supplierCode': r['supplier_code'],
        'status': r['status'],
        'statusText': STATUS_TEXT.get(r['status'], r['status']),
        'total': r['total'],
        'items': r['items'],
        'createdAt': r['created_at'],
        'expectedAt': r['expected_at'],
        'erpPushed': bool(r['erp_pushed']),
    } for r in rows]}


@route('POST', '/api/v1/hq/orders/(?P<no>[A-Za-z0-9]+)/dispatch')
def dispatch(ctx):
    no = ctx.params['no']
    supplier = ctx.body.get('supplierCode') or 'S001'
    o = db.one('SELECT * FROM orders WHERE no = ?', (no,))
    if not o:
        raise ApiError(40401, '订单不存在')
    if o['status'] != 'PENDING_REVIEW':
        raise ApiError(40901, '仅待审核订单可分派')
    sup = db.one('SELECT * FROM suppliers WHERE code = ?', (supplier,))
    if not sup:
        raise ApiError(40401, '供应商不存在')
    db.execute('UPDATE orders SET supplier_code = ?, status = ? WHERE no = ?',
               (supplier, 'PENDING_ACCEPT', no))
    return {
        'no': no,
        'supplierCode': supplier,
        'supplierName': sup['name'],
        'status': 'PENDING_ACCEPT',
        'expectedAt': o['expected_at'],
    }


@route('GET', '/api/v1/hq/inventory')
def inventory(ctx):
    store = ctx.q('storeCode') or 'GZ001'
    rows = db.query('SELECT * FROM materials ORDER BY id')
    out = []
    for i, m in enumerate(rows):
        stock = [180, 30, 25, 13, 7, 20, 8, 35, 1200][i % 9]
        safe = int(float(m['safe_stock'] or 0))
        out.append({
            'materialId': m['id'],
            'name': m['name'],
            'unit': m['unit'],
            'stock': str(stock),
            'safeStock': m['safe_stock'],
            'status': '低于安全线' if stock < safe else '正常',
        })
    return {'storeCode': store, 'list': out}


@route('GET', '/api/v1/hq/finance/pnl')
def pnl(ctx):
    store = ctx.q('storeCode') or 'GZ001'
    month = ctx.q('month') or '2026-11'
    row = db.one('SELECT * FROM pnl_month WHERE store_code = ? AND month = ?', (store, month))
    if not row:
        raise ApiError(40401, '该门店该月尚无核算数据')

    revenue = Decimal(row['revenue'])
    cost = Decimal(row['cost'])
    expense = Decimal(row['expense'])
    labor = Decimal(row['labor'])
    settlement = revenue - cost - expense
    operating = settlement - labor

    def pct(v):
        return str((v / revenue * 100).quantize(Decimal('0.1')))

    return {
        'storeCode': store,
        'month': month,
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
                {'label': '销售额', 'value': money(revenue), 'pct': '100.0%', 'strong': True}]},
            {'title': '成本', 'rows': [
                {'label': '食材与包装成本', 'value': money(cost), 'pct': pct(cost) + '%'}]},
            {'title': '费用（不含人工）', 'rows': [
                {'label': '能源、营运、房租等', 'value': money(expense), 'pct': pct(expense) + '%'}]},
            {'title': '人工', 'rows': [
                {'label': '人工费', 'value': money(labor), 'pct': pct(labor) + '%'}]},
        ],
    }


@route('GET', '/api/v1/hq/params')
def params(ctx):
    rows = db.query('SELECT * FROM params')
    return {'list': [{
        'key': r['key'],
        'label': r['label'],
        'value': bool(r['value']),
        'group': r['grp'],
        'description': r['description'],
    } for r in rows]}


@route('PUT', '/api/v1/hq/params/(?P<key>[A-Za-z0-9_]+)')
def update_param(ctx):
    key = ctx.params['key']
    row = db.one('SELECT * FROM params WHERE key = ?', (key,))
    if not row:
        raise ApiError(40401, '参数不存在')
    value = 1 if ctx.body.get('value') else 0
    db.execute('UPDATE params SET value = ? WHERE key = ?', (value, key))
    return {'key': key, 'value': bool(value)}
