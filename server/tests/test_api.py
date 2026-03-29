"""Tests for API endpoints using FastAPI test client."""

import pytest
from httpx import AsyncClient, ASGITransport

from app.main import app


@pytest.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as c:
        yield c


@pytest.mark.asyncio
async def test_health(client):
    resp = await client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"


@pytest.mark.asyncio
async def test_request_code(client):
    resp = await client.post(
        "/api/v1/auth/request-code",
        json={"phone_hash": "a" * 64},
    )
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"


@pytest.mark.asyncio
async def test_verify_invalid_code(client):
    resp = await client.post(
        "/api/v1/auth/verify",
        json={
            "phone_hash": "b" * 64,
            "code": "000000",
            "public_key": "-----BEGIN PGP PUBLIC KEY BLOCK-----\ntest\n-----END PGP PUBLIC KEY BLOCK-----",
        },
    )
    assert resp.status_code == 400


@pytest.mark.asyncio
async def test_lookup_empty(client):
    resp = await client.post(
        "/api/v1/directory/lookup",
        json={"phone_hashes": ["c" * 64]},
    )
    assert resp.status_code == 200
    assert resp.json()["contacts"] == []
