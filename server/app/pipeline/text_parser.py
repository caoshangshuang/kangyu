"""解析流水线 ③ 规则解析器 —— LLM 未配置/失败时的确定性兜底通道。

策略：逐行扫描 → 指标字典匹配（名称 0.95 > 缩写 0.9 > 别名 0.8，取最早出现位置）
→ 提取该指标后的首个数值 → 提取参考范围（a-b / <x / >x）。
报告印制的参考范围优先于字典默认值（在 build 层合并）。
"""
from __future__ import annotations

import re
from dataclasses import dataclass

from ..dict.loader import load_dict

VALUE_RE = re.compile(r"\d+(?:\.\d+)?")
RANGE_RE = re.compile(r"(\d+(?:\.\d+)?)\s*[-—~～]\s*(\d+(?:\.\d+)?)")
LT_RE = re.compile(r"[<＜]\s*(\d+(?:\.\d+)?)")
GT_RE = re.compile(r"[>＞]\s*(\d+(?:\.\d+)?)")


@dataclass(frozen=True)
class ParsedIndicator:
    code: str
    name: str
    value: float
    unit: str
    ref_min: float | None
    ref_max: float | None
    confidence: float
    raw_line: str


def extract_ref(line: str) -> tuple[float | None, float | None]:
    """从文本行提取参考范围：a-b → (a, b)；<x → (None, x)；>x → (x, None)。"""
    m = RANGE_RE.search(line)
    if m:
        return float(m.group(1)), float(m.group(2))
    m = LT_RE.search(line)
    if m:
        return None, float(m.group(1))
    m = GT_RE.search(line)
    if m:
        return float(m.group(1)), None
    return None, None


def _extract_value(line: str, start: int) -> float | None:
    m = VALUE_RE.search(line, start)
    return float(m.group()) if m else None


def parse_lines(lines: list[str]) -> list[ParsedIndicator]:
    """把文本行列表解析为结构化指标（每个指标只取第一处命中）。"""
    d = load_dict()
    out: list[ParsedIndicator] = []
    seen: set[str] = set()

    for raw in lines:
        line = raw.strip()
        if not line:
            continue
        low = line.lower()

        best: tuple[int, str, float] | None = None  # (位置, code, 置信度)
        for entry in d.all():
            if entry.code in seen:
                continue
            candidates = [(entry.name, 0.95), (entry.abbr, 0.9)] + [
                (a, 0.8) for a in entry.aliases
            ]
            for key, conf in candidates:
                pos = low.find(key.lower())
                if pos >= 0 and (best is None or pos < best[0]):
                    best = (pos, entry.code, conf)

        if best is None:
            continue
        start, code, conf = best
        value = _extract_value(line, start)
        if value is None:
            continue
        ref_min, ref_max = extract_ref(line)
        seen.add(code)
        entry = d.find(code)
        out.append(ParsedIndicator(
            code=code, name=entry.name, value=value, unit=entry.unit,
            ref_min=ref_min, ref_max=ref_max, confidence=conf, raw_line=raw,
        ))

    return out
