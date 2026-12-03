import pytest

from app import create_app


@pytest.fixture
def app(tmp_path):
    application = create_app(
        {
            "TESTING": True,
            "SECRET_KEY": "test-key-not-for-production",
            "CASINO_SESSION_DIR": str(tmp_path / "sessions"),
            "CASINO_CORS_ORIGINS": ["http://localhost:3000"],
            "ANTHROPIC_API_KEY": "",
        }
    )
    yield application


@pytest.fixture
def client(app):
    return app.test_client()
