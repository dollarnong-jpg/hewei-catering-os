""" 系统配置 数据模型 (骨架: 业务字段按 sql/schema.sql 补齐) """
from app.models.base import BaseModel
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy import BigInteger, String, Numeric, Text, DateTime, Boolean, Integer
from sqlalchemy.dialects.postgresql import JSONB


class Notification(BaseModel):
    __tablename__ = "notifications"
    # TODO: 依据 schema.sql 补充业务字段, 示例:
    # name: Mapped[str] = mapped_column(String(120), nullable=False)
    # status: Mapped[str] = mapped_column(String(20), default="active")


class File(BaseModel):
    __tablename__ = "files"
    # TODO: 依据 schema.sql 补充业务字段, 示例:
    # name: Mapped[str] = mapped_column(String(120), nullable=False)
    # status: Mapped[str] = mapped_column(String(20), default="active")


class AuditLog(BaseModel):
    __tablename__ = "audit_logs"
    # TODO: 依据 schema.sql 补充业务字段, 示例:
    # name: Mapped[str] = mapped_column(String(120), nullable=False)
    # status: Mapped[str] = mapped_column(String(20), default="active")


class SysConfig(BaseModel):
    __tablename__ = "sys_configs"
    # TODO: 依据 schema.sql 补充业务字段, 示例:
    # name: Mapped[str] = mapped_column(String(120), nullable=False)
    # status: Mapped[str] = mapped_column(String(20), default="active")

