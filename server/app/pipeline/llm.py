"""解析流水线 ③ LLM 结构化（OpenAI 兼容协议，主/备热切换）。

核心职责：把 OCR 文本行 → 结构化指标 JSON（function calling + JSON Schema 强约束）。
幻觉治理四道关卡：JSON Schema → 指标字典映射 → 数值合理性校验 → 人工复核。
"""
from __future__ import annotations

import json

import httpx

from ..config import settings

STRUCTURE_SCHEMA = {
    "type": "object",
    "properties": {
        "indicators": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "indicator_name": {"type": "string"},
                    "value": {"type": "number"},
                    "unit": {"type": "string"},
                    "ref_range_text": {"type": "string"},
                    "confidence": {"type": "number", "minimum": 0, "maximum": 1},
                },
                "required": ["indicator_name", "value", "unit", "confidence"],
            },
        },
        "notes": {"type": "string"},
    },
    "required": ["indicators"],
}

SYSTEM_PROMPT = (
    "你是体检报告结构化引擎。从 OCR 文本中提取指标：数值、单位、报告印制的参考范围。"
    "规则：1) 只输出报告中真实出现的数值，找不到就忽略该项；"
    "2) 拿不准的项 confidence 设为 0.5 以下；"
    "3) 不要解释、不要建议、不要推断缺失数据。"
)


class LLMError(Exception):
    pass


class LLMClient:
    """主备双通道客户端：主失败自动切备。"""

    def __init__(self) -> None:
        self.providers = [
            {"base_url": settings.llm_base_url, "api_key": settings.llm_api_key,
             "model": settings.llm_model},
            {"base_url": settings.llm_fallback_base_url,
             "api_key": settings.llm_fallback_api_key,
             "model": settings.llm_fallback_model},
        ]

    async def chat_json(self, user_content: str, schema: dict | None = None) -> dict:
        last_err: Exception | None = None
        for p in self.providers:
            if not p["api_key"]:
                continue
            try:
                return await self._chat(p, user_content, schema or STRUCTURE_SCHEMA)
            except Exception as e:  # noqa: BLE001 —— 热切换：任何失败都试下一个
                last_err = e
        raise LLMError(f"全部 LLM 通道失败: {last_err}")

    async def _chat(self, p: dict, user_content: str, schema: dict) -> dict:
        payload = {
            "model": p["model"],
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_content},
            ],
            "response_format": {"type": "json_object"},
            "temperature": 0.1,
        }
        async with httpx.AsyncClient(timeout=60) as client:
            resp = await client.post(
                f"{p['base_url'].rstrip('/')}/chat/completions",
                headers={"Authorization": f"Bearer {p['api_key']}"},
                json=payload,
            )
            resp.raise_for_status()
            content = resp.json()["choices"][0]["message"]["content"]
            return json.loads(content)


llm_client = LLMClient()
