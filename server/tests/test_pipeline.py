"""解析流水线测试：规则解析器 + /parse 接口全链路（纯标准库 + 已装依赖）。"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402
from app.pipeline.text_parser import extract_ref, parse_lines  # noqa: E402

SAMPLE = """河北医科大学第一医院 体检报告
姓名：王建国  性别：男  年龄：62
检验日期：2025-11-08

项目名称        结果      单位      参考范围
总胆固醇 TC     5.72      mmol/L   2.8-5.2
甘油三酯 TG     1.98      mmol/L   0.4-1.7
空腹血糖 GLU    6.10      mmol/L   3.9-6.1
尿酸 UA         452       μmol/L   208-428
谷丙转氨酶 ALT  52        U/L      9-50
"""


def test_extract_ref_forms():
    assert extract_ref("2.8-5.2") == (2.8, 5.2)
    assert extract_ref("<5.0") == (None, 5.0)
    assert extract_ref(">1.0") == (1.0, None)
    assert extract_ref("无") == (None, None)


def test_parse_lines_basic():
    parsed = parse_lines(SAMPLE.splitlines())
    assert len(parsed) == 5, f"期望 5 项，实际 {len(parsed)}"
    tc = next(p for p in parsed if p.code == "TC")
    assert tc.value == 5.72 and tc.ref_min == 2.8 and tc.ref_max == 5.2
    assert tc.confidence == 0.95  # 名称命中
    alt = next(p for p in parsed if p.code == "ALT")
    assert alt.value == 52.0 and alt.ref_min == 9 and alt.ref_max == 50


def test_parse_lines_skips_noise():
    parsed = parse_lines(["姓名：王建国", "检验日期：2025-11-08", "备注：无"])
    assert parsed == []


def test_api_parse_upload_txt():
    c = TestClient(app)
    r = c.post(
        "/api/v1/parse",
        files={"file": ("report.txt", SAMPLE.encode("utf-8"), "text/plain")},
        data={"member_name": "王建国", "gender": "male"},
    )
    assert r.status_code == 200
    d = r.json()
    assert d["status"] == "done", d["low_confidence"]
    assert len(d["indicators"]) == 5
    tc = next(i for i in d["indicators"] if i["code"] == "TC")
    assert tc["grade"]["level"] == "high" and tc["grade"]["label"] == "偏高"
    alt = next(i for i in d["indicators"] if i["code"] == "ALT")
    assert alt["grade"]["level"] == "mild"
    ua = next(i for i in d["indicators"] if i["code"] == "UA")
    assert ua["grade"]["level"] == "high"


def test_api_parse_rejects_unknown_file():
    c = TestClient(app)
    r = c.post("/api/v1/parse", files={"file": ("x.png", b"fake", "image/png")})
    d = r.json()
    assert d["status"] == "needs_review"
    assert "OCR" in str(d["low_confidence"])


if __name__ == "__main__":
    fns = [v for k, v in sorted(globals().items()) if k.startswith("test_")]
    for fn in fns:
        fn()
        print(f"PASS  {fn.__name__}")
    print(f"\n{len(fns)} tests passed.")
