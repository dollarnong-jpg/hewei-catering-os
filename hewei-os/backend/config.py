"""配置集中管理：全部来自环境变量，代码里不写死。

部署时只需要准备一份环境变量（或 .env），不同环境改配置不改代码。
"""
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))


def _bool(key, default=False):
    return os.environ.get(key, '1' if default else '0').strip() == '1'


def _int(key, default):
    try:
        return int(os.environ.get(key, default))
    except Exception:
        return default


# ---- 服务 ----
HOST = os.environ.get('HOST', '127.0.0.1')      # 容器内用 0.0.0.0
PORT = _int('PORT', 8080)
WORKERS_NOTE = '单进程 ThreadingHTTPServer；需要多进程请在容器层横向扩'

# ---- 数据 ----
DB_PATH = os.environ.get('DB_PATH', os.path.join(BASE_DIR, 'app.db'))

# 数据库驱动：sqlite（默认）| postgres
DB_DRIVER = os.environ.get('DB_DRIVER', 'sqlite').strip().lower()
DATABASE_URL = os.environ.get('DATABASE_URL', 'postgresql://catering:catering@localhost:5432/catering')

# 初始化数据模式：demo = 全量演示数据；minimal = 只建一个管理员；none = 只建表
SEED_MODE = os.environ.get('SEED', 'demo').strip().lower()
ADMIN_PHONE = os.environ.get('ADMIN_PHONE', '13900000000')
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', '')

# ---- 安全 ----
APP_SECRET = os.environ.get('APP_SECRET', '')   # 生产必须固定，否则重启踢人
TOKEN_TTL = _int('TOKEN_TTL', 7200)             # 秒
MAX_LOGIN_FAILS = _int('MAX_LOGIN_FAILS', 5)
LOCK_SECONDS = _int('LOCK_SECONDS', 900)
ALLOW_RESET = _bool('ALLOW_RESET', True)        # 生产设 0
STRICT_PASSWORD = _bool('STRICT_PASSWORD', False)
CORS_ORIGIN = os.environ.get('CORS_ORIGIN', '*')

# ---- 日志 ----
LOG_FILE = os.environ.get('LOG_FILE', '')       # 空则输出到 stdout（容器推荐）
LOG_LEVEL = os.environ.get('LOG_LEVEL', 'INFO')
LOG_JSON = _bool('LOG_JSON', True)

# ---- 环境标识 ----
ENV = os.environ.get('APP_ENV', 'dev')          # dev / staging / prod


def snapshot():
    """启动时打印，便于确认部署配置。敏感值打码。"""
    return {
        'env': ENV,
        'host': HOST,
        'port': PORT,
        'db': DATABASE_URL if DB_DRIVER == 'postgres' else DB_PATH,
        'driver': DB_DRIVER,
        'seed': SEED_MODE,
        'tokenTtl': TOKEN_TTL,
        'allowReset': ALLOW_RESET,
        'strictPassword': STRICT_PASSWORD,
        'cors': CORS_ORIGIN,
        'logFile': LOG_FILE or 'stdout',
        'secretSet': bool(APP_SECRET),
    }
