"""Phase 0 smoke tests: the FastAPI app imports and core libraries are installed."""

from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_hello_world():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "Hello from BudgetPrep"}


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_core_libraries_import():
    import dotenv  # noqa: F401
    import fitz  # PyMuPDF  # noqa: F401
    import supabase  # noqa: F401
    from google import genai  # noqa: F401
