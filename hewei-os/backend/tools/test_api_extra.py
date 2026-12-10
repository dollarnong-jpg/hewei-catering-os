"""补齐接口的冒烟测试。用法：python3 tools/test_api_extra.py"""
import json
import os
import urllib.request
from urllib.parse import quote

BASE = os.environ.get('API_BASE', 'http://127.0.0.1:8080/api/v1')


def call(method, path, body=None, token=None, expect=0):
    url = BASE + (path.split('?')[0] + '?' + quote(path.split('?', 1)[1], safe='=&')
                  if '?' in path else path)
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
    print('%-4s %-5s %-48s code=%s' % (flag, method, path, res['code']))
    if res['code'] != expect:
        print('     ', json.dumps(res, ensure_ascii=False)[:200])
    return res


def login(phone):
    return call('POST', '/auth/login', {'phone': phone, 'password': '123456'})['data']['accessToken']


call('POST', '/_dev/reset')
store = login('13800000002')
hq = login('13800000001')
srm = login('13800000003')
fac = login('13800000004')

print('\n=== 门店端补齐 ===')
call('GET', '/store/expenses', token=store)
r = call('POST', '/store/expenses', {'reason': '测试报销', 'details': [{'category': '清洁用品', 'amount': '120.00'}]}, token=store)
expense_id = r['data'].get('id') if r['code'] == 0 else None
call('GET', '/store/hr/overview', token=store)
call('GET', '/store/staff', token=store)
call('GET', '/store/schedule', token=store)
call('PUT', '/store/schedule', {'week': '2026-W51', 'people': 12, 'hours': '2496', 'eff': '415'}, token=store)
call('POST', '/store/schedule/auto', token=store)
call('GET', '/store/attendance', token=store)
call('POST', '/store/attendance/1/decide', {'action': 'pass'}, token=store)
call('GET', '/store/qc/today', token=store)
call('POST', '/store/qc', {'list': [{'checked': True}], 'checks': [{'checked': False}]}, token=store)
call('POST', '/store/qc/issues', {'content': '排烟罩油污'}, token=store)
call('GET', '/store/cleaning', token=store)
call('GET', '/store/docs', token=store)
call('GET', '/store/docs/1', token=store)
call('POST', '/store/docs/1/read', token=store)
call('GET', '/store/quiz/banks', token=store)
call('GET', '/store/quiz/banks/1/questions', token=store)
call('POST', '/store/quiz/banks/1/submit', {'answers': [1, 1, 1, 2, 1]}, token=store)
call('GET', '/store/exams', token=store)
call('GET', '/store/members', token=store)
call('GET', '/store/finance/pnl', token=store)
call('GET', '/store/purchase/catalog', token=store)
call('POST', '/store/purchase-applies', {'reason': '临时采购', 'items': [{'amount': '120.00'}]}, token=store)

print('\n=== 供应商端补齐 ===')
call('GET', '/srm/quotes', token=srm)
q = call('GET', '/srm/quotes/RFQ2026120901', token=srm)
lines = q['data']['lines'] if q['code'] == 0 else []
call('POST', '/srm/quotes/RFQ2026120901/submit', {'lines': [{'name': l['name'], 'mine': l['ref']} for l in lines]}, token=srm)
call('POST', '/srm/quotes/RFQ2026120901/submit', {'lines': lines}, token=srm, expect=40901)
call('GET', '/srm/messages', token=srm)
call('POST', '/srm/messages/read', token=srm)
call('GET', '/srm/recons/2026-12/detail', token=srm)
call('GET', '/srm/staff', token=srm)
call('POST', '/srm/staff', {'name': '测试业务员', 'phone': '13900001111', 'role': '业务员'}, token=srm)
call('POST', '/srm/staff', {'name': '缺手机号'}, token=srm, expect=40001)
call('POST', '/srm/qualifications', {'name': '营业执照'}, token=srm, expect=40001)
call('POST', '/srm/qualifications', {'name': '营业执照', 'expire': '2029-01-01', 'fileId': 'f_001'}, token=srm)
call('GET', '/srm/profile', token=srm)
call('GET', '/srm/qualifications', token=srm)
call('POST', '/srm/recons/2026-11/dispute', {}, token=srm, expect=40001)
call('PUT', '/srm/products/M001', {'price': '6.20'}, token=srm)

print('\n=== 加工厂端补齐 ===')
call('GET', '/factory/plans', token=fac)
call('POST', '/factory/plans/generate', token=fac)
call('POST', '/factory/workorders', {'product': '试制酱料', 'qty': 10, 'unit': 'L'}, token=fac)
call('GET', '/factory/stock/batches', token=fac)
call('GET', '/factory/yield', token=fac)
call('POST', '/factory/workorders/MO2026120901/release', token=fac)
call('POST', '/factory/workorders/MO2026120902/close', token=fac, expect=65001)
call('GET', '/factory/profile', token=fac)

print('\n=== 总部端补齐 ===')
call('GET', '/hq/revenue', token=hq)
call('GET', '/hq/inspections', token=hq)
call('POST', '/hq/inspections/1/rectify', token=hq)
call('GET', '/hq/cleaning', token=hq)
call('GET', '/hq/schedules', token=hq)
call('GET', '/hq/attendance', token=hq)
call('GET', '/hq/dishes', token=hq)
call('GET', '/hq/dishes/D001', token=hq)
call('GET', '/hq/boms', token=hq)
call('GET', '/hq/boms/B001', token=hq)
call('GET', '/hq/boms/diagnose', token=hq)
call('GET', '/hq/plans', token=hq)
call('GET', '/hq/dispatch-board', token=hq)
call('GET', '/hq/suppliers', token=hq)
call('GET', '/hq/suppliers/S002', token=hq)
call('GET', '/hq/recons', token=hq)
call('POST', '/hq/recons/1/confirm', token=hq)
call('GET', '/hq/stocktakes', token=hq)
call('GET', '/hq/transfers', token=hq)
call('POST', '/hq/transfers', {'fromWh': '中央厨房', 'toWh': '天河店', 'items': 3}, token=hq)
call('GET', '/hq/expenses', token=hq)
call('GET', '/hq/vouchers', token=hq)
call('POST', '/hq/vouchers/generate', {'period': '2026-11'}, token=hq)
call('GET', '/hq/staff', token=hq)
call('GET', '/hq/contracts', token=hq)
call('GET', '/hq/payroll', token=hq)
call('GET', '/hq/docs', token=hq)
call('GET', '/hq/quizzes', token=hq)
call('GET', '/hq/exams', token=hq)
call('GET', '/hq/members', token=hq)
call('GET', '/hq/campaigns', token=hq)
call('GET', '/hq/margin', token=hq)
call('GET', '/hq/daily', token=hq)
call('GET', '/hq/reports', token=hq)
call('GET', '/hq/reports/margin/data', token=hq)
call('GET', '/hq/roles', token=hq)
call('PUT', '/hq/roles/1', {'scope': '全部数据'}, token=hq)
call('GET', '/hq/approvals', token=hq)
call('GET', '/hq/logs', token=hq)
call('GET', '/hq/stores/GZ001/trend', token=hq)

print('\n补齐接口测试完毕')
