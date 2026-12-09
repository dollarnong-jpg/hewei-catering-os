""" 鉴权服务: 校验账号、签发令牌 """
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.common.exceptions import BizError, forbidden
from app.core.security import (
    verify_password,
    create_access_token,
    create_refresh_token,
    decode_token,
)
from app.modules.auth.models import User
from app.modules.auth.schemas import LoginResponse, UserInfo


class AuthService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def _get_by_username(self, username: str) -> User | None:
        stmt = select(User).where(User.username == username, User.is_deleted == False)
        return await self.db.scalar(stmt)

    @staticmethod
    def _to_info(u: User) -> UserInfo:
        return UserInfo(
            id=u.id, tenant_id=u.tenant_id, store_id=u.store_id,
            username=u.username, nickname=u.nickname, avatar=u.avatar, phone=u.phone,
        )

    async def login(self, username: str, password: str) -> LoginResponse:
        user = await self._get_by_username(username)
        if not user or not verify_password(password, user.password_hash):
            raise BizError("用户名或密码错误", 401)
        if user.status != "active":
            raise forbidden("账号已停用")

        extra = {"tenant_id": user.tenant_id, "store_id": user.store_id, "scope": "store"}
        access = create_access_token(user.id, extra)
        refresh = create_refresh_token(user.id)
        return LoginResponse(access_token=access, refresh_token=refresh, user=self._to_info(user))

    async def refresh(self, refresh_token: str) -> dict:
        try:
            payload = decode_token(refresh_token)
            if payload.get("type") != "refresh":
                raise BizError("令牌类型无效", 401)
            user_id = int(payload["sub"])
        except BizError:
            raise
        except Exception:
            raise BizError("刷新令牌无效或已过期", 401)
        access = create_access_token(user_id, {"scope": "store"})
        return {"access_token": access, "token_type": "Bearer"}

    async def me(self, user_id: int) -> UserInfo:
        stmt = select(User).where(User.id == user_id, User.is_deleted == False)
        user = await self.db.scalar(stmt)
        if not user:
            raise BizError("用户不存在", 404)
        return self._to_info(user)
