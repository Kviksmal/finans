from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # App
    app_name: str = "DCM Directory Server"
    debug: bool = False
    secret_key: str = "CHANGE-ME-IN-PRODUCTION"

    # Database
    database_url: str = "postgresql+asyncpg://dcm:changeme@db:5432/dcm_directory"

    # Redis (for SMS code rate limiting)
    redis_url: str = "redis://redis:6379/0"

    # SMS verification
    sms_provider: str = "mock"  # mock | smsru | twilio
    sms_api_key: str = ""

    # MAX Bot API
    max_bot_token: str = ""
    max_api_base: str = "https://platform-api.max.ru"

    # JWT tokens
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24 * 30  # 30 days

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()
