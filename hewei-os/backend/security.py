"""安全基础设施：密码哈希、令牌、角色策略、数据范围。

设计取舍：
- 密码用 PBKDF2-HMAC-SHA256（标准库），每用户独立盐，不落明文。
- 令牌是随机串 + 数据库会话，可撤销；过期在每次请求时校验。
- 权限按「路径前缀 → 允许角色」集中配置，避免 150 个路由各写一遍。
- 数据范围在中间件强制：店长只能看自己的店，不看前端传了什么。
"""
import hashlib
import hmac
import os
import secrets
import time

import config

# 生产环境用 APP_SECRET 固定；未设置时每次启动随机（重启会踢掉所有会话）
SECRET = config.APP_SECRET or secrets.token_hex(32)
PBKDF2_ITER = 120000

# 登录失败锁定（可环境变量覆盖）
MAX_FAILS = config.MAX_LOGIN_FAILS
LOCK_SECONDS = config.LOCK_SECONDS

# 允许的角色
ROLES = ('HQ_ADMIN', 'REGION_MANAGER', 'PURCHASER', 'MERCHANDISER', 'FINANCE',
         'STORE_MANAGER', 'SRM_USER', 'FACTORY_MANAGER')

HQ_ROLES = ('HQ_ADMIN', 'REGION_MANAGER', 'PURCHASER', 'MERCHANDISER', 'FINANCE')

# 总部页面权限：路径前缀 → 权限码
PATH_PERMISSIONS = (
    ('/api/v1/hq/dashboard', 'dash'),
    ('/api/v1/hq/stores', 'store'),
    ('/api/v1/hq/revenue', 'revenue'),
    ('/api/v1/hq/inspections', 'ops'),
    ('/api/v1/hq/cleaning', 'ops'),
    ('/api/v1/hq/schedules', 'ops'),
    ('/api/v1/hq/attendance', 'ops'),
    ('/api/v1/hq/dishes', 'product'),
    ('/api/v1/hq/boms', 'bom'),
    ('/api/v1/hq/plans', 'purchase'),
    ('/api/v1/hq/dispatch-board', 'purchase'),
    ('/api/v1/hq/orders', 'purchase'),
    ('/api/v1/hq/suppliers', 'supplier'),
    ('/api/v1/hq/recons', 'recon'),
    ('/api/v1/hq/inventory', 'inventory'),
    ('/api/v1/hq/stocktakes', 'stocktake'),
    ('/api/v1/hq/transfers', 'transfer'),
    ('/api/v1/hq/expenses', 'expense'),
    ('/api/v1/hq/finance', 'finance'),
    ('/api/v1/hq/vouchers', 'voucher'),
    ('/api/v1/hq/staff', 'staff'),
    ('/api/v1/hq/contracts', 'contract'),
    ('/api/v1/hq/payroll', 'payroll'),
    ('/api/v1/hq/docs', 'doc'),
    ('/api/v1/hq/quizzes', 'quiz'),
    ('/api/v1/hq/exams', 'exam'),
    ('/api/v1/hq/members', 'member'),
    ('/api/v1/hq/campaigns', 'campaign'),
    ('/api/v1/hq/margin', 'margin'),
    ('/api/v1/hq/daily', 'daily'),
    ('/api/v1/hq/reports', 'report'),
    ('/api/v1/hq/params', 'setting'),
    ('/api/v1/hq/roles', 'role'),
    ('/api/v1/hq/approvals', 'approval'),
    ('/api/v1/hq/logs', 'log'),
)

# 岗位 → 权限码
ROLE_PERMS = {
    'HQ_ADMIN': {'*'},
    'REGION_MANAGER': {'dash', 'store', 'revenue', 'ops', 'purchase', 'supplier',
                       'recon', 'inventory', 'stocktake', 'transfer', 'expense',
                       'margin', 'daily', 'report', 'approval', 'log'},
    'PURCHASER': {'dash', 'purchase', 'supplier', 'recon', 'inventory',
                  'stocktake', 'transfer', 'product', 'report'},
    'MERCHANDISER': {'dash', 'product', 'bom', 'margin', 'report'},
    'FINANCE': {'dash', 'expense', 'finance', 'voucher', 'recon', 'payroll',
                'margin', 'daily', 'report'},
}


def perm_for(path):
    for prefix, perm in PATH_PERMISSIONS:
        if path.startswith(prefix):
            return perm
    return None


def perms_of(role):
    perms = ROLE_PERMS.get(role)
    if perms is None:
        return []
    if '*' in perms:
        return ['*']
    return sorted(perms)

# 公开接口（无需登录）
PUBLIC_PATHS = {
    '/api/v1/auth/wx-login',
    '/api/v1/auth/login',
    '/api/v1/auth/refresh',
    '/api/v1/_dev/reset',
}

# 所有登录用户都能访问
COMMON_PREFIXES = (
    '/api/v1/me',
    '/api/v1/auth/',
    '/api/v1/dict/',
    '/api/v1/messages',
    '/api/v1/stores/options',
    '/api/v1/weather',
    '/api/v1/demo-state',
)

# 端 → 允许的角色
ENDPOINT_POLICY = (
    ('/api/v1/_dev/', ('HQ_ADMIN',)),
    ('/api/v1/hq/', ('HQ_ADMIN',)),
    ('/api/v1/store/', ('STORE_MANAGER', 'HQ_ADMIN')),
    ('/api/v1/srm/', ('SRM_USER',)),
    ('/api/v1/factory/', ('FACTORY_MANAGER',)),
)


def hash_password(password, salt=None):
    salt = salt or secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt.encode('utf-8'), PBKDF2_ITER)
    return 'pbkdf2$%d$%s$%s' % (PBKDF2_ITER, salt, dk.hex())


def verify_password(password, stored):
    if not stored:
        return False
    try:
        algo, iterations, salt, digest = stored.split('$')
        if algo != 'pbkdf2':
            return False
        dk = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'),
                                 salt.encode('utf-8'), int(iterations))
        return hmac.compare_digest(dk.hex(), digest)
    except Exception:
        return False


def new_token():
    return secrets.token_hex(32)


def password_strength(password):
    """返回 (是否通过, 提示)。生产开启 STRICT_PASSWORD=1 后强制强度。"""
    if not config.STRICT_PASSWORD:
        return True, ''
    if len(password) < 8:
        return False, '密码至少 8 位'
    if password.isdigit():
        return False, '密码不能是纯数字'
    return True, ''


def allowed_routes(role, path):
    """判断角色能否访问该路径。"""
    if path in PUBLIC_PATHS:
        return True
    if any(path.startswith(p) for p in COMMON_PREFIXES):
        return True
    for prefix, roles in ENDPOINT_POLICY:
        if path.startswith(prefix):
            if prefix == '/api/v1/hq/':
                if role not in HQ_ROLES:
                    return False
                perm = perm_for(path)
                if perm is None:
                    return role == 'HQ_ADMIN'
                perms = ROLE_PERMS.get(role) or set()
                return '*' in perms or perm in perms
            return role in roles
    # 未匹配到策略的路径默认拒绝，避免新接口裸奔
    return False


def is_public(path):
    return path in PUBLIC_PATHS


def now():
    return time.time()


def fmt_expires(seconds):
    return time.strftime('%Y-%m-%d %H:%M:%S', time.localtime(time.time() + seconds))


def loopback(addr):
    return addr in ('127.0.0.1', '::1', '::ffff:127.0.0.1')
