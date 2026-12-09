""" 库存管理 数据模型 (骨架: 业务字段按 sql/schema.sql 补齐) """
from app.models.base import BaseModel
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy import BigInteger, String, Numeric, Text, DateTime, Boolean, Integer
from sqlalchemy.dialects.postgresql import JSONB


class Material(BaseModel):
    __tablename__ = "materials"
    # TODO: 依据 schema.sql 补充业务字段, 示例:
    # name: Mapped[str] = mapped_column(String(120), nullable=False)
    # status: Mapped[str] = mapped_column(String(20), default="active")


class StockAccount(BaseModel):
    __tablename__ = "stock_accounts"
    # TODO: 依据 schema.sql 补充业务字段, 示例:
    # name: Mapped[str] = mapped_column(String(120), nullable=False)
    # status: Mapped[str] = mapped_column(String(20), default="active")


class StockInBill(BaseModel):
    __tablename__ = "stock_in_bills"
    # TODO: 依据 schema.sql 补充业务字段, 示例:
    # name: Mapped[str] = mapped_column(String(120), nullable=False)
    # status: Mapped[str] = mapped_column(String(20), default="active")


class StockOutBill(BaseModel):
    __tablename__ = "stock_out_bills"
    # TODO: 依据 schema.sql 补充业务字段, 示例:
    # name: Mapped[str] = mapped_column(String(120), nullable=False)
    # status: Mapped[str] = mapped_column(String(20), default="active")


class TransferBill(BaseModel):
    __tablename__ = "transfer_bills"
    # TODO: 依据 schema.sql 补充业务字段, 示例:
    # name: Mapped[str] = mapped_column(String(120), nullable=False)
    # status: Mapped[str] = mapped_column(String(20), default="active")


class StockCheckBill(BaseModel):
    __tablename__ = "stock_check_bills"
    # TODO: 依据 schema.sql 补充业务字段, 示例:
    # name: Mapped[str] = mapped_column(String(120), nullable=False)
    # status: Mapped[str] = mapped_column(String(20), default="active")

