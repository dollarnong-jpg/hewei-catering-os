""" 鉴权路由 """
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.db import get_db
from app.core.deps import get_current_user, CurrentUser
from app.common.response import ok
from app.modules.auth.schemas import LoginRequest, RefreshRequest
from app.modules.auth.service import AuthService

router = APIRouter(prefix="/auth", tags=["鉴权"])


@router.post("/login")
async def login(body: LoginRequest, db: AsyncSession = Depends(get_db)):
    return ok(await AuthService(db).login(body.username, body.password))


@router.post("/refresh")
async def refresh(body: RefreshRequest, db: AsyncSession = Depends(get_db)):
    return ok(await AuthService(db).refresh(body.refresh_token))


@router.get("/me")
async def me(db: AsyncSession = Depends(get_db), user: CurrentUser = Depends(get_current_user)):
    return ok(await AuthService(db).me(user.user_id))
