"""分级/趋势引擎测试（纯标准库，可直接 `python -m tests.test_grading` 运行）。"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.engine.grading import detect_trend, grade  # noqa: E402


def test_grade_normal_boundary():
    g = grade(5.2, 2.8, 5.2)
    assert g.level == "normal" and g.deviation == 0.0


def test_grade_mild():
    g = grade(5.3, 2.8, 5.2)  # 偏离 0.1/2.4 ≈ 4.2%
    assert g.level == "mild"
    assert abs(g.deviation - 0.0417) < 0.001


def test_grade_high():
    g = grade(5.72, 2.8, 5.2)  # 偏离 0.52/2.4 ≈ 21.7%
    assert g.level == "high" and g.label == "偏高"
    assert abs(g.deviation - 0.2167) < 0.001


def test_grade_critical():
    g = grade(7.0, 2.8, 5.2)  # 偏离 1.8/2.4 = 75%
    assert g.level == "critical"


def test_grade_trend_worsening_upgrades():
    g = grade(5.72, 2.8, 5.2, trend_worsening=True)
    assert g.level == "critical"


def test_grade_single_sided_ref():
    g = grade(0.85, 1.0, None)  # HDL：偏离 15% → 偏高
    assert g.level == "high"


def test_grade_single_sided_mild():
    g = grade(0.95, 1.0, None)  # HDL：偏离 5% → 边缘
    assert g.level == "mild"


def test_detect_trend_rising_breached():
    alert = detect_trend("总胆固醇", [(2023, 5.1), (2024, 5.4), (2025, 5.72)], 2.8, 5.2)
    assert alert is not None
    assert alert.years == 3 and alert.direction == "rising" and alert.breached


def test_detect_trend_rising_in_range_no_alert():
    assert detect_trend("总胆固醇", [(2023, 4.5), (2024, 4.6), (2025, 4.7)], 2.8, 5.2) is None


def test_detect_trend_falling_breached():
    alert = detect_trend("高密度脂蛋白", [(2023, 1.2), (2024, 1.0), (2025, 0.9)], 1.0, None)
    assert alert is not None and alert.direction == "falling"


def test_detect_trend_flat_no_alert():
    assert detect_trend("总胆固醇", [(2023, 5.5), (2024, 5.5), (2025, 5.5)], 2.8, 5.2) is None


if __name__ == "__main__":
    fns = [v for k, v in sorted(globals().items()) if k.startswith("test_")]
    for fn in fns:
        fn()
        print(f"PASS  {fn.__name__}")
    print(f"\n{len(fns)} tests passed.")
