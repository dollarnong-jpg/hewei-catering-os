""" 采购管理 业务服务层 (骨架 CRUD) """
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.common.pagination import PageParams
from app.common.exceptions import not_found
from app.modules.procurement.models import PurchasePlan, PurchaseOrder, PurchaseInquiry, PurchaseQuote, PricePlan, PurchaseReconciliation


class ProcurementService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.model = PurchasePlan

    async def _get_owned(self, tenant_id: int, pk: int):
        stmt = select(self.model).where(
            self.model.id == pk,
            self.model.tenant_id == tenant_id,
            getattr(self.model, "is_deleted", False) == False,
        )
        row = await self.db.scalar(stmt)
        if not row:
            raise not_found()
        return row

    async def list(self, tenant_id: int, page: PageParams, **filters):
        stmt = select(self.model).where(
            self.model.tenant_id == tenant_id,
            getattr(self.model, "is_deleted", False) == False,
        )
        total = await self.db.scalar(select(func.count()).select_from(stmt.subquery()))
        rows = await self.db.scalars(stmt.offset(page.offset).limit(page.limit))
        return list(rows), total

    async def get(self, tenant_id: int, pk: int):
        return await self._get_owned(tenant_id, pk)

    async def create(self, tenant_id: int, payload: dict):
        row = self.model(tenant_id=tenant_id, **payload)
        self.db.add(row)
        await self.db.flush()
        await self.db.refresh(row)
        return row

    async def update(self, tenant_id: int, pk: int, payload: dict):
        row = await self._get_owned(tenant_id, pk)
        for k, v in payload.items():
            setattr(row, k, v)
        await self.db.flush()
        return row

    async def delete(self, tenant_id: int, pk: int):
        row = await self._get_owned(tenant_id, pk)
        if hasattr(row, "is_deleted"):
            row.is_deleted = True
        await self.db.flush()
        return True
