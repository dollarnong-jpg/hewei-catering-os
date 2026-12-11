"""极简 HTTP 服务：路由、鉴权、权限、数据范围、结构化日志、健康检查。

启动：
    python3 app.py                 # 默认 127.0.0.1:8080
    HOST=0.0.0.0 PORT=8080 python3 app.py
配置项见 config.py，全部来自环境变量。
"""
import json
import logging
import signal
import socket
import sys
import time
import traceback
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from logging.handlers import RotatingFileHandler
from urllib.parse import urlparse, parse_qs, unquote

import config
import db
import security
from common import ApiError, ok, fail, parse_json, now_str
from router import ROUTES, user_payload

log = logging.getLogger('api')
access = logging.getLogger('access')


def setup_logging():
    level = getattr(logging, config.LOG_LEVEL.upper(), logging.INFO)
    if config.LOG_FILE:
        handler = RotatingFileHandler(config.LOG_FILE, maxBytes=10 * 1024 * 1024,
                                      backupCount=5, encoding='utf-8')
    else:
        handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(logging.Formatter('%(message)s'))
    logging.basicConfig(level=level, handlers=[handler], force=True)


class Ctx:
    def __init__(self, method, path, query, body, user, params, ip='', token=''):
        self.method = method
        self.path = path
        self.query = query
        self.body = body
        self.user = user
        self.params = params
        self.ip = ip
        self.token = token

    def q(self, key, default=None):
        v = self.query.get(key)
        return v[0] if v else default

    def qi(self, key, default):
        try:
            return int(self.q(key, default))
        except Exception:
            return default


def current_user(token):
    if not token:
        return None
    rows = db.query(
        'SELECT u.id, u.name, u.phone, u.role, u.store_code, u.supplier_code, s.expires_at '
        'FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?', (token,))
    if not rows:
        return None
    row = rows[0]
    if not row['expires_at'] or row['expires_at'] <= time.strftime('%Y-%m-%d %H:%M:%S'):
        db.execute('DELETE FROM sessions WHERE token = ?', (token,))
        return None
    return row


def audit(who, action, target, ip):
    try:
        db.execute('INSERT INTO logs (ts,who,action,target,ip) VALUES (?,?,?,?,?)',
                   (now_str(), who, action, target, ip))
    except Exception:
        pass


class Handler(BaseHTTPRequestHandler):
    server_version = 'CateringAPI/1.2'
    protocol_version = 'HTTP/1.1'

    def log_message(self, fmt, *args):
        pass  # 访问日志自己写，避免默认格式混杂

    def _send(self, status, payload):
        raw = json.dumps(payload, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(raw)))
        self.send_header('Access-Control-Allow-Origin', config.CORS_ORIGIN)
        self.send_header('Access-Control-Allow-Headers',
                         'Authorization, Content-Type, Idempotency-Key, X-Request-Id')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.end_headers()
        self.wfile.write(raw)
        self._access_log(status, payload)

    def _access_log(self, status, payload):
        if getattr(self, 'path', '') in ('/health', '/ready'):
            return
        entry = {
            'ts': now_str(),
            'method': getattr(self, 'command', ''),
            'path': getattr(self, 'path', ''),
            'status': status,
            'code': (payload or {}).get('code'),
            'ms': int((time.time() - getattr(self, '_t0', time.time())) * 1000),
            'ip': self.client_address[0],
            'traceId': (payload or {}).get('traceId'),
        }
        if config.LOG_JSON:
            access.info(json.dumps(entry, ensure_ascii=False))
        else:
            access.info('%(method)s %(path)s %(status)s %(code)s %(ms)sms %(ip)s' % entry)

    def do_OPTIONS(self):
        # 204 不能带包体，否则部分反代（Codespaces 隧道）会返回 500
        self._t0 = time.time()
        self.send_response(204)
        self.send_header('Access-Control-Allow-Origin', config.CORS_ORIGIN)
        self.send_header('Access-Control-Allow-Headers',
                         'Authorization, Content-Type, Idempotency-Key, X-Request-Id')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Max-Age', '86400')
        self.send_header('Content-Length', '0')
        self.end_headers()

    def do_GET(self):
        self._dispatch('GET')

    def do_POST(self):
        self._dispatch('POST')

    def do_PUT(self):
        self._dispatch('PUT')

    def do_DELETE(self):
        self._dispatch('DELETE')

    def _scope_guard(self, user, path, query):
        if not user:
            return query
        role = user['role']
        if role == 'STORE_MANAGER' and path.startswith('/api/v1/store/'):
            if 'storeCode' in query:
                query = dict(query)
                query.pop('storeCode', None)
        if role == 'STORE_MANAGER' and 'storeCode' in query:
            requested = query['storeCode'][0]
            if requested and requested != user['store_code']:
                raise ApiError(40301, '无权访问其他门店的数据')
        if role == 'SRM_USER' and 'supplierCode' in query:
            requested = query['supplierCode'][0]
            if requested and requested != user['supplier_code']:
                raise ApiError(40301, '无权访问其他供应商的数据')
        return query

    def _dispatch(self, method):
        self._t0 = time.time()
        parsed = urlparse(self.path)
        path = unquote(parsed.path)
        query = parse_qs(parsed.query)
        ip = self.client_address[0]

        if path == '/health':
            return self._send(200, ok({'status': 'up', 'time': now_str(), 'env': config.ENV}))

        if path == '/ready':
            try:
                db.query('SELECT 1')
                n = db.query('SELECT COUNT(*) AS c FROM stores')[0]['c']
                return self._send(200, ok({'status': 'ready', 'stores': n}))
            except Exception as e:
                return self._send(200, fail(50000, '数据库未就绪：%s' % e))

        length = int(self.headers.get('Content-Length') or 0)
        raw = self.rfile.read(length) if length else b''
        try:
            body = parse_json(raw)
        except ApiError as e:
            return self._send(200, fail(e.code, e.message))

        token = ''
        auth_header = self.headers.get('Authorization') or ''
        if auth_header.startswith('Bearer '):
            token = auth_header[7:].strip()
        user = current_user(token)

        route_hit = None
        method_mismatch = False
        for m, regex, fn, need_auth in ROUTES:
            hit = regex.match(path)
            if not hit:
                continue
            if m == method:
                route_hit = (fn, need_auth, hit.groupdict())
                break
            method_mismatch = True

        if not route_hit:
            if method_mismatch:
                return self._send(405, fail(40501, '方法不允许'))
            return self._send(404, fail(40401, '接口不存在：' + path))

        fn, need_auth, params = route_hit

        if not security.is_public(path):
            if not user:
                return self._send(200, fail(40101, '未登录或登录已过期'))
            if not security.allowed_routes(user['role'], path):
                audit(user['name'], '越权访问被拒', path, ip)
                return self._send(200, fail(40301, '当前角色无权访问该接口'))
            try:
                query = self._scope_guard(user, path, query)
            except ApiError as e:
                return self._send(200, fail(e.code, e.message))

        if need_auth and not user:
            return self._send(200, fail(40101, '未登录或登录已过期'))

        ctx = Ctx(method, path, query, body, user, params, ip, token)
        try:
            data = fn(ctx)
            return self._send(200, ok(data))
        except ApiError as e:
            return self._send(e.http, fail(e.code, e.message, e.data))
        except Exception:
            log.error('unhandled error on %s\n%s', path, traceback.format_exc())
            return self._send(500, fail(50000, '服务异常'))


class Server(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True
    # socketserver 默认 backlog 只有 5，并发一高就会 connection reset
    request_queue_size = 256


def main():
    # 兼容 python3 app.py 8099 的写法；也支持 PORT 环境变量
    if len(sys.argv) > 1 and sys.argv[1].isdigit():
        config.PORT = int(sys.argv[1])

    setup_logging()
    db.init()
    import handlers  # noqa: F401  注册路由

    if not config.APP_SECRET:
        log.warning('APP_SECRET 未设置，使用随机密钥；重启后所有会话失效')
    if config.ENV == 'prod' and config.ALLOW_RESET:
        log.warning('生产环境仍开启 /_dev/reset，建议设置 ALLOW_RESET=0')

    srv = Server((config.HOST, config.PORT), Handler)

    def shutdown(signum, frame):
        log.info('收到信号 %s，正在停止', signum)
        srv.shutdown()

    signal.signal(signal.SIGTERM, shutdown)
    signal.signal(signal.SIGINT, shutdown)

    print('=' * 66)
    print(' 餐饮 SaaS API 已启动')
    print(' 环境     %s' % config.ENV)
    print(' 监听     %s:%d' % (config.HOST, config.PORT))
    if config.HOST == '0.0.0.0':
        try:
            s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            s.connect(('8.8.8.8', 80))
            ip = s.getsockname()[0]
            s.close()
        except Exception:
            ip = '<本机IP>'
        print(' 局域网   http://%s:%d' % (ip, config.PORT))
    print(' 健康检查 /health   就绪检查 /ready')
    print(' 数据库   %s' % config.DB_PATH)
    print(' 初始数据 %s' % config.SEED_MODE)
    print(' 重置接口 %s' % ('开启' if config.ALLOW_RESET else '关闭'))
    if getattr(db, 'BOOTSTRAP', {}).get('admin'):
        phone, pwd = db.BOOTSTRAP['admin']
        print(' 初始账号 %s / %s  ← 首次登录后请立即改密码' % (phone, pwd))
    print('=' * 66)
    sys.stdout.flush()

    try:
        srv.serve_forever()
    finally:
        srv.server_close()
        log.info('服务已停止')


if __name__ == '__main__':
    main()
