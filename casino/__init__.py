import os
from pathlib import Path
from urllib.parse import urlsplit

from cachelib import FileSystemCache
from flask import Blueprint, current_app, request
from flask.sessions import SecureCookieSessionInterface
from flask_session import Session
from werkzeug.exceptions import RequestEntityTooLarge


casino_bp = Blueprint("casino", __name__)


@casino_bp.before_request
def enforce_request_size():
    if request.content_length is not None and request.content_length > 16 * 1024:
        raise RequestEntityTooLarge()


@casino_bp.after_request
def add_cors_headers(response):
    origin = request.headers.get("Origin")
    allowed_origins = current_app.config.get("CASINO_CORS_ORIGINS", ())
    if isinstance(allowed_origins, str):
        allowed_origins = [
            value.strip().rstrip("/")
            for value in allowed_origins.split(",")
            if value.strip()
        ]
    else:
        allowed_origins = [
            value.strip().rstrip("/")
            for value in allowed_origins
            if isinstance(value, str) and value.strip()
        ]
    if origin and origin.rstrip("/") in allowed_origins:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Access-Control-Allow-Credentials"] = "true"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
        response.headers["Access-Control-Max-Age"] = "600"
        response.vary.add("Origin")
    if request.path.startswith("/api/casino/"):
        response.headers["Cache-Control"] = "no-store"
    return response


@casino_bp.record
def configure_casino(app_setup):
    app = app_setup.app
    if not app.config.get("SECRET_KEY"):
        app.config["SECRET_KEY"] = os.environ.get(
            "SECRET_KEY",
            "dev-key-change-before-deployment",
        )
    if not app.config.get("MAX_CONTENT_LENGTH"):
        app.config["MAX_CONTENT_LENGTH"] = 16 * 1024
    app.config.setdefault("CASINO_CORS_ORIGINS", os.environ.get("CASINO_CORS_ORIGINS", ""))
    app.config.setdefault("ANTHROPIC_API_KEY", os.environ.get("ANTHROPIC_API_KEY"))
    app.config.setdefault("ANTHROPIC_MODEL", os.environ.get("ANTHROPIC_MODEL", "claude-haiku-5-5"))
    app.config.setdefault("ANTHROPIC_TIMEOUT", 8.0)
    if os.environ.get("SESSION_COOKIE_SAMESITE"):
        app.config["SESSION_COOKIE_SAMESITE"] = os.environ["SESSION_COOKIE_SAMESITE"]
    if os.environ.get("SESSION_COOKIE_SECURE") is not None:
        app.config["SESSION_COOKIE_SECURE"] = (
            os.environ["SESSION_COOKIE_SECURE"].lower() == "true"
        )

    origins = app.config["CASINO_CORS_ORIGINS"]
    if isinstance(origins, str):
        origins = [origin.strip().rstrip("/") for origin in origins.split(",") if origin.strip()]
    elif origins is None:
        origins = []
    elif isinstance(origins, (list, tuple, set)):
        origins = [origin.strip().rstrip("/") for origin in origins if isinstance(origin, str)]
    else:
        raise ValueError("CASINO_CORS_ORIGINS doit être une chaîne ou une liste d’origines.")
    for origin in origins:
        parsed = urlsplit(origin)
        if (
            origin == "*"
            or parsed.scheme not in {"http", "https"}
            or not parsed.netloc
            or parsed.path
            or parsed.query
            or parsed.fragment
        ):
            raise ValueError("CASINO_CORS_ORIGINS doit contenir des origines exactes, pas « * ».")
    app.config["CASINO_CORS_ORIGINS"] = origins

    if isinstance(app.session_interface, SecureCookieSessionInterface):
        session_dir = Path(
            app.config.get(
                "CASINO_SESSION_DIR",
                Path(app.instance_path) / "casino_sessions",
            )
        )
        session_dir.mkdir(parents=True, exist_ok=True)
        app.config["SESSION_TYPE"] = "cachelib"
        app.config["SESSION_CACHELIB"] = FileSystemCache(
            cache_dir=str(session_dir),
            threshold=1000,
            default_timeout=60 * 60 * 24 * 31,
            mode=0o600,
        )
        app.config["SESSION_PERMANENT"] = False
        app.config["SESSION_COOKIE_HTTPONLY"] = True
        app.config.setdefault("SESSION_COOKIE_SAMESITE", "Lax")
        Session(app)

from . import routes
