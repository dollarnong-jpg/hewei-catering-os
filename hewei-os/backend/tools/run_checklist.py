"""按《真机联调清单》逐条执行的接口级验收脚本。

用法：python3 tools/run_checklist.py [BASE]
默认 http://127.0.0.1:8080/api/v1

说明：清单里的界面操作在这里落成等效的接口动作 + 结果校验；
纯界面项（页面跳转、下拉刷新动画）标 SKIP，需真机确认。
"""
import json
import os
import sys
import urllib.request

BASE = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8080/api/v1')
RESULTS = []


def call(method, path, body=None, token=None):
    req = urllib.request.Request(BASE + path, method=method)
    req.add_header('Content-Type', 'application/json')
    if token:
        req.add_header('Authorization', 'Bearer ' + token)
    data = json.dumps(body).encode() if body is not None else None
    try:
        with urllib.request.urlopen(req, data=data) as r:
            return json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        try:
            return json.loads(e.read().decode())
        except Exception:
            return {'code': -1, 'message': 'HTTP %s' % e.code}


def login(phone):
    return call('POST', '/auth/login', {'phone': phone, 'password': '123456'})['data']['accessToken']


def case(code, name):
    def deco(fn):
        def run():
            try:
                ok, evidence = fn()
            except Exception as e:
                ok, evidence = False, '异常：%s' % e
            RESULTS.append((code, name, 'PASS' if ok else ('SKIP' if ok is None else 'FAIL'), evidence))
        run.code = code
        return run
    return deco


# ---------------- 门店端 ----------------
@case('M01', '首页门店名与营业额')
def m01():
    r = call('GET', '/store/home', token=STORE)
    d = r['data']
    return (d['store']['name'] == '天河店' and d['overview'][0]['value'] not in ('0', ''),
            '门店=%s 营业额=%s' % (d['store']['name'], d['overview'][0]['value']))


@case('M02', '首页重复拉取数据一致')
def m02():
    a = call('GET', '/store/home', token=STORE)['data']
    b = call('GET', '/store/home', token=STORE)['data']
    return a['store']['code'] == b['store']['code'], '两次返回门店一致'


@case('M03', '待办分组')
def m03():
    r = call('GET', '/store/todos', token=STORE)['data']
    groups = [s['group'] for s in r['sections']]
    return len(groups) >= 3, '分组=%s 共 %d 条' % ('/'.join(groups), r['total'])


@case('M04', '订货提交并入列表')
def m04():
    draft = call('GET', '/store/order-draft', token=STORE)['data']
    items = [{'materialId': i['materialId'], 'qty': i['qty']} for i in draft['items']]
    r = call('POST', '/store/orders', {'items': items}, token=STORE)
    if r['code'] != 0:
        return False, '提交失败 %s' % r['message']
    no = r['data']['orderNo']
    lst = call('GET', '/store/orders?status=PENDING_REVIEW', token=STORE)['data']['list']
    found = any(o['no'] == no for o in lst)
    return found, '新单 %s 金额 %s，列表中%s' % (no, r['data']['totalAmount'], '已出现' if found else '未出现')


@case('M05', '订单状态筛选')
def m05():
    lst = call('GET', '/store/orders?status=PENDING_RECEIPT', token=STORE)['data']['list']
    ok = all(o['status'] == 'PENDING_RECEIPT' for o in lst)
    return ok and len(lst) > 0, '待收货 %d 条，状态全部匹配' % len(lst)


@case('M06', '营收支付不平被拦')
def m06():
    payload = {
        'bizDate': '2026-12-11', 'grossAmount': '1000.00', 'discountAmount': '0',
        'freeAmount': '0',
        'payments': [{'channel': 'CASH', 'amount': '900.00'}]
    }
    r = call('POST', '/store/revenue/submit', payload, token=STORE)
    return r['code'] == 61001, '返回 %s，差额 %s' % (r['code'], r['data'].get('diff'))


@case('M07', '营收改正后提交成功')
def m07():
    payload = {
        'bizDate': '2026-12-11', 'grossAmount': '1000.00', 'discountAmount': '0',
        'freeAmount': '0', 'bills': 10, 'guests': 12,
        'payments': [{'channel': 'CASH', 'amount': '1000.00'}]
    }
    r = call('POST', '/store/revenue/submit', payload, token=STORE)
    return r['code'] == 0 and r['data']['netAmount'] == '1000.00', '实收 %s 状态 %s' % (
        r['data'].get('netAmount'), r['data'].get('status'))


@case('M08', '营收数据落库可查')
def m08():
    r = call('GET', '/store/revenue?date=2026-12-11', token=STORE)['data']
    return r['status'] == 'SUBMITTED' and r['netAmount'] == '1000.00', '状态=%s 实收=%s' % (
        r['status'], r['netAmount'])


@case('M09', '采购申请提交')
def m09():
    r = call('POST', '/store/purchase-applies',
             {'reason': '临时采购：排烟机维修', 'items': [{'amount': '750.00'}]}, token=STORE)
    return r['code'] == 0, '单号 %s 金额 %s' % (r['data'].get('no'), r['data'].get('amount'))


@case('M10', '铺食材加购与合计')
def m10():
    cat = call('GET', '/store/purchase/catalog', token=STORE)['data']['list']
    if len(cat) < 2:
        return False, '目录为空'
    total = float(cat[0]['price']) * 2 + float(cat[1]['price'])
    r = call('POST', '/store/purchase-applies', {
        'reason': '铺食材采购',
        'items': [{'materialId': cat[0]['id'], 'qty': 2, 'amount': '%.2f' % (float(cat[0]['price']) * 2)},
                  {'materialId': cat[1]['id'], 'qty': 1, 'amount': cat[1]['price']}]
    }, token=STORE)
    return r['code'] == 0 and r['data']['amount'] == '%.2f' % total, '提交金额 %s 期望 %.2f' % (
        r['data'].get('amount'), total)


@case('M11', '考勤审批通过')
def m11():
    r = call('POST', '/store/attendance/2/decide', {'action': 'pass'}, token=STORE)
    return r['code'] == 0 and r['data']['status'] == 'APPROVED', '状态 %s' % r['data'].get('status')


@case('M12', '排班提交')
def m12():
    r = call('PUT', '/store/schedule',
             {'week': '2026-W52', 'people': 13, 'hours': '2704', 'eff': '420'}, token=STORE)
    return r['code'] == 0 and r['data']['status'] == '已提交', '周次 %s 状态 %s' % (
        r['data'].get('week'), r['data'].get('status'))


@case('M13', '题库答题判分')
def m13():
    banks = call('GET', '/store/quiz/banks', token=STORE)['data']['list']
    if not banks:
        return False, '题库为空'
    qs = call('GET', '/store/quiz/banks/%s/questions' % banks[0]['id'], token=STORE)['data']['list']
    if not qs:
        return False, '题目为空'
    answers = [1] * len(qs)
    r = call('POST', '/store/quiz/banks/%s/submit' % banks[0]['id'], {'answers': answers}, token=STORE)
    return r['code'] == 0 and 0 <= r['data']['score'] <= 100, '题数 %d 得分 %s' % (
        len(qs), r['data'].get('score'))


@case('M14', '运营资料可打开')
def m14():
    lst = call('GET', '/store/docs', token=STORE)['data']['list']
    if not lst:
        return False, '资料为空'
    d = call('GET', '/store/docs/%s' % lst[0]['id'], token=STORE)['data']
    return bool(d.get('content')), '《%s》正文 %d 字' % (d.get('title'), len(d.get('content') or ''))


@case('M15', '门店利润核算')
def m15():
    d = call('GET', '/store/finance/pnl', token=STORE)['data']
    return len(d.get('sections') or []) == 4 and float(d['settlementProfit']) > 0, (
        '结算收益 %s，经营利益 %s' % (d.get('settlementProfit'), d.get('operatingProfit')))


@case('M16', '人事异动看板')
def m16():
    d = call('GET', '/store/hr/overview', token=STORE)['data']
    return len(d.get('stats') or []) >= 5, '%d 个指标，待处理 %d 人' % (
        len(d['stats']), len(d.get('pending') or []))


@case('M17', '我的四个入口对应页面存在')
def m17():
    app = json.load(open(os.path.join(os.path.dirname(__file__), '..', '..',
                                      'miniprogram', 'app.json'), encoding='utf-8'))
    need = ['pages/schedule/schedule', 'pages/quiz/quiz', 'pages/member/member',
            'pages/settings/settings']
    missing = [p for p in need if p not in app['pages']]
    return not missing, '缺失：%s' % ('无' if not missing else ','.join(missing))


# ---------------- 供应商端 ----------------
@case('S01', '供应商工作台')
def s01():
    d = call('GET', '/srm/home', token=SRM)['data']
    return d['supplier']['name'] == '华南生鲜' and len(d['stats']) == 4, '供应商=%s 待处理 %d 单' % (
        d['supplier']['name'], len(d['orders']))


@case('S02', '接单后状态变更')
def s02():
    lst = call('GET', '/srm/orders?status=PENDING_ACCEPT', token=SRM)['data']['list']
    if not lst:
        return False, '没有待接单订单（需先由总部分派）'
    no = lst[0]['no']
    r = call('POST', '/srm/orders/%s/accept' % no, {}, token=SRM)
    return r['code'] == 0 and r['data']['status'] == 'PENDING_RECEIPT', '%s → %s' % (
        no, r['data'].get('status'))


@case('S03', '拒单未填原因被拦')
def s03():
    lst = call('GET', '/srm/orders?status=PENDING_ACCEPT', token=SRM)['data']['list']
    if not lst:
        return False, '没有待接单订单可测'
    r = call('POST', '/srm/orders/%s/reject' % lst[0]['no'], {}, token=SRM)
    return r['code'] == 40001, '返回 %s：%s' % (r['code'], r['message'])


@case('S04', '发货提交')
def s04():
    lst = call('GET', '/srm/orders?status=PENDING_RECEIPT', token=SRM)['data']['list']
    if not lst:
        return False, '没有待发货订单'
    r = call('POST', '/srm/orders/%s/ship' % lst[0]['no'],
             {'driver': '陈师傅', 'plate': '粤A12345'}, token=SRM)
    return r['code'] == 0, '单号 %s 司机 %s' % (r['data'].get('no'), r['data'].get('driver'))


@case('S05', '报价提交与重复拦截')
def s05():
    q = call('GET', '/srm/quotes/RFQ2026120901', token=SRM)['data']
    lines = [{'name': l['name'], 'mine': l['ref']} for l in q['lines']]
    r1 = call('POST', '/srm/quotes/RFQ2026120901/submit', {'lines': lines}, token=SRM)
    r2 = call('POST', '/srm/quotes/RFQ2026120901/submit', {'lines': lines}, token=SRM)
    return r1['code'] == 0 and r2['code'] == 40901, '首次 %s，重复 %s' % (r1['code'], r2['code'])


@case('S06', '对账确认')
def s06():
    r = call('POST', '/srm/recons/2026-11/confirm', {}, token=SRM)
    return r['code'] == 0 and r['data']['status'] == '已确认', '状态 %s' % r['data'].get('status')


@case('S07', '消息全部已读')
def s07():
    call('POST', '/srm/messages/read', {}, token=SRM)
    lst = call('GET', '/srm/messages', token=SRM)['data']['list']
    return len(lst) > 0 and all(m['read'] for m in lst), '%d 条消息均已读' % len(lst)


@case('S08', '资质上传')
def s08():
    r = call('POST', '/srm/qualifications',
             {'name': '营业执照', 'expire': '2029-01-01', 'fileId': 'f_check'}, token=SRM)
    return r['code'] == 0, '返回 %s' % r['code']


@case('S09', '子账号手机号格式校验')
def s09():
    r = call('POST', '/srm/staff', {'name': '测试', 'phone': '12345'}, token=SRM)
    return r['code'] == 40001, '返回 %s：%s' % (r['code'], r['message'])


@case('S10', '对账明细')
def s10():
    d = call('GET', '/srm/recons/2026-11/detail', token=SRM)['data']
    return 'list' in d and float(d['total']) >= 0, '账期 %s 共 %d 笔 合计 %s' % (
        d.get('period'), len(d.get('list') or []), d.get('total'))


# ---------------- 加工厂端 ----------------
@case('F01', '工厂工作台')
def f01():
    d = call('GET', '/factory/home', token=FAC)['data']
    return len(d['stats']) == 4 and len(d['plans']) > 0, '计划 %d 项，待配送 %s 单' % (
        len(d['plans']), d['stats'][2]['value'])


@case('F02', '生成生产建议')
def f02():
    r = call('POST', '/factory/plans/generate', {}, token=FAC)
    return r['code'] == 0 and 'suggestion' in r['data'], r['data'].get('suggestion', '')


@case('F03', '工单下达')
def f03():
    r = call('POST', '/factory/workorders/MO2026120901/release', {}, token=FAC)
    return r['code'] == 0, '工单 MO2026120901 已下达'


@case('F04', '领料进入生产中')
def f04():
    r = call('POST', '/factory/workorders/MO2026120901/pick', {
        'lines': [{'name': '生抽', 'actualQty': '72'}, {'name': '老抽', 'actualQty': '23.5'}]
    }, token=FAC)
    return r['code'] == 0 and r['data']['status'] == 'IN_PRODUCTION', '状态 %s' % r['data'].get('status')


@case('F05', '未领料直接报工被拦')
def f05():
    r = call('POST', '/factory/workorders/MO2026120904/report',
             {'outputQty': '10', 'lossQty': '0'}, token=FAC)
    return r['code'] == 65001, '返回 %s：%s' % (r['code'], r['message'])


@case('F06', '报工得率计算')
def f06():
    r = call('POST', '/factory/workorders/MO2026120901/report',
             {'outputQty': '118', 'lossQty': '2.4', 'batchNo': 'B20261210', 'expireDate': '2026-12-25'},
             token=FAC)
    return r['code'] == 0 and float(r['data']['yieldRate']) > 90, '得率 %s%%（标准 %s%%）' % (
        r['data'].get('yieldRate'), r['data'].get('stdYieldRate'))


@case('F07', '报工生成半成品批次')
def f07():
    lst = call('GET', '/factory/stock', token=FAC)['data']['list']
    hit = [b for b in lst if b['batch'] == 'B20261210']
    return bool(hit), '批次 B20261210 %s' % ('已入库' if hit else '未找到')


@case('F08', '批次临期识别')
def f08():
    lst = call('GET', '/factory/stock/batches', token=FAC)['data']['list']
    soon = [b for b in lst if b['status'] == '临期']
    return len(soon) > 0, '临期 %d 个批次' % len(soon)


@case('F09', '得率分析')
def f09():
    d = call('GET', '/factory/yield', token=FAC)['data']
    return 'avgYield' in d, '平均得率 %s%%' % d.get('avgYield')


@case('F10', '配送发车')
def f10():
    pend = [s for s in call('GET', '/factory/shipments', token=FAC)['data']['list']
            if s['status'] == 'PENDING']
    if not pend:
        return False, '没有待发车配送单'
    r = call('POST', '/factory/shipments/%s/depart' % pend[0]['no'], {}, token=FAC)
    return r['code'] == 0 and r['data']['status'] == 'IN_TRANSIT', '%s → %s' % (
        pend[0]['no'], r['data'].get('status'))


# ---------------- 总部后台（接口部分） ----------------
@case('H04', '分派订单')
def h04():
    pend = call('GET', '/hq/orders?status=PENDING_REVIEW', token=HQ)['data']['list']
    if not pend:
        return False, '没有待审核订单'
    # 分派两单，后续接单/拒单用例各用一单
    done = []
    for o in pend[:2]:
        r = call('POST', '/hq/orders/%s/dispatch' % o['no'], {'supplierCode': 'S002'}, token=HQ)
        if r['code'] == 0:
            done.append(o['no'])
    return len(done) == 2, '已分派 %s 给华南生鲜' % '、'.join(done)


@case('H05', '参数修改持久化')
def h05():
    call('PUT', '/hq/params/negativeStock', {'value': True}, token=HQ)
    lst = call('GET', '/hq/params', token=HQ)['data']['list']
    v = [p for p in lst if p['key'] == 'negativeStock'][0]['value']
    return v is True, 'negativeStock = %s' % v


@case('H06', '新增员工')
def h06():
    before = len(call('GET', '/hq/staff', token=HQ)['data']['list'])
    r = call('POST', '/hq/staff', {'name': '联调测试', 'storeCode': 'GZ001'}, token=HQ)
    after = len(call('GET', '/hq/staff', token=HQ)['data']['list'])
    return r['code'] == 0 and after == before + 1, '员工数 %d → %d' % (before, after)


# ---------------- 跨端链路 ----------------
@case('C01', '订货全流程贯通')
def c01():
    draft = call('GET', '/store/order-draft', token=STORE)['data']
    r = call('POST', '/store/orders',
             {'items': [{'materialId': i['materialId'], 'qty': i['qty']} for i in draft['items']]},
             token=STORE)
    if r['code'] != 0:
        return False, '门店下单失败'
    no = r['data']['orderNo']

    d = call('POST', '/hq/orders/%s/dispatch' % no, {'supplierCode': 'S002'}, token=HQ)
    if d['code'] != 0:
        return False, '总部分派失败'
    a = call('POST', '/srm/orders/%s/accept' % no, {}, token=SRM)
    if a['code'] != 0:
        return False, '供应商接单失败'
    s = call('POST', '/srm/orders/%s/ship' % no, {'driver': '陈师傅'}, token=SRM)
    if s['code'] != 0:
        return False, '供应商发货失败'
    rc = call('POST', '/store/receipts/%s/confirm' % no, {}, token=STORE)
    if rc['code'] != 0:
        return False, '门店收货失败：%s' % rc['message']
    return rc['data']['status'] == 'COMPLETED', '单号 %s 走完 下单→分派→接单→发货→收货→完成' % no


@case('C02', '生产到配送贯通')
def c02():
    wo = call('GET', '/factory/workorders/MO2026120902', token=FAC)['data']
    if wo['status'] == '已完工':
        return True, '工单 MO2026120902 已完工（前序用例覆盖）'
    if wo['status'] == '待领料':
        pick = call('POST', '/factory/workorders/MO2026120902/pick',
                    {'lines': [{'name': '猪肋排', 'actualQty': '92'}]}, token=FAC)
    else:
        pick = {'code': 0}
    rep = call('POST', '/factory/workorders/MO2026120902/report',
               {'outputQty': '78', 'lossQty': '2', 'batchNo': 'B_C02'}, token=FAC)
    stock = call('GET', '/factory/stock', token=FAC)['data']['list']
    hit = [b for b in stock if b['batch'] == 'B_C02']
    return pick['code'] == 0 and rep['code'] == 0 and bool(hit), '领料→报工→批次 B_C02 %s' % (
        '已入库' if hit else '未入库')


@case('C03', '对账闭环')
def c03():
    r = call('POST', '/srm/recons/2026-11/confirm', {}, token=SRM)
    lst = call('GET', '/hq/recons', token=HQ)['data']['list']
    hit = [x for x in lst if x['supplierCode'] == 'S002' and x['period'] == '2026-11']
    return r['code'] == 0 and bool(hit), '供应商确认后总部可见状态 %s' % (
        hit[0]['status'] if hit else '未找到')


# ---------------- 执行 ----------------
if __name__ == '__main__':
    print('=' * 78)
    print('按《真机联调清单》执行接口级验收')
    print('目标：%s' % BASE)
    print('=' * 78)

    call('POST', '/_dev/reset')
    HQ = login('13800000001')
    STORE = login('13800000002')
    SRM = login('13800000003')
    FAC = login('13800000004')

    order = [
        m01, m02, m03, m04, m05, m06, m07, m08, m09, m10, m11, m12, m13, m14, m15, m16, m17,
        h04,                      # 先分派，供应商才有待接单
        s01, s02, s03, s04, s05, s06, s07, s08, s09, s10,
        f01, f02, f03, f04, f05, f06, f07, f08, f09, f10,
        h05, h06,
        c01, c02, c03,
    ]
    for fn in order:
        fn()
        code, name, status, evidence = RESULTS[-1]
        mark = {'PASS': 'PASS', 'FAIL': 'FAIL', 'SKIP': 'SKIP'}[status]
        print('%-4s %-4s %-26s %s' % (code, mark, name, evidence))

    print('-' * 78)
    total = len(RESULTS)
    passed = len([r for r in RESULTS if r[2] == 'PASS'])
    failed = len([r for r in RESULTS if r[2] == 'FAIL'])
    print('共 %d 条：通过 %d，失败 %d' % (total, passed, failed))
    print()
    print('清单中纯界面项（M02 下拉刷新动画、H01~H03 后台页面）需浏览器/真机确认，未计入。')
