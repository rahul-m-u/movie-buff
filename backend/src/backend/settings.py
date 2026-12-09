from pathlib import Path
from typing import Any

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent

MEDIA_DIR = BASE_DIR / "media"
MASTER_DATA_DIR = MEDIA_DIR / "master_data"

PROFILE_IMG_DIR = MEDIA_DIR / "profile_pictures"
MASTER_DATA_PROFILE_IMG_DIR = MASTER_DATA_DIR / "profile_image"
MASTER_DATA_MOVIE_IMG_DIR = MASTER_DATA_DIR / "movie_poster"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
    )

    cors_allowed_origins: list[str] = [
        "http://localhost:3000",
    ]

    database_url: str
    secret_key: SecretStr
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    reset_token_expire_minutes: int = 60

    max_upload_size_bytes: int = 5 * 1024 * 1024

    user_profile_path: Path = PROFILE_IMG_DIR
    master_data_profile_path: Path = MASTER_DATA_PROFILE_IMG_DIR
    master_data_movie_poster_path: Path = MASTER_DATA_MOVIE_IMG_DIR


settings = Settings()
