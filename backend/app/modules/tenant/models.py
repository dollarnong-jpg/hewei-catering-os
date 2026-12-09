""" 租户管理 数据模型 (平台根表, 无 tenant_id) """
from sqlalchemy import BigInteger, String, Date, Integer
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, TimestampMixin, SoftDeleteMixin


class Tenant(Base, TimestampMixin, SoftDeleteMixin):
    __tablename__ = "tenants"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    contact_name: Mapped[str | None] = mapped_column(String(60), nullable=True)
    contact_phone: Mapped[str | None] = mapped_column(String(30), nullable=True)
    plan_code: Mapped[str] = mapped_column(String(30), default="single")
    status: Mapped[str] = mapped_column(String(20), default="active")
    started_at: Mapped[object | None] = mapped_column(Date, nullable=True)
    expired_at: Mapped[object | None] = mapped_column(Date, nullable=True)
    quota_stores: Mapped[int] = mapped_column(Integer, default=1)
    quota_options: Mapped[dict] = mapped_column(JSONB, default=dict)
    config: Mapped[dict] = mapped_column(JSONB, default=dict)
