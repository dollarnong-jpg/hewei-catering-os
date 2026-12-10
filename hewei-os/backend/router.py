"""路由注册表与鉴权辅助。

单独成模块，避免 python3 app.py 时 __main__ 与 app 两个模块实例
各自持有 ROUTES 导致路由注册丢失。
"""
import re

import security

ROUTES = []


def route(method, pattern, auth=True):
    def deco(fn):
        ROUTES.append((method.upper(), re.compile('^' + pattern + '$'), fn, auth))
        return fn
    return deco


def user_payload(user):
    scope = {'type': 'ALL', 'ids': []}
    if user['role'] == 'STORE_MANAGER':
        scope = {'type': 'STORE', 'ids': [user['store_code']]}
    elif user['role'] == 'SRM_USER':
        scope = {'type': 'SUPPLIER', 'ids': [user['supplier_code']]}
    elif user['role'] == 'FACTORY_MANAGER':
        scope = {'type': 'FACTORY', 'ids': ['F001']}
    return {
        'id': str(user['id']),
        'name': user['name'],
        'role': user['role'],
        'scope': scope,
        'permissions': security.perms_of(user['role']),
    }
