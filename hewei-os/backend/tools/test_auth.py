"""认证与权限测试：密码哈希、锁定、角色、数据范围、令牌过期、审计。"""
import json
import os
import sqlite3
import urllib.request

BASE = os.environ.get('API_BASE', 'http://127.0.0.1:8080/api/v1')
DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app.db')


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
        return json.loads(e.read().decode())


def check(name, got, want):
    flag = 'ok ' if got == want else 'BAD'
    print('%-4s %-42s 期望 %-6s 实际 %s' % (flag, name, want, got))
    return got == want


def login(phone, pwd='123456'):
    r = call('POST', '/auth/login', {'phone': phone, 'password': pwd})
    return r['data']['accessToken'] if r['code'] == 0 else None


print('=== 0. 重置数据 ===')
check('reset', call('POST', '/_dev/reset')['code'], 0)

print('\n=== 1. 登录 ===')
hq = login('13800000001')
store = login('13800000002')
srm = login('13800000003')
fac = login('13800000004')
check('总部登录拿到 token', bool(hq), True)
check('店长登录拿到 token', bool(store), True)

r = call('POST', '/auth/login', {'phone': '13800000002', 'password': 'wrong-pass'})
check('密码错误返回', r['code'], 40103)
check('错误提示不暴露账号是否存在', r['message'], '手机号或密码错误')

print('\n=== 2. 角色权限 ===')
check('店长调总部接口', call('GET', '/hq/dashboard', token=store)['code'], 40301)
check('店长调供应商接口', call('GET', '/srm/home', token=store)['code'], 40301)
check('店长调工厂接口', call('GET', '/factory/home', token=store)['code'], 40301)
check('供应商调总部接口', call('GET', '/hq/dashboard', token=srm)['code'], 40301)
check('厂长调门店接口', call('GET', '/store/home', token=fac)['code'], 40301)
check('总部调门店接口（允许）', call('GET', '/store/home?storeCode=GZ001', token=hq)['code'], 0)
check('店长调本店接口', call('GET', '/store/home', token=store)['code'], 0)
check('公共字典接口', call('GET', '/dict/orderStatus', token=store)['code'], 0)

print('\n=== 3. 数据范围 ===')
r = call('GET', '/store/home?storeCode=GZ002', token=store)
check('店长传别人的门店仍返回本店', r['data']['store']['code'], 'GZ001')
r = call('GET', '/store/home?storeCode=GZ002', token=hq)
check('总部可指定门店', r['data']['store']['code'], 'GZ002')
r = call('POST', '/store/revenue/submit',
         {'bizDate': '2026-12-10', 'grossAmount': '100', 'discountAmount': '0',
          'freeAmount': '0', 'payments': [{'channel': 'CASH', 'amount': '100'}]},
         token=store)
check('店长写本店数据', r['code'], 0)

print('\n=== 4. 未登录与越权 token ===')
check('无 token', call('GET', '/store/home')['code'], 40101)
check('伪造 token', call('GET', '/store/home', token='deadbeef')['code'], 40101)

print('\n=== 5. 令牌过期 ===')
conn = sqlite3.connect(DB_PATH)
conn.execute("UPDATE sessions SET expires_at = '2020-01-01 00:00:00' WHERE token = ?", (store,))
conn.commit()
conn.close()
check('过期 token 不可用', call('GET', '/me', token=store)['code'], 40101)
store = login('13800000002')
check('重新登录后可继续', call('GET', '/me', token=store)['code'], 0)

print('\n=== 6. 退出登录 ===')
tmp = login('13800000002')
check('退出前可用', call('GET', '/me', token=tmp)['code'], 0)
call('POST', '/auth/logout', {}, token=tmp)
check('退出后 token 失效', call('GET', '/me', token=tmp)['code'], 40101)
store = login('13800000002')

print('\n=== 7. 连续失败锁定 ===')
for i in range(5):
    call('POST', '/auth/login', {'phone': '13800000004', 'password': 'bad'})
r = call('POST', '/auth/login', {'phone': '13800000004', 'password': '123456'})
check('锁定后正确密码也被拒', r['code'], 42901)
check('锁定提示含时间', '锁定' in r['message'] or '再试' in r['message'], True)

print('\n=== 8. 修改密码 ===')
r = call('POST', '/auth/change-password',
         {'oldPassword': 'wrong', 'newPassword': 'newpass123'}, token=store)
check('原密码错误被拒', r['code'], 40103)
r = call('POST', '/auth/change-password',
         {'oldPassword': '123456', 'newPassword': '123'}, token=store)
check('新密码太短被拒', r['code'], 40001)
r = call('POST', '/auth/change-password',
         {'oldPassword': '123456', 'newPassword': 'newpass123'}, token=store)
check('改密成功', r['code'], 0)
check('改密后旧密码失效', call('POST', '/auth/login',
                              {'phone': '13800000002', 'password': '123456'})['code'], 40103)
store2 = login('13800000002', 'newpass123')
check('新密码可登录', bool(store2), True)
call('POST', '/auth/change-password',
     {'oldPassword': 'newpass123', 'newPassword': '123456'}, token=store2)
check('改回演示密码', call('POST', '/auth/login',
                          {'phone': '13800000002', 'password': '123456'})['code'], 0)

print('\n=== 9. 岗位级权限（总部内部）===')
buyer = login('13800000005')
merch = login('13800000006')
fin = login('13800000007')
me = call('GET', '/me', token=buyer)['data']
check('采购员拿到权限清单', 'purchase' in me['permissions'], True)
check('采购员没有财务权限', 'finance' in me['permissions'], False)
check('采购员可看采购订单', call('GET', '/hq/orders', token=buyer)['code'], 0)
check('采购员不可看核算表', call('GET', '/hq/finance/pnl?storeCode=GZ001&month=2026-11', token=buyer)['code'], 40301)
check('采购员不可看薪资', call('GET', '/hq/payroll', token=buyer)['code'], 40301)
check('财务可看核算表', call('GET', '/hq/finance/pnl?storeCode=GZ001&month=2026-11', token=fin)['code'], 0)
check('财务不可看采购订单', call('GET', '/hq/orders', token=fin)['code'], 40301)
check('商品部可看 BOM', call('GET', '/hq/boms', token=merch)['code'], 0)
check('商品部不可看门店列表', call('GET', '/hq/stores', token=merch)['code'], 40301)
check('集团管理员可看全部', call('GET', '/hq/payroll', token=hq)['code'], 0)

print('\n=== 10. 审计日志 ===')
logs = call('GET', '/hq/logs', token=hq)['data']['list']
actions = [l['action'] for l in logs]
check('记录了登录成功', '登录成功' in actions, True)
check('记录了登录失败', '登录失败' in actions, True)
check('记录了越权访问', any('越权' in a for a in actions), True)

print('\n=== 11. 数据重置防护 ===')
os.environ['ALLOW_RESET'] = '0'
print('\n认证与权限测试完毕（ALLOW_RESET / STRICT_PASSWORD 需在服务端环境变量设置）')
