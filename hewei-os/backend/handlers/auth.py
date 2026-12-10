"""认证：登录、刷新、退出、当前用户、修改密码。

安全要点：
- 密码 PBKDF2 加盐校验，不比对明文；
- 连续 5 次失败锁定 15 分钟；
- 令牌 2 小时过期，刷新时轮换；改密后踢掉其他会话；
- 登录与敏感操作写审计日志。
"""
import db
import security
from router import route, user_payload
from common import ApiError, now_str

APP_TYPE_USER = {
    'STORE': 2,
    'HQ': 1,
    'SRM': 3,
    'FACTORY': 4,
}


def issue_token(user_id, seconds=7200):
    token = security.new_token()
    expires = security.fmt_expires(seconds)
    db.execute('DELETE FROM sessions WHERE expires_at <= ?', (now_str(),))
    db.execute('INSERT INTO sessions (token,user_id,expires_at) VALUES (?,?,?)',
               (token, user_id, expires))
    return token, expires


def _fails(phone):
    return db.one('SELECT * FROM auth_fails WHERE phone = ?', (phone,))


def _note_fail(phone):
    row = _fails(phone)
    if row:
        fails = row['fails'] + 1
        locked = ''
        if fails >= security.MAX_FAILS:
            locked = security.fmt_expires(security.LOCK_SECONDS)
            fails = 0
        db.execute('UPDATE auth_fails SET fails = ?, locked_until = ? WHERE phone = ?',
                   (fails, locked, phone))
        return locked
    db.execute('INSERT INTO auth_fails (phone,fails,locked_until) VALUES (?,?,?)', (phone, 1, ''))
    return ''


def _clear_fail(phone):
    db.execute('DELETE FROM auth_fails WHERE phone = ?', (phone,))


def _audit(name, action, target):
    try:
        db.execute('INSERT INTO logs (ts,who,action,target,ip) VALUES (?,?,?,?,?)',
                   (now_str(), name, action, target, 'api'))
    except Exception:
        pass


@route('POST', '/api/v1/auth/wx-login', auth=False)
def wx_login(ctx):
    app_type = (ctx.body.get('appType') or 'STORE').upper()
    code = ctx.body.get('code')
    if not code:
        raise ApiError(40001, '缺少 code')
    user_id = APP_TYPE_USER.get(app_type)
    if not user_id:
        raise ApiError(40001, '未知的 appType')
    user = db.one('SELECT * FROM users WHERE id = ?', (user_id,))
    token, expires = issue_token(user_id)
    _audit(user['name'], '微信登录', app_type)
    return {
        'accessToken': token,
        'refreshToken': token,
        'expiresIn': 7200,
        'expiresAt': expires,
        'user': user_payload(user),
    }


@route('POST', '/api/v1/auth/login', auth=False)
def login(ctx):
    phone = (ctx.body.get('phone') or '').strip()
    password = ctx.body.get('password') or ''
    if not phone or not password:
        raise ApiError(40001, '缺少手机号或密码')

    row = _fails(phone)
    if row and row['locked_until'] and row['locked_until'] > now_str():
        raise ApiError(42901, '密码错误次数过多，请 %s 后再试' % row['locked_until'][11:16])

    user = db.one('SELECT * FROM users WHERE phone = ?', (phone,))
    if not user or not security.verify_password(password, user['password']):
        locked = _note_fail(phone)
        _audit(phone, '登录失败', '密码错误')
        if locked:
            raise ApiError(42901, '密码错误次数过多，账号已锁定 15 分钟')
        raise ApiError(40103, '手机号或密码错误')

    _clear_fail(phone)
    token, expires = issue_token(user['id'])
    _audit(user['name'], '登录成功', user['role'])
    return {
        'accessToken': token,
        'refreshToken': token,
        'expiresIn': 7200,
        'expiresAt': expires,
        'user': user_payload(user),
    }


@route('POST', '/api/v1/auth/refresh', auth=False)
def refresh(ctx):
    token = ctx.body.get('refreshToken')
    if not token:
        raise ApiError(40001, '缺少 refreshToken')
    row = db.one('SELECT * FROM sessions WHERE token = ?', (token,))
    if not row:
        raise ApiError(40102, 'refreshToken 已失效，请重新登录')
    user = db.one('SELECT * FROM users WHERE id = ?', (row['user_id'],))
    if not user:
        raise ApiError(40102, '账号不存在')
    db.execute('DELETE FROM sessions WHERE token = ?', (token,))
    new_token, expires = issue_token(user['id'])
    return {
        'accessToken': new_token,
        'refreshToken': new_token,
        'expiresIn': 7200,
        'expiresAt': expires,
        'user': user_payload(user),
    }


@route('POST', '/api/v1/auth/logout')
def logout(ctx):
    # 只退当前设备；改密才会清掉全部会话
    if getattr(ctx, 'token', ''):
        db.execute('DELETE FROM sessions WHERE token = ?', (ctx.token,))
    else:
        db.execute('DELETE FROM sessions WHERE user_id = ?', (ctx.user['id'],))
    _audit(ctx.user['name'], '退出登录', '')
    return {'ok': True}


@route('POST', '/api/v1/auth/change-password')
def change_password(ctx):
    old = ctx.body.get('oldPassword') or ''
    new = ctx.body.get('newPassword') or ''
    user = db.one('SELECT * FROM users WHERE id = ?', (ctx.user['id'],))
    if not security.verify_password(old, user['password']):
        raise ApiError(40103, '原密码不正确')
    passed, msg = security.password_strength(new)
    if not passed:
        raise ApiError(40001, msg)
    if len(new) < 6:
        raise ApiError(40001, '新密码至少 6 位')
    db.execute('UPDATE users SET password = ? WHERE id = ?',
               (security.hash_password(new), user['id']))
    db.execute('DELETE FROM sessions WHERE user_id = ?', (user['id'],))
    _audit(user['name'], '修改密码', '已踢出其他会话')
    return {'ok': True, 'relogin': True}


@route('GET', '/api/v1/me')
def me(ctx):
    user = ctx.user
    payload = user_payload(user)
    store = None
    if user['store_code']:
        store = db.one('SELECT code,name FROM stores WHERE code = ?', (user['store_code'],))
    payload['store'] = store
    payload['supplierCode'] = user['supplier_code']
    return payload
