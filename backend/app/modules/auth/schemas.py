""" 鉴权请求/响应 Schema """
from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    username: str
    password: str


class RefreshRequest(BaseModel):
    refresh_token: str


class UserInfo(BaseModel):
    id: int
    tenant_id: int
    store_id: int | None = None
    username: str
    nickname: str | None = None
    avatar: str | None = None
    phone: str | None = None


class LoginResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "Bearer"
    user: UserInfo
