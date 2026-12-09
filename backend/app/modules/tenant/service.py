""" 租户管理 业务服务层 (平台超管视角; tenant_id 入参保留兼容路由, 不做过滤) """
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.common.pagination import PageParams
from app.common.exceptions import not_found
from app.modules.tenant.models import Tenant


class TenantService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.model = Tenant

    async def _get(self, pk: int):
        row = await self.db.scalar(
            select(self.model).where(self.model.id == pk, self.model.is_deleted == False)
        )
        if not row:
            raise not_found()
        return row

    async def list(self, tenant_id: int, page: PageParams, **filters):
        stmt = select(self.model).where(self.model.is_deleted == False)
        total = await self.db.scalar(select(func.count()).select_from(stmt.subquery()))
        rows = await self.db.scalars(stmt.offset(page.offset).limit(page.limit))
        return list(rows), total

    async def get(self, tenant_id: int, pk: int):
        return await self._get(pk)

    async def create(self, tenant_id: int, payload: dict):
        row = self.model(**payload)
        self.db.add(row)
        await self.db.flush()
        await self.db.refresh(row)
        return row

    async def update(self, tenant_id: int, pk: int, payload: dict):
        row = await self._get(pk)
        for k, v in payload.items():
            setattr(row, k, v)
        await self.db.flush()
        return row

    async def delete(self, tenant_id: int, pk: int):
        row = await self._get(pk)
        row.is_deleted = True
        await self.db.flush()
        return True
