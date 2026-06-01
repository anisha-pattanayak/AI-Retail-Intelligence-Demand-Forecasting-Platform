from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def _token() -> str:
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "executive@retail.ai", "password": "retail-demo"},
    )
    assert response.status_code == 200
    return response.json()["access_token"]


def test_health() -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_dashboard_requires_auth() -> None:
    response = client.get("/api/v1/analytics/executive")
    assert response.status_code == 401


def test_executive_dashboard() -> None:
    token = _token()
    response = client.get(
        "/api/v1/analytics/executive",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    payload = response.json()
    assert len(payload["kpis"]) >= 4
    assert payload["top_products"]


def test_forecast() -> None:
    token = _token()
    response = client.get(
        "/api/v1/forecast/demand?product_id=P-1001&horizon_days=14",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    assert len(response.json()["forecast"]) == 14


def test_integration_status() -> None:
    token = _token()
    response = client.get(
        "/api/v1/integrations/status",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    payload = response.json()
    assert "sales_fact" in payload["canonical_tables"]
    assert payload["mode"] in {"demo", "company-database-ready"}
