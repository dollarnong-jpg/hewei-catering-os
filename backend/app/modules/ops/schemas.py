""" 营运巡检 请求/响应 Schema """
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Any, Optional


class InspectionTaskCreate(BaseModel):
    payload: dict[str, Any] = Field(default_factory=dict)


class InspectionTaskUpdate(BaseModel):
    payload: dict[str, Any] = Field(default_factory=dict)


class InspectionTaskResponse(BaseModel):
    id: int
    tenant_id: int
    extra: dict[str, Any] = Field(default_factory=dict)
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
