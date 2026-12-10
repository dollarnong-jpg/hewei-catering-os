"""公共工具：错误类型、响应包装、格式化。"""
import json
import time
import uuid
from decimal import Decimal


class ApiError(Exception):
    """业务异常。code 对应《接口清单》第 10 章。"""

    def __init__(self, code, message, data=None, http=200):
        super().__init__(message)
        self.code = code
        self.message = message
        self.data = data
        self.http = http


def ok(data=None, message='ok'):
    return {
        'code': 0,
        'message': message,
        'data': data if data is not None else {},
        'traceId': uuid.uuid4().hex[:10],
    }


def fail(code, message, data=None):
    return {
        'code': code,
        'message': message,
        'data': data if data is not None else {},
        'traceId': uuid.uuid4().hex[:10],
    }


def now_str():
    return time.strftime('%Y-%m-%d %H:%M:%S')


def today_str():
    return time.strftime('%Y-%m-%d')


def money(v):
    """金额统一两位小数字符串。"""
    return str(Decimal(str(v)).quantize(Decimal('0.01')))


def qty(v):
    """数量统一四位小数字符串。"""
    return str(Decimal(str(v)).quantize(Decimal('0.0001')))


def page_of(items, page, size):
    total = len(items)
    start = (page - 1) * size
    return {
        'list': items[start:start + size],
        'page': page,
        'size': size,
        'total': total,
    }


def parse_json(raw):
    if not raw:
        return {}
    try:
        return json.loads(raw.decode('utf-8'))
    except Exception:
        raise ApiError(40001, '请求体不是合法 JSON')


def camelize(row):
    """snake_case 字典键转 camelCase，供接口直接返回。"""
    out = {}
    for k, v in row.items():
        parts = k.split('_')
        key = parts[0] + ''.join(p[:1].upper() + p[1:] for p in parts[1:])
        out[key] = v
    return out


def camel_list(rows):
    return [camelize(r) for r in rows]
