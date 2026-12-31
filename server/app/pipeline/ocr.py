"""解析流水线 ② OCR（主：腾讯云医疗单据 OCR；兜底：PaddleOCR 自部署）。

选择理由：腾讯云 OCR 对医疗单据有专用模型（表格/指标行），
PaddleOCR 自部署用于降本、离线演示与隐私敏感场景。
"""
from __future__ import annotations

from typing import Protocol


class OCRResult(Protocol):
    text_lines: list[str]
    confidence: float


class BaseOCR:
    """OCR 统一接口。"""

    async def recognize(self, images: list[bytes]) -> list[str]:
        """返回每张图识别出的文本行列表。"""
        raise NotImplementedError


class TencentOCR(BaseOCR):
    """腾讯云医疗单据 OCR。TODO：接入 SDK（OCR_SECRET_ID/KEY 已在 config 中）。"""

    async def recognize(self, images: list[bytes]) -> list[str]:
        raise NotImplementedError("腾讯云 OCR 待接入")


class PaddleOCRBackend(BaseOCR):
    """PaddleOCR 自部署兜底。TODO：服务化部署后走 HTTP 调用。"""

    async def recognize(self, images: list[bytes]) -> list[str]:
        raise NotImplementedError("PaddleOCR 兜底待接入")
