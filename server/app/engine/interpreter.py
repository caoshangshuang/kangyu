"""解读引擎（模板层）——生成"人话三连"：是什么 / 多严重 / 怎么办。

本层保证：**没有 LLM 也能输出可用解读**（模板确定性）；
LLM 润色作为下一步增强挂在 pipeline.llm 之后（见 05-技术方案 第四节）。
安全护栏硬规则：
  1. 不做诊断结论、不涉及处方用药；
  2. 尾部强制附带免责声明；
  3. 显著异常强制建议就医。
"""
from __future__ import annotations

from .grading import Grade, TrendAlert

DISCLAIMER = "本解读仅供健康管理参考，不构成医疗诊断，请以医生意见为准。"


def _severity_text(value: float, unit: str, g: Grade, alert: TrendAlert | None) -> str:
    text = f"{value} {unit}，{g.label}。"
    if alert is not None:
        text += f"而且已连续 {alert.years} 年{'上升' if alert.direction == 'rising' else '下降'}，趋势要留意。"
    return text


def _action_text(code: str, level: str) -> str:
    from ..dict.loader import load_dict
    entry = load_dict().find(code)
    dept = entry.dept if entry else "相应专科"
    if level == "normal":
        return "这项指标正常，继续保持规律作息和年度体检即可。"
    if level == "mild":
        return "这项指标略超出参考范围，先不慌，注意饮食作息，下次体检重点看它的变化。"
    if level == "high":
        return f"这项指标明显超出参考范围，建议挂 {dept} 复查，近期注意生活方式调整。"
    return f"这项指标显著超出参考范围，建议尽快就医（{dept}），请以医生意见为准。"


def interpret(code: str, name: str, value: float, unit: str,
              g: Grade, alert: TrendAlert | None = None) -> dict:
    """输出人话三连。plain（是什么）优先取指标字典的 plain 字段。"""
    from ..dict.loader import load_dict
    entry = load_dict().find(code)
    plain = entry.plain if entry else f"这项指标叫{name}，是体检常规项目之一。"
    return {
        "what": plain,
        "severity": _severity_text(value, unit, g, alert),
        "action": _action_text(code, g.level),
        "department": entry.dept if entry else None,
        "grade": {"level": g.level, "label": g.label, "deviation": g.deviation},
        "disclaimer": DISCLAIMER,
    }
