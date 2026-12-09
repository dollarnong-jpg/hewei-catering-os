""" 第三方连接器 请求/响应 Schema """
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Any, Optional


class ConnectorCreate(BaseModel):
    payload: dict[str, Any] = Field(default_factory=dict)


class ConnectorUpdate(BaseModel):
    payload: dict[str, Any] = Field(default_factory=dict)


class ConnectorResponse(BaseModel):
    id: int
    tenant_id: int
    extra: dict[str, Any] = Field(default_factory=dict)
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
