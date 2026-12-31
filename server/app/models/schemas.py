"""API 数据模型（Pydantic v2）。"""
from __future__ import annotations

from pydantic import BaseModel, Field


class Indicator(BaseModel):
    code: str
    name: str
    abbr: str
    value: float
    unit: str
    ref_min: float | None = None
    ref_max: float | None = None
    confidence: float = Field(default=1.0, ge=0.0, le=1.0)


class GradeResult(BaseModel):
    level: str
    label: str
    deviation: float


class GradedIndicator(Indicator):
    grade: GradeResult


class ParseResult(BaseModel):
    status: str                          # pending / parsing / done / needs_review
    report_id: str
    indicators: list[GradedIndicator]
    low_confidence: list[str] = []


class TrendPoint(BaseModel):
    year: int
    value: float


class TrendRequest(BaseModel):
    indicator_code: str
    indicator_name: str
    unit: str
    ref_min: float | None = None
    ref_max: float | None = None
    series: list[TrendPoint]             # 按年份升序


class TrendAlertOut(BaseModel):
    years: int
    direction: str
    breached: bool
    message: str


class TrendResponse(BaseModel):
    alert: TrendAlertOut | None
    points: list[GradedIndicator]        # 逐年值 + 分级（趋势恶化时自动上调）
    interpretation: dict | None          # 最近一年的"人话三连"
