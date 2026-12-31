"""康语 API 入口。

/parse 已接入真实流水线：
    extract_text（PDF/TXT）→ LLM 结构化（已配置密钥时）→ 规则解析兜底
    → 校验层（物理范围/单位/字典）→ 分级引擎 → 低置信度进复核清单
图片 OCR 待腾讯云密钥/PaddleOCR 接入（见 pipeline/ocr.py）。
"""
from __future__ import annotations

import uuid

from fastapi import FastAPI, File, Form, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .dict.loader import load_dict
from .engine.grading import detect_trend, grade
from .engine.interpreter import interpret
from .models.schemas import (
    GradedIndicator,
    GradeResult,
    ParseResult,
    TrendAlertOut,
    TrendRequest,
    TrendResponse,
)
from .pipeline.llm import llm_client
from .pipeline.preprocess import extract_text_from_bytes
from .pipeline.text_parser import ParsedIndicator, extract_ref, parse_lines
from .pipeline.validate import validate_indicator

app = FastAPI(title="康语 API", version="0.2.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if settings.cors_origins == "*" else settings.cors_origins.split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "service": "kangyu-api", "version": app.version}


@app.get("/api/v1/dict/indicators")
def list_indicators() -> list[dict]:
    return [e.__dict__ for e in load_dict().all()]


def _from_llm(structured: dict) -> list[ParsedIndicator]:
    """LLM 结构化结果 → ParsedIndicator 列表（未知指标直接丢弃）。"""
    d = load_dict()
    out: list[ParsedIndicator] = []
    for item in structured.get("indicators", []):
        name = str(item.get("indicator_name", "")).strip()
        entry = d.find(name)
        if entry is None:
            continue
        ref_min, ref_max = extract_ref(str(item.get("ref_range_text", "") or ""))
        out.append(ParsedIndicator(
            code=entry.code, name=entry.name, value=float(item["value"]),
            unit=entry.unit, ref_min=ref_min, ref_max=ref_max,
            confidence=float(item.get("confidence", 0.8)), raw_line=name,
        ))
    return out


def _build_result(report_id: str, raw: list[ParsedIndicator],
                  gender: str | None = None) -> ParseResult:
    """校验 + 分级 + 复核清单（幻觉治理第三、四道关卡）。"""
    d = load_dict()
    indicators: list[GradedIndicator] = []
    low_conf: list[str] = []
    for p in raw:
        issues = validate_indicator(p.name, p.value, p.unit)
        conf = p.confidence
        if issues:
            conf = min(conf, 0.5)
            low_conf.append(f"{p.name} {p.raw_line!r} → {issues}")

        ref_min, ref_max = p.ref_min, p.ref_max
        if ref_min is None and ref_max is None:  # 报告未印范围时用字典默认
            ref_min, ref_max = d.ref_range(p.code, gender=gender)

        g = grade(p.value, ref_min, ref_max)
        if g.level == "critical":
            low_conf.append(f"{p.name}（{g.label}）建议人工复核原始报告")
        indicators.append(GradedIndicator(
            code=p.code, name=p.name, abbr=d.find(p.code).abbr, value=p.value,
            unit=p.unit, ref_min=ref_min, ref_max=ref_max, confidence=round(conf, 2),
            grade=GradeResult(level=g.level, label=g.label, deviation=round(g.deviation, 4)),
        ))
    status = "done" if indicators else "needs_review"
    return ParseResult(status=status, report_id=report_id,
                       indicators=indicators, low_confidence=low_conf)


@app.post("/api/v1/parse", response_model=ParseResult)
async def parse_report(file: UploadFile = File(...),
                       member_name: str | None = Form(None),
                       gender: str | None = Form(None)) -> ParseResult:
    """上传体检报告（PDF/TXT），返回结构化+分级结果。"""
    report_id = f"PARSE-{uuid.uuid4().hex[:8]}"
    data = await file.read()
    try:
        lines = extract_text_from_bytes(data, file.filename or "")
    except NotImplementedError as e:
        return ParseResult(status="needs_review", report_id=report_id,
                           indicators=[], low_confidence=[str(e)])

    if not lines:
        return ParseResult(status="needs_review", report_id=report_id,
                           indicators=[], low_confidence=["未能从文件中提取到文本"])

    # LLM 优先（已配置密钥），失败/未配置 → 规则解析兜底
    raw: list[ParsedIndicator] = []
    if settings.llm_api_key:
        try:
            structured = await llm_client.chat_json("\n".join(lines[:300]))
            raw = _from_llm(structured)
        except Exception:  # noqa: BLE001 —— 热切换失败则静默走规则通道
            raw = []
    if not raw:
        raw = parse_lines(lines)

    return _build_result(report_id, raw, gender=gender)


@app.post("/api/v1/trend", response_model=TrendResponse)
def trend(req: TrendRequest) -> TrendResponse:
    """趋势预警 + 逐年分级 + 最近一年解读（真实引擎）。"""
    series = [(p.year, p.value) for p in req.series]
    alert = detect_trend(req.indicator_name, series, req.ref_min, req.ref_max)
    points: list[GradedIndicator] = []
    for year, value in series:
        g = grade(value, req.ref_min, req.ref_max,
                  trend_worsening=bool(alert))
        points.append(GradedIndicator(
            code=req.indicator_code, name=req.indicator_name, abbr=req.indicator_code,
            value=value, unit=req.unit, ref_min=req.ref_min, ref_max=req.ref_max,
            confidence=1.0,
            grade=GradeResult(level=g.level, label=g.label, deviation=round(g.deviation, 4)),
        ))
    last = series[-1][1]
    last_grade = grade(last, req.ref_min, req.ref_max, trend_worsening=bool(alert))
    interp = interpret(req.indicator_code, req.indicator_name, last, req.unit,
                       last_grade, alert)
    return TrendResponse(
        alert=TrendAlertOut(years=alert.years, direction=alert.direction,
                            breached=alert.breached, message=alert.message) if alert else None,
        points=points,
        interpretation=interp,
    )
