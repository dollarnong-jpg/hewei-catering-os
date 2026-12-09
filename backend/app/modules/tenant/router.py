""" 租户管理 路由 (骨架 RESTful) """
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.db import get_db
from app.core.deps import get_current_user, CurrentUser
from app.common.response import ok, page
from app.common.pagination import PageParams
from app.modules.tenant.service import TenantService

router = APIRouter(prefix="/tenants", tags=["租户管理"])


@router.get("")
async def list_tenant(
    page: PageParams = Depends(),
    db: AsyncSession = Depends(get_db),
    user: CurrentUser = Depends(get_current_user),
):
    svc = TenantService(db)
    rows, total = await svc.list(user.tenant_id, page)
    return ok(page(rows, total, page.page, page.size))


@router.get("/{pk}")
async def get_tenant(pk: int, db: AsyncSession = Depends(get_db), user: CurrentUser = Depends(get_current_user)):
    return ok(await TenantService(db).get(user.tenant_id, pk))


@router.post("")
async def create_tenant(payload: dict, db: AsyncSession = Depends(get_db), user: CurrentUser = Depends(get_current_user)):
    return ok(await TenantService(db).create(user.tenant_id, payload))


@router.put("/{pk}")
async def update_tenant(pk: int, payload: dict, db: AsyncSession = Depends(get_db), user: CurrentUser = Depends(get_current_user)):
    return ok(await TenantService(db).update(user.tenant_id, pk, payload))


@router.delete("/{pk}")
async def delete_tenant(pk: int, db: AsyncSession = Depends(get_db), user: CurrentUser = Depends(get_current_user)):
    return ok(await TenantService(db).delete(user.tenant_id, pk))
