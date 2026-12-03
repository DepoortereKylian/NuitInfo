import os
from pathlib import Path


ROOT_DIR = Path(__file__).resolve().parent


class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "dev-key-change-before-deployment")
    SESSION_TYPE = "cachelib"
    SESSION_CACHE_DIR = str(ROOT_DIR / "instance" / "sessions")
    SESSION_PERMANENT = False
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = "Lax"
    MAX_CONTENT_LENGTH = 16 * 1024
    ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY")
    ANTHROPIC_MODEL = os.environ.get("ANTHROPIC_MODEL", "claude-haiku-5-5")
    ANTHROPIC_TIMEOUT = 8.0
