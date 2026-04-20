"""Tests for component CRUD API."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent))

import pytest
from fastapi.testclient import TestClient
from sqlmodel import SQLModel, create_engine, Session
from sqlmodel.pool import StaticPool

from app.main import app
from app.db import get_session


@pytest.fixture(name="session")
def session_fixture():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        yield session


@pytest.fixture(name="client")
def client_fixture(session: Session):
    def get_session_override():
        return session

    app.dependency_overrides[get_session] = get_session_override
    client = TestClient(app)
    yield client
    app.dependency_overrides.clear()


def test_create_component(client: TestClient):
    response = client.post("/api/components", json={
        "name": "Test Component",
        "problem": "A test problem",
        "solution": "A test solution",
    })
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Test Component"
    assert "id" in data


def test_list_components_empty(client: TestClient):
    response = client.get("/api/components")
    assert response.status_code == 200
    assert response.json() == []


def test_get_component(client: TestClient):
    # Create
    res = client.post("/api/components", json={
        "name": "Fetch Me",
        "problem": "prob",
        "solution": "sol",
    })
    cid = res.json()["id"]

    # Get
    res = client.get(f"/api/components/{cid}")
    assert res.status_code == 200
    assert res.json()["name"] == "Fetch Me"


def test_update_component(client: TestClient):
    res = client.post("/api/components", json={
        "name": "Original",
        "problem": "prob",
        "solution": "sol",
    })
    cid = res.json()["id"]

    res = client.put(f"/api/components/{cid}", json={"name": "Updated"})
    assert res.status_code == 200
    assert res.json()["name"] == "Updated"


def test_delete_component(client: TestClient):
    res = client.post("/api/components", json={
        "name": "Delete Me",
        "problem": "prob",
        "solution": "sol",
    })
    cid = res.json()["id"]

    res = client.delete(f"/api/components/{cid}")
    assert res.status_code == 200

    res = client.get(f"/api/components/{cid}")
    assert res.status_code == 404
