""" AI工作流 数据模型 (骨架: 业务字段按 sql/schema.sql 补齐) """
from app.models.base import BaseModel
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy import BigInteger, String, Numeric, Text, DateTime, Boolean, Integer
from sqlalchemy.dialects.postgresql import JSONB


class AiSkill(BaseModel):
    __tablename__ = "ai_skills"
    # TODO: 依据 schema.sql 补充业务字段, 示例:
    # name: Mapped[str] = mapped_column(String(120), nullable=False)
    # status: Mapped[str] = mapped_column(String(20), default="active")


class AiWorkflow(BaseModel):
    __tablename__ = "ai_workflows"
    # TODO: 依据 schema.sql 补充业务字段, 示例:
    # name: Mapped[str] = mapped_column(String(120), nullable=False)
    # status: Mapped[str] = mapped_column(String(20), default="active")


class AiWorkflowRun(BaseModel):
    __tablename__ = "ai_workflow_runs"
    # TODO: 依据 schema.sql 补充业务字段, 示例:
    # name: Mapped[str] = mapped_column(String(120), nullable=False)
    # status: Mapped[str] = mapped_column(String(20), default="active")


class Report(BaseModel):
    __tablename__ = "reports"
    # TODO: 依据 schema.sql 补充业务字段, 示例:
    # name: Mapped[str] = mapped_column(String(120), nullable=False)
    # status: Mapped[str] = mapped_column(String(20), default="active")

