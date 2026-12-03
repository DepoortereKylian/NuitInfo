import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

ROOT_DIR = Path(__file__).resolve().parent


class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "dev-key-change-before-deployment")
    CASINO_SESSION_DIR = str(ROOT_DIR / "instance" / "casino_sessions")
    CASINO_CORS_ORIGINS = os.environ.get("CASINO_CORS_ORIGINS", "")
    SESSION_COOKIE_SAMESITE = os.environ.get("SESSION_COOKIE_SAMESITE", "Lax")
    SESSION_COOKIE_SECURE = os.environ.get("SESSION_COOKIE_SECURE", "").lower() == "true"
    ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY")
    ANTHROPIC_MODEL = os.environ.get("ANTHROPIC_MODEL", "claude-haiku-5-5")
    ANTHROPIC_TIMEOUT = 8.0
    MAX_CONTENT_LENGTH = 16 * 1024
