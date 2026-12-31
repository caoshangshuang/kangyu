"""指标字典加载器 —— 解析与解读共用的唯一数据源。

⚠️ 参考范围为常用成人标准，正式使用前需请医学顾问复核；
不同实验室/仪器的参考范围可能不同，解析时应优先采信报告上印制的范围。
"""
from __future__ import annotations

import json
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

_DICT_PATH = Path(__file__).with_name("indicators.json")


@dataclass(frozen=True)
class IndicatorDict:
    code: str
    name: str
    abbr: str
    aliases: list[str]
    unit: str
    dept: str
    plain: str
    refs: list[dict]  # [{gender, min?, max?}]


class IndicatorDictionary:
    def __init__(self, entries: list[IndicatorDict]):
        self._by_code = {e.code: e for e in entries}
        self._by_alias: dict[str, IndicatorDict] = {}
        for e in entries:
            for a in [e.code, e.name, e.abbr, *e.aliases]:
                self._by_alias.setdefault(a.lower().replace(" ", ""), e)

    def find(self, key: str) -> IndicatorDict | None:
        """按代码 / 名称 / 缩写 / 别名查找（忽略大小写与空格）。"""
        k = key.lower().replace(" ", "")
        return self._by_alias.get(k) or self._by_code.get(key)

    def ref_range(self, code: str, gender: str | None = None) -> tuple[float | None, float | None]:
        """按性别匹配参考范围；无性别匹配时用通用范围。"""
        entry = self._by_code.get(code)
        if entry is None:
            return None, None
        for ref in entry.refs:
            if ref.get("gender") == "any" or (gender and ref.get("gender") == gender):
                return ref.get("min"), ref.get("max")
        return None, None

    def all(self) -> list[IndicatorDict]:
        return list(self._by_code.values())


@lru_cache(maxsize=1)
def load_dict() -> IndicatorDictionary:
    data = json.loads(_DICT_PATH.read_text(encoding="utf-8"))
    entries = [IndicatorDict(**item) for item in data]
    return IndicatorDictionary(entries)
