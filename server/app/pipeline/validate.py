"""解析流水线 ④ 规则校验层（幻觉治理第三道关卡）。

校验项：
1. 指标名能映射到字典（代码/名称/缩写/别名）；
2. 单位与字典一致；
3. 数值在物理可行范围内；
4. 报告印制的参考范围优先于字典默认值（TODO：解析 ref_range_text）。
"""
from __future__ import annotations

from ..dict.loader import load_dict

PHYSICAL_BOUNDS = {  # code → (最小物理可能, 最大物理可能)
    "TC": (0.5, 25.0), "TG": (0.05, 20.0), "LDL": (0.1, 15.0), "HDL": (0.05, 5.0),
    "GLU": (1.0, 60.0), "HbA1c": (2.0, 20.0), "UA": (30, 1200),
    "CREA": (10, 2000), "BUN": (0.5, 60.0), "ALT": (1, 3000), "AST": (1, 3000),
    "TSH": (0.005, 200.0), "SBP": (40, 280), "DBP": (20, 200),
    "HGB": (20, 260), "WBC": (0.1, 200), "RBC": (0.5, 10), "PLT": (1, 1500),
    "BMI": (8, 80), "VD": (1, 300),
}


def validate_indicator(name: str, value: float, unit: str) -> list[str]:
    """返回问题列表（空列表 = 通过）。"""
    issues: list[str] = []
    entry = load_dict().find(name)
    if entry is None:
        return [f"指标 {name!r} 不在字典中"]
    if unit and unit.strip().lower() != entry.unit.lower():
        issues.append(f"单位不符：报告 {unit!r} vs 字典 {entry.unit!r}")
    lo, hi = PHYSICAL_BOUNDS.get(entry.code, (0.01, 100000.0))
    if not (lo <= value <= hi):
        issues.append(f"数值 {value} 超出物理可行范围 [{lo}, {hi}]")
    return issues
