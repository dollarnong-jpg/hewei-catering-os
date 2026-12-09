from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.db import get_db
from app.core.security import decode_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_PREFIX}/auth/login")


class CurrentUser:
    def __init__(self, user_id: int, tenant_id: int, store_id: int | None, scope: str):
        self.user_id = user_id
        self.tenant_id = tenant_id
        self.store_id = store_id
        self.scope = scope


async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db),
) -> CurrentUser:
    cred_exc = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="登录已失效，请重新登录",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = decode_token(token)
        if payload.get("type") != "access":
            raise cred_exc
        user_id = int(payload["sub"])
        tenant_id = int(payload.get("tenant_id", 0))
        store_id = payload.get("store_id")
        scope = payload.get("scope", "store")
    except Exception:
        raise cred_exc
    return CurrentUser(user_id=user_id, tenant_id=tenant_id, store_id=store_id, scope=scope)


async def get_db_session(db: AsyncSession = Depends(get_db)) -> AsyncSession:
    return db
