"""Signing in through the API. Needs the demo users (python -m app.create_demo_users)."""

import pytest
from fastapi.testclient import TestClient

from app.demo_users import DEMO_USERS
from app.main import app

client = TestClient(app)


@pytest.mark.parametrize("role", DEMO_USERS)
def test_each_button_signs_in_the_right_user(role):
    token = client.post("/api/login", json={"role": role}).json()["token"]

    response = client.get("/api/me", headers={"Authorization": f"Bearer {token}"})

    assert response.status_code == 200
    assert response.json() == {
        "id": DEMO_USERS[role].id,
        "name": DEMO_USERS[role].name,
        "role": role,
    }


def test_a_call_without_a_token_is_refused():
    assert client.get("/api/me").status_code == 401


def test_a_made_up_token_is_refused():
    response = client.get("/api/me", headers={"Authorization": "Bearer made-up"})

    assert response.status_code == 401


def test_an_unknown_role_is_refused():
    assert client.post("/api/login", json={"role": "admin"}).status_code == 422
