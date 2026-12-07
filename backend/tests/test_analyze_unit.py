"""API integration tests for health, policies, and live /api/analyze protection."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient


@pytest.fixture(scope="module")
def client():
    from medshield.api.app import create_app
    from medshield.seed import seed_accounts

    with TestClient(create_app()) as c:
        seed_accounts()
        yield c


def _login(app_client: TestClient, email: str) -> tuple[TestClient, str]:
    sess = TestClient(app_client.app)
    res = sess.post("/api/auth/login", json={"email": email, "password": "MedShield@2026"})
    assert res.status_code == 200, res.text
    return sess, res.json()["csrf"]


def test_health_and_policies_endpoints(client: TestClient):
    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.json()["status"] == "ok"

    policies = client.get("/api/policies")
    assert policies.status_code == 200
    keys = {p["key"] for p in policies.json()}
    assert keys == {"research", "public", "internal"}


def test_analyze_requires_auth_and_playground_permission(client: TestClient):
    unauth = TestClient(client.app).post("/api/analyze", json={"text": "Patient: Ram", "policy": "research"})
    assert unauth.status_code in (401, 403)

    auditor, csrf = _login(client, "auditor@citycare.demo")
    forbidden = auditor.post(
        "/api/analyze",
        headers={"x-csrf-token": csrf},
        json={"text": "Patient: Ram Sharma, Mobile: 9876543210", "policy": "research"},
    )
    assert forbidden.status_code == 403


def test_analyze_protects_clinical_note_across_policies(client: TestClient):
    clinician, csrf = _login(client, "dr.mehta@citycare.demo")
    sample = "Patient Name: Ram Sharma, Mobile: +91 98765 43210, Diagnosis: Type 2 Diabetes."
    for policy in ("research", "public", "internal"):
        resp = clinician.post(
            "/api/analyze",
            headers={"x-csrf-token": csrf},
            json={"text": sample, "policy": policy},
        )
        assert resp.status_code == 200, resp.text
        data = resp.json()
        assert "Ram Sharma" not in data["output"]
        assert "98765 43210" not in data["output"]
        assert "Type 2 Diabetes" in data["output"]
        assert len(data["layers"]) >= 5
