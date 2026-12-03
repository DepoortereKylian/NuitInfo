import pytest

from app import create_app


@pytest.fixture
def app(tmp_path):
    return create_app(
        {
            "TESTING": True,
            "SECRET_KEY": "test-key",
            "SESSION_CACHE_DIR": str(tmp_path / "sessions"),
            "ANTHROPIC_API_KEY": None,
        }
    )


@pytest.fixture
def client(app):
    return app.test_client()
