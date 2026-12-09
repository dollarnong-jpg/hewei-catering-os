""" 人事排班 请求/响应 Schema """
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Any, Optional


class EmployeeCreate(BaseModel):
    payload: dict[str, Any] = Field(default_factory=dict)


class EmployeeUpdate(BaseModel):
    payload: dict[str, Any] = Field(default_factory=dict)


class EmployeeResponse(BaseModel):
    id: int
    tenant_id: int
    extra: dict[str, Any] = Field(default_factory=dict)
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
