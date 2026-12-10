import json
import os
import urllib.request
from urllib.parse import quote

BASE = os.environ.get('API_BASE', 'http://127.0.0.1:8080/api/v1')
TOKENS = {}


def _qp(path):
    if '?' not in path:
        return path
    a, b = path.split('?', 1)
    return a + '?' + quote(b, safe='=&')


def call(method, path, body=None, token=None, expect=0):
    url = BASE + _qp(path)
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header('Content-Type', 'application/json')
    if token:
        req.add_header('Authorization', 'Bearer ' + token)
    try:
        with urllib.request.urlopen(req) as r:
            res = json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        res = json.loads(e.read().decode())
    flag = 'ok ' if res['code'] == expect else 'BAD'
    print('%-4s %-6s %-46s code=%s' % (flag, method, path, res['code']))
    if res['code'] != expect:
        print('     ', json.dumps(res, ensure_ascii=False)[:300])
    return res


def login(phone):
    r = call('POST', '/auth/login', {'phone': phone, 'password': '123456'})
    return r['data']['accessToken']


call('POST', '/_dev/reset')

print('=== 1. 登录 ===')
store = login('13800000002')
hq = login('13800000001')
srm = login('13800000003')
factory = login('13800000004')

print('\n=== 2. 门店端 ===')
home = call('GET', '/store/home', token=store)
call('GET', '/store/todos', token=store)
draft = call('GET', '/store/order-draft', token=store)

items = [{'materialId': i['materialId'], 'qty': i['qty']} for i in draft['data']['items']]
order = call('POST', '/store/orders', {'items': items, 'remark': '接口测试'}, token=store)
order_no = order['data']['orderNo']
call('GET', '/store/orders', token=store)
call('GET', '/store/orders/' + order_no, token=store)

print('\n=== 3. 营收日报 ===')
call('GET', '/store/revenue', token=store)
bad = {
    'bizDate': '2026-12-10', 'grossAmount': '9860.00', 'discountAmount': '880.00',
    'freeAmount': '328.00',
    'payments': [{'channel': 'CASH', 'amount': '1000.00'}]
}
call('POST', '/store/revenue/submit', bad, token=store, expect=61001)

good = {
    'bizDate': '2026-12-10', 'weather': 'CLOUDY', 'grossAmount': '9860.00',
    'discountAmount': '880.00', 'freeAmount': '328.00', 'bills': 98, 'guests': 126,
    'payments': [
        {'channel': 'CASH', 'amount': '1320.00'},
        {'channel': 'WECHAT', 'amount': '3860.00'},
        {'channel': 'ALIPAY', 'amount': '1120.00'},
        {'channel': 'MEITUAN_GROUP', 'amount': '1240.00'},
        {'channel': 'DOUYIN_GROUP', 'amount': '640.00'},
        {'channel': 'MEMBER_CARD', 'amount': '472.00'}
    ],
    'takeout': [{'channel': 'MEITUAN', 'orders': 42, 'amount': '1860.00'}]
}
call('POST', '/store/revenue/submit', good, token=store)

print('\n=== 4. 总部端 ===')
call('GET', '/hq/dashboard', token=hq)
call('GET', '/hq/stores?region=广州&type=直营', token=hq)
call('GET', '/hq/stores/GZ001', token=hq)
call('GET', '/hq/orders?status=PENDING_REVIEW', token=hq)
call('POST', '/hq/orders/%s/dispatch' % order_no, {'supplierCode': 'S002'}, token=hq)
call('GET', '/hq/finance/pnl?storeCode=GZ001&month=2026-11', token=hq)
call('GET', '/hq/params', token=hq)
call('PUT', '/hq/params/negativeStock', {'value': True}, token=hq)

print('\n=== 5. 供应商端 ===')
call('GET', '/srm/home', token=srm)
call('GET', '/srm/orders?status=PENDING_RECEIPT', token=srm)
call('POST', '/srm/orders/%s/reject' % order_no, {}, token=srm, expect=40001)
call('POST', '/srm/orders/%s/accept' % order_no, {}, token=srm)
call('POST', '/srm/orders/%s/ship' % order_no, {'driver': '陈师傅', 'plate': '粤A12345'}, token=srm)
call('GET', '/srm/recons', token=srm)
call('GET', '/srm/products', token=srm)

print('\n=== 6. 门店收货 ===')
call('GET', '/store/receipts', token=store)
call('POST', '/store/receipts/%s/confirm' % order_no, {}, token=store)

print('\n=== 7. 加工厂端 ===')
call('GET', '/factory/home', token=factory)
call('GET', '/factory/workorders?status=PENDING_PICK', token=factory)
call('GET', '/factory/workorders/MO2026120901', token=factory)
call('POST', '/factory/workorders/MO2026120901/report', {'outputQty': '1'}, token=factory, expect=65001)
call('POST', '/factory/workorders/MO2026120901/pick', {
    'lines': [{'name': '生抽', 'actualQty': '72'}, {'name': '老抽', 'actualQty': '23.5'}]
}, token=factory)
call('POST', '/factory/workorders/MO2026120901/report', {
    'outputQty': '118', 'lossQty': '2.4', 'batchNo': 'B20261209', 'expireDate': '2026-12-20'
}, token=factory)
call('GET', '/factory/shipments', token=factory)
call('POST', '/factory/shipments/SH2026120901/depart', {}, token=factory)
call('GET', '/factory/stock', token=factory)
call('GET', '/factory/losses', token=factory)
call('POST', '/factory/losses', {'content': '灌装洒漏 2L'}, token=factory)

print('\n=== 8. 权限与异常 ===')
call('GET', '/store/home', expect=40101)
call('GET', '/nope', token=hq, expect=40401)

print('\n全部用例执行完毕')
