"""应用配置（环境变量驱动，pydantic-settings）。"""
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # LLM（OpenAI 兼容协议，主/备热切换）
    llm_base_url: str = "https://api.deepseek.com/v1"
    llm_api_key: str = ""
    llm_model: str = "deepseek-chat"
    llm_fallback_base_url: str = "https://dashscope.aliyuncs.com/compatible-mode/v1"
    llm_fallback_api_key: str = ""
    llm_fallback_model: str = "qwen-plus"

    # OCR
    ocr_provider: str = "tencent"  # tencent | paddle
    ocr_secret_id: str = ""
    ocr_secret_key: str = ""

    # 服务
    cors_origins: str = "*"


settings = Settings()
