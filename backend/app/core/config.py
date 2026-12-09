from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    APP_NAME: str = "CateringCloud"
    APP_ENV: str = "dev"
    APP_PORT: int = 8000
    DEBUG: bool = True
    API_PREFIX: str = "/api/v1"

    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@127.0.0.1:5432/catering_cloud"
    DB_POOL_SIZE: int = 10
    DB_MAX_OVERFLOW: int = 20

    REDIS_URL: str = "redis://127.0.0.1:6379/0"

    JWT_SECRET: str = "change-me-in-production"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 120
    REFRESH_TOKEN_EXPIRE_DAYS: int = 14

    LLM_PROVIDER: str = "deepseek"
    LLM_API_BASE: str = "https://api.deepseek.com"
    LLM_API_KEY: str = ""
    LLM_MODEL: str = "deepseek-chat"

    WECHAT_APPID: str = ""
    WECHAT_SECRET: str = ""
    DINGTALK_WEBHOOK: str = ""


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
