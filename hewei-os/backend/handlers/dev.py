"""演示辅助接口：重置数据。生产环境请用 ALLOW_RESET=0 关闭。"""
import os

import db
import security
from router import route
from common import ApiError


@route('POST', '/api/v1/_dev/reset', auth=False)
def reset(ctx):
    if os.environ.get('ALLOW_RESET', '1') != '1':
        raise ApiError(40301, '当前环境已禁用数据重置')
    if not security.loopback(ctx.ip):
        raise ApiError(40301, '数据重置仅允许本机调用')
    db.reset()
    return {'ok': True, 'message': '演示数据已重置'}
