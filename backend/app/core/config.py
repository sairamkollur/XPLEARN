from pydantic_settings import BaseSettings
from functools import lru_cache
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent.parent

class Settings(BaseSettings):
    SUPABASE_URL: str
    SUPABASE_KEY: str
    SUPABASE_SERVICE_KEY: str
    OPENROUTER_API_KEY: str
    OPENROUTER_MODEL: str = "stepfun/step-3.5-flash:free"

    class Config:
        env_file = str(BASE_DIR / ".env")
        env_file_encoding = "utf-8"

@lru_cache()
def get_settings():
    return Settings()

settings = get_settings()