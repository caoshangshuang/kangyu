"""分级与趋势引擎 —— 康语核心规则层。

⚠️ 与前端 `web/lib/grade.ts` 保持阈值一致（修改时两处同步）。

分级依据「偏离度」：超出参考范围的程度。
    偏离度 = |值 − 最近边界| / 参考区间宽度
    （单边参考范围用边界值绝对值作宽度）
    ≤ 0          → 正常 normal
    < 10%        → 边缘 mild
    10% – 50%    → 偏高 high
    > 50%        → 显著异常 critical
    趋势恶化（连续 ≥2 年同向偏离 + 最近一年超范围）→ 上调一级（上限 critical）

趋势预警：连续 ≥2 年同向变化 且 最近一年超出参考范围 → 触发。
"""

from __future__ import annotations

from dataclasses import dataclass

LEVEL_ORDER = {"normal": 0, "mild": 1, "high": 2, "critical": 3}
LEVEL_LABEL = {"normal": "正常", "mild": "边缘", "high": "偏高", "critical": "显著异常"}
_UPGRADE = {"normal": "mild", "mild": "high", "high": "critical"}


@dataclass(frozen=True)
class Grade:
    level: str       # normal / mild / high / critical
    label: str       # 中文标签
    deviation: float  # 偏离度（0 = 在范围内）


def _deviation(value: float, ref_min: float | None, ref_max: float | None) -> float:
    if ref_min is None and ref_max is None:
        return 0.0
    if ref_min is not None and ref_max is not None:
        if ref_min <= value <= ref_max:
            return 0.0
        width = ref_max - ref_min
        if value < ref_min:
            return (ref_min - value) / width
        return (value - ref_max) / width
    if ref_min is not None and value < ref_min:
        return (ref_min - value) / (abs(ref_min) or 1.0)
    if ref_max is not None and value > ref_max:
        return (value - ref_max) / (abs(ref_max) or 1.0)
    return 0.0


def grade(value: float, ref_min: float | None, ref_max: float | None,
          trend_worsening: bool = False) -> Grade:
    """按参考范围（含单边）与趋势恶化对单个指标值分级。"""
    dev = _deviation(value, ref_min, ref_max)
    if dev <= 0:
        level = "normal"
    elif dev < 0.10:
        level = "mild"
    elif dev < 0.50:
        level = "high"
    else:
        level = "critical"
    if trend_worsening and level in _UPGRADE:
        level = _UPGRADE[level]
    return Grade(level=level, label=LEVEL_LABEL[level], deviation=dev)


@dataclass(frozen=True)
class TrendAlert:
    indicator: str
    years: int         # 连续同向的年数
    direction: str     # rising / falling
    breached: bool     # 最近一年是否超出参考范围
    message: str


def detect_trend(indicator: str, series: list[tuple[int, float]],
                 ref_min: float | None = None, ref_max: float | None = None,
                 min_years: int = 2) -> TrendAlert | None:
    """连续 ≥min_years 年同向变化且最近一年超范围 → 预警。

    series: [(年份, 值)]，按年份升序。长度需 ≥ min_years + 1。
    """
    if len(series) < min_years + 1:
        return None
    dirs: list[str] = []
    for (_, a), (_, b) in zip(series, series[1:]):
        dirs.append("rising" if b > a else "falling" if b < a else "flat")

    cur_dir, cur_len = dirs[0], 1
    best_dir, best_len = (cur_dir, 1) if cur_dir != "flat" else (None, 0)
    for d in dirs[1:]:
        if d != "flat" and d == cur_dir:
            cur_len += 1
        else:
            cur_dir, cur_len = d, 1
        if d != "flat" and cur_len > best_len:
            best_dir, best_len = d, cur_len

    if best_dir is None or best_len < min_years:
        return None
    if dirs[-1] != best_dir:  # 趋势必须延伸到最近一年
        return None

    last = series[-1][1]
    breached = (ref_min is not None and last < ref_min) or \
               (ref_max is not None and last > ref_max)
    if not breached:
        return None
    years = best_len + 1
    direction_cn = "上升" if best_dir == "rising" else "下降"
    message = (f"{indicator} 已连续 {years} 年{direction_cn}，"
               f"最近一年超出参考范围，建议就医复查（具体科室以医生建议为准）。")
    return TrendAlert(indicator=indicator, years=years, direction=best_dir,
                      breached=True, message=message)
