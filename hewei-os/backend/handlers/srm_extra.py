"""供应商端补齐：报价、对账确认、企业信息、商品改价。"""
import time

import db
from router import route
from common import ApiError, money, camel_list
from handlers.srm import supplier_of


@route('GET', '/api/v1/srm/quotes')
def quotes(ctx):
    sup = supplier_of(ctx)
    rows = db.query('SELECT * FROM quotes WHERE supplier_code = ? ORDER BY no DESC', (sup['code'],))
    return {'list': [{
        'no': r['no'], 'title': r['title'], 'items': r['items'],
        'deadline': r['deadline'], 'status': r['status'],
    } for r in rows]}


@route('GET', '/api/v1/srm/quotes/(?P<no>[A-Za-z0-9]+)')
def quote_detail(ctx):
    no = ctx.params['no']
    q = db.one('SELECT * FROM quotes WHERE no = ?', (no,))
    if not q:
        raise ApiError(40401, '询价单不存在')
    lines = db.query('SELECT * FROM quote_lines WHERE quote_no = ?', (no,))
    return {
        'quote': {'no': q['no'], 'title': q['title'], 'items': q['items'],
                  'deadline': q['deadline'], 'status': q['status']},
        'lines': [{
            'name': l['name'], 'spec': l['spec'],
            'ref': l['ref_price'], 'mine': l['my_price'] or '',
        } for l in lines],
    }


@route('POST', '/api/v1/srm/quotes/(?P<no>[A-Za-z0-9]+)/submit')
def quote_submit(ctx):
    no = ctx.params['no']
    q = db.one('SELECT * FROM quotes WHERE no = ?', (no,))
    if not q:
        raise ApiError(40401, '询价单不存在')
    if q['status'] != '待报价':
        raise ApiError(40901, '该询价单已报价或已截止')
    lines = ctx.body.get('lines') or []
    if not lines:
        raise ApiError(40001, '报价明细不能为空')
    for l in lines:
        price = l.get('mine')
        if price in (None, ''):
            raise ApiError(40001, '请填写全部品项的报价')
        db.execute('UPDATE quote_lines SET my_price = ? WHERE quote_no = ? AND name = ?',
                   (money(price), no, l.get('name')))
    db.execute("UPDATE quotes SET status = '已报价' WHERE no = ?", (no,))
    return {'no': no, 'status': '已报价', 'submittedAt': time.strftime('%Y-%m-%d %H:%M:%S')}


@route('POST', '/api/v1/srm/recons/(?P<period>[0-9-]+)/confirm')
def recon_confirm(ctx):
    period = ctx.params['period']
    sup = supplier_of(ctx)
    row = db.one('SELECT * FROM recons WHERE supplier_code = ? AND period = ?',
                 (sup['code'], period))
    if not row:
        raise ApiError(40401, '对账单不存在')
    db.execute("UPDATE recons SET status = '已确认' WHERE id = ?", (row['id'],))
    return {'period': period, 'status': '已确认'}


@route('POST', '/api/v1/srm/recons/(?P<period>[0-9-]+)/dispute')
def recon_dispute(ctx):
    period = ctx.params['period']
    sup = supplier_of(ctx)
    row = db.one('SELECT * FROM recons WHERE supplier_code = ? AND period = ?',
                 (sup['code'], period))
    if not row:
        raise ApiError(40401, '对账单不存在')
    reason = (ctx.body.get('reason') or '').strip()
    if not reason:
        raise ApiError(40001, '请填写差异原因')
    db.execute("UPDATE recons SET status = '有差异' WHERE id = ?", (row['id'],))
    return {'period': period, 'status': '有差异', 'reason': reason}


@route('GET', '/api/v1/srm/profile')
def profile(ctx):
    sup = supplier_of(ctx)
    rows = db.query('SELECT * FROM orders WHERE supplier_code = ?', (sup['code'],))
    done = [r for r in rows if r['status'] == 'COMPLETED']
    on_time = max(len(done), 1)
    return {
        'supplier': {
            'code': sup['code'], 'name': sup['name'], 'level': 'A 级供应商',
            'score': sup['score'], 'settle': sup['settle'],
        },
        'performance': [
            {'label': '到货及时率', 'value': '96.4%'},
            {'label': '验收合格率', 'value': '99.1%'},
            {'label': '报价响应', 'value': '2.1 小时'},
            {'label': '综合评分', 'value': str(sup['score'])},
        ],
        'orderCount': len(rows),
        'completedCount': len(done),
    }


@route('GET', '/api/v1/srm/qualifications')
def qualifications(ctx):
    sup = supplier_of(ctx)
    rows = db.query('SELECT * FROM srm_quals WHERE supplier_code = ? ORDER BY id', (sup['code'],))
    return {'list': [{
        'id': str(r['id']), 'name': r['name'], 'expire': r['expire'],
        'status': r['status'], 'fileId': r['file_id'],
    } for r in rows]}


@route('POST', '/api/v1/srm/qualifications')
def qualification_upload(ctx):
    sup = supplier_of(ctx)
    name = (ctx.body.get('name') or '').strip()
    if not name:
        raise ApiError(40001, '请选择资质类型')
    expire = ctx.body.get('expire') or ''
    file_id = ctx.body.get('fileId') or ''
    if not file_id:
        raise ApiError(40001, '请先上传证照图片')
    exist = db.one('SELECT * FROM srm_quals WHERE supplier_code = ? AND name = ?',
                   (sup['code'], name))
    if exist:
        db.execute('UPDATE srm_quals SET expire = ?, file_id = ?, status = ? WHERE id = ?',
                   (expire, file_id, '有效', exist['id']))
        return {'id': str(exist['id']), 'status': '有效', 'updated': True}
    db.execute('INSERT INTO srm_quals (supplier_code,name,expire,status,file_id) VALUES (?,?,?,?,?)',
               (sup['code'], name, expire, '有效', file_id))
    return {'ok': True, 'status': '有效'}


@route('GET', '/api/v1/srm/staff')
def staff_list(ctx):
    sup = supplier_of(ctx)
    rows = db.query('SELECT * FROM srm_staff WHERE supplier_code = ? ORDER BY code', (sup['code'],))
    return {'list': camel_list(rows)}


@route('POST', '/api/v1/srm/staff')
def staff_create(ctx):
    sup = supplier_of(ctx)
    name = (ctx.body.get('name') or '').strip()
    phone = (ctx.body.get('phone') or '').strip()
    if not name or not phone:
        raise ApiError(40001, '姓名和手机号必填')
    if len(phone) != 11:
        raise ApiError(40001, '手机号格式不正确')
    code = 'U' + str(int(time.time()))[-5:]
    db.execute('INSERT INTO srm_staff VALUES (?,?,?,?,?,?)',
               (code, sup['code'], name, phone, ctx.body.get('role') or '业务员', '在职'))
    return {'code': code, 'status': '在职'}


@route('GET', '/api/v1/srm/messages')
def messages(ctx):
    rows = db.query(
        'SELECT * FROM messages WHERE user_id = ? ORDER BY id DESC', (ctx.user['id'],))
    return {'list': [{
        'id': str(r['id']), 'title': r['title'], 'body': r['body'],
        'tag': r['tag'], 'tagType': r['tag_type'], 'read': bool(r['is_read']),
    } for r in rows]}


@route('POST', '/api/v1/srm/messages/read')
def read_messages(ctx):
    db.execute('UPDATE messages SET is_read = 1 WHERE user_id = ?', (ctx.user['id'],))
    return {'ok': True}


@route('GET', '/api/v1/srm/recons/(?P<period>[0-9-]+)/detail')
def recon_detail(ctx):
    sup = supplier_of(ctx)
    period = ctx.params['period']
    rows = db.query(
        "SELECT * FROM orders WHERE supplier_code = ? AND substr(created_at,1,7) = ? "
        "ORDER BY created_at", (sup['code'], period))
    total = sum(float(r['total']) for r in rows)
    return {
        'period': period,
        'total': money(total),
        'list': [{
            'no': r['no'],
            'storeCode': r['store_code'],
            'items': r['items'],
            'amount': r['total'],
            'status': r['status'],
            'createdAt': r['created_at'],
        } for r in rows],
    }


@route('PUT', '/api/v1/srm/products/(?P<id>[A-Za-z0-9]+)')
def update_product(ctx):
    mid = ctx.params['id']
    row = db.one('SELECT * FROM materials WHERE id = ?', (mid,))
    if not row:
        raise ApiError(40401, '物料不存在')
    price = ctx.body.get('price')
    if price in (None, ''):
        raise ApiError(40001, '请填写新价格')
    db.execute('UPDATE materials SET price = ? WHERE id = ?', (money(price), mid))
    return {'id': mid, 'price': money(price), 'status': '待采购确认'}
