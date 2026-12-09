""" 租户管理 请求/响应 Schema """
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Any, Optional


class TenantCreate(BaseModel):
    payload: dict[str, Any] = Field(default_factory=dict)


class TenantUpdate(BaseModel):
    payload: dict[str, Any] = Field(default_factory=dict)


class TenantResponse(BaseModel):
    id: int
    tenant_id: int
    extra: dict[str, Any] = Field(default_factory=dict)
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
