"""路由注册入口：导入各业务模块即可绑定路由。"""
from handlers import auth, pub, store, hq, srm, factory, dev  # noqa: F401
from handlers import store_extra, hq_extra, srm_extra, factory_extra  # noqa: F401
