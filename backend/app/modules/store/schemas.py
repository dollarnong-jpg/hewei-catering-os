""" 门店组织 请求/响应 Schema """
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Any, Optional


class StoreCreate(BaseModel):
    payload: dict[str, Any] = Field(default_factory=dict)


class StoreUpdate(BaseModel):
    payload: dict[str, Any] = Field(default_factory=dict)


class StoreResponse(BaseModel):
    id: int
    tenant_id: int
    extra: dict[str, Any] = Field(default_factory=dict)
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
