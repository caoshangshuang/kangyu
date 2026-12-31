"""解析流水线 ① 预处理与文本提取。

支持：PDF（pypdf）/ TXT、MD（多编码兼容）。
图片（拍照/扫描件）走 OCR 通道（pipeline/ocr.py），需腾讯云密钥或 PaddleOCR 部署后接入。
"""
from __future__ import annotations

from io import BytesIO


def extract_text_from_bytes(data: bytes, filename: str = "") -> list[str]:
    """按文件类型提取文本行列表（非空行）。"""
    ext = (filename.rsplit(".", 1)[-1] if "." in filename else "").lower()

    if ext == "pdf":
        from pypdf import PdfReader  # 延迟导入：仅 PDF 路径需要

        reader = PdfReader(BytesIO(data))
        lines: list[str] = []
        for page in reader.pages:
            text = page.extract_text() or ""
            lines.extend(ln.strip() for ln in text.splitlines() if ln.strip())
        return lines

    if ext in ("txt", "md", ""):
        text: str | None = None
        for enc in ("utf-8", "gbk", "gb18030"):
            try:
                text = data.decode(enc)
                break
            except UnicodeDecodeError:
                continue
        if text is None:
            raise ValueError("无法解码文本文件（尝试了 utf-8 / gbk / gb18030）")
        return [ln.strip() for ln in text.splitlines() if ln.strip()]

    raise NotImplementedError(
        f"图片格式（.{ext}）OCR 待接入：请配置腾讯云 OCR（OCR_SECRET_ID/KEY）"
        "或部署 PaddleOCR 兜底（见 pipeline/ocr.py）"
    )
