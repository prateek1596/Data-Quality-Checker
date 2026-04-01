from pydantic_settings import BaseSettings
from typing import List
import json


class Settings(BaseSettings):
    APP_ENV: str = "development"
    MAX_UPLOAD_SIZE_MB: int = 50
    CORS_ORIGINS: str = '["http://localhost:5173","http://localhost:3000","http://localhost"]'
    SESSION_TTL_SECONDS: int = 3600

    @property
    def cors_origins_list(self) -> List[str]:
        return json.loads(self.CORS_ORIGINS)

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
