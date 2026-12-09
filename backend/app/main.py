""" CateringCloud 后端入口 """
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.common.exceptions import BizError

# 路由注册
from app.modules.auth.router import router as auth_router
from app.modules.tenant.router import router as tenant_router
from app.modules.store.router import router as store_router
from app.modules.catalog.router import router as catalog_router
from app.modules.order.router import router as order_router
from app.modules.member.router import router as member_router
from app.modules.marketing.router import router as marketing_router
from app.modules.inventory.router import router as inventory_router
from app.modules.procurement.router import router as procurement_router
from app.modules.bom.router import router as bom_router
from app.modules.hr.router import router as hr_router
from app.modules.ops.router import router as ops_router
from app.modules.finance.router import router as finance_router
from app.modules.connector.router import router as connector_router
from app.modules.ai.router import router as ai_router
from app.modules.system.router import router as system_router

app = FastAPI(
    title=settings.APP_NAME,
    description="餐饮一体化 SaaS 后端骨架 (FastAPI + PostgreSQL)",
    version="1.0.0",
    docs_url="/docs",
    openapi_url="/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(BizError)
async def biz_error_handler(_: Request, exc: BizError):
    return JSONResponse(status_code=exc.status_code, content={"code": exc.status_code, "message": exc.detail, "data": None})


@app.get("/health")
async def health():
    return {"code": 0, "message": "ok", "data": {"status": "up", "env": settings.APP_ENV}}


API = settings.API_PREFIX
app.include_router(auth_router, prefix=API)
app.include_router(tenant_router, prefix=API)
app.include_router(store_router, prefix=API)
app.include_router(catalog_router, prefix=API)
app.include_router(order_router, prefix=API)
app.include_router(member_router, prefix=API)
app.include_router(marketing_router, prefix=API)
app.include_router(inventory_router, prefix=API)
app.include_router(procurement_router, prefix=API)
app.include_router(bom_router, prefix=API)
app.include_router(hr_router, prefix=API)
app.include_router(ops_router, prefix=API)
app.include_router(finance_router, prefix=API)
app.include_router(connector_router, prefix=API)
app.include_router(ai_router, prefix=API)
app.include_router(system_router, prefix=API)
