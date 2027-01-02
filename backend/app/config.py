"""The settings, read from the .env file at the root of the repo."""

from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

ENV_FILE = Path(__file__).parents[2] / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ENV_FILE, extra="ignore")

    supabase_url: str
    supabase_publishable_key: str
    supabase_secret_key: str
    database_url: str
    demo_password: str


settings = Settings()
