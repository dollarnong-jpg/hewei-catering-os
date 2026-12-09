""" 采购管理 路由 (骨架 RESTful) """
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.db import get_db
from app.core.deps import get_current_user, CurrentUser
from app.common.response import ok, page
from app.common.pagination import PageParams
from app.modules.procurement.service import ProcurementService

router = APIRouter(prefix="/procurement", tags=["采购管理"])


@router.get("")
async def list_procurement(
    page: PageParams = Depends(),
    db: AsyncSession = Depends(get_db),
    user: CurrentUser = Depends(get_current_user),
):
    svc = ProcurementService(db)
    rows, total = await svc.list(user.tenant_id, page)
    return ok(page(rows, total, page.page, page.size))


@router.get("/{pk}")
async def get_procurement(pk: int, db: AsyncSession = Depends(get_db), user: CurrentUser = Depends(get_current_user)):
    return ok(await ProcurementService(db).get(user.tenant_id, pk))


@router.post("")
async def create_procurement(payload: dict, db: AsyncSession = Depends(get_db), user: CurrentUser = Depends(get_current_user)):
    return ok(await ProcurementService(db).create(user.tenant_id, payload))


@router.put("/{pk}")
async def update_procurement(pk: int, payload: dict, db: AsyncSession = Depends(get_db), user: CurrentUser = Depends(get_current_user)):
    return ok(await ProcurementService(db).update(user.tenant_id, pk, payload))


@router.delete("/{pk}")
async def delete_procurement(pk: int, db: AsyncSession = Depends(get_db), user: CurrentUser = Depends(get_current_user)):
    return ok(await ProcurementService(db).delete(user.tenant_id, pk))
