""" 营销活动 请求/响应 Schema """
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Any, Optional


class PromotionCreate(BaseModel):
    payload: dict[str, Any] = Field(default_factory=dict)


class PromotionUpdate(BaseModel):
    payload: dict[str, Any] = Field(default_factory=dict)


class PromotionResponse(BaseModel):
    id: int
    tenant_id: int
    extra: dict[str, Any] = Field(default_factory=dict)
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
