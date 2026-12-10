"""公共接口：门店下拉、字典、消息。"""
import db
from router import route

DICT = {
    'orderStatus': [
        {'value': 'PENDING_REVIEW', 'label': '待审核'},
        {'value': 'REVIEWING', 'label': '复核中'},
        {'value': 'PENDING_RECEIPT', 'label': '待收货'},
        {'value': 'COMPLETED', 'label': '已完成'},
        {'value': 'CANCELLED', 'label': '已取消'},
    ],
    'expenseCategory': [
        {'value': 'UTILITY', 'label': '水电能源', 'account': 'l'},
        {'value': 'MARKETING', 'label': '营销宣传推广', 'account': 'M'},
        {'value': 'TEMP_FOOD', 'label': '食材临时采购', 'account': 'F'},
        {'value': 'OFFICE', 'label': '办公用品', 'account': 'N'},
        {'value': 'LOGISTICS', 'label': '交通快递物流', 'account': 'N'},
        {'value': 'TELECOM', 'label': '通信费用', 'account': 'N'},
        {'value': 'CUSTOMER', 'label': '顾客用品', 'account': 'M'},
        {'value': 'WELFARE', 'label': '员工福利', 'account': 'R'},
        {'value': 'UTENSIL', 'label': '器具、易耗品', 'account': 'F'},
        {'value': 'CLEANING', 'label': '清洁用品', 'account': 'N'},
        {'value': 'EQUIPMENT', 'label': '设备采购、维修', 'account': 'O'},
    ],
    'payChannel': [
        {'value': 'CASH', 'label': '现金'},
        {'value': 'WECHAT', 'label': '微信'},
        {'value': 'ALIPAY', 'label': '支付宝'},
        {'value': 'MEITUAN_GROUP', 'label': '美团团购'},
        {'value': 'DOUYIN_GROUP', 'label': '抖音团购'},
        {'value': 'MEMBER_CARD', 'label': '会员卡'},
    ],
    'takeoutChannel': [
        {'value': 'MEITUAN', 'label': '美团外卖'},
        {'value': 'TAOBAO', 'label': '淘宝闪购'},
        {'value': 'JD', 'label': '京东外卖'},
    ],
    'lossReason': [
        {'value': 'TRIMMING', 'label': '切配'},
        {'value': 'FILLING', 'label': '灌装'},
        {'value': 'SEALING', 'label': '封口'},
        {'value': 'EXPIRED', 'label': '过期'},
        {'value': 'OTHER', 'label': '其他'},
    ],
}


@route('GET', '/api/v1/stores/options')
def store_options(ctx):
    rows = db.query('SELECT code, name, region FROM stores ORDER BY code')
    if ctx.user['role'] == 'STORE_MANAGER':
        rows = [r for r in rows if r['code'] == ctx.user['store_code']]
    return {'list': [{'id': r['code'], 'name': r['name'], 'region': r['region']} for r in rows]}


@route('GET', '/api/v1/dict/(?P<type>[a-zA-Z]+)')
def dict_of(ctx):
    key = ctx.params['type']
    if key not in DICT:
        return {'list': []}
    return {'list': DICT[key]}


@route('GET', '/api/v1/messages')
def messages(ctx):
    rows = db.query(
        'SELECT id, title, body, tag, tag_type, is_read, created_at FROM messages '
        'WHERE user_id = ? ORDER BY id DESC', (ctx.user['id'],))
    return {'list': [{
        'id': str(r['id']),
        'title': r['title'],
        'body': r['body'],
        'tag': r['tag'],
        'tagType': r['tag_type'],
        'read': bool(r['is_read']),
    } for r in rows]}


@route('POST', '/api/v1/messages/read')
def read_messages(ctx):
    ids = ctx.body.get('ids') or []
    if ids:
        marks = ','.join('?' * len(ids))
        db.execute('UPDATE messages SET is_read = 1 WHERE id IN (%s)' % marks, tuple(ids))
    else:
        db.execute('UPDATE messages SET is_read = 1 WHERE user_id = ?', (ctx.user['id'],))
    return {'ok': True}
