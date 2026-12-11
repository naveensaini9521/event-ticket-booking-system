import pytest
from app.models.user import User
from app.core.security import hash_password


@pytest.fixture
def admin_user(db_session):
    admin = User(
        name="Admin",
        email="admin@test.com",
        password_hash=hash_password("adminpass123"),
        role="admin",
    )
    db_session.add(admin)
    db_session.commit()
    return admin


@pytest.fixture
def admin_token(client, admin_user):
    response = client.post(
        "/api/auth/login",
        json={"email": "admin@test.com", "password": "adminpass123"}
    )
    return response.json()["access_token"]


@pytest.fixture
def normal_token(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Normal User",
            "email": "normal@test.com",
            "password": "strongpassword123"
        }
    )
    response = client.post(
        "/api/auth/login",
        json={"email": "normal@test.com", "password": "strongpassword123"}
    )
    return response.json()["access_token"]


def valid_event_payload(**overrides):
    payload = {
        "event_code": "ROCK2027",
        "name": "Rock Music Festival",
        "venue": "Jaipur Exhibition Centre",
        "category": "concert",
        "event_datetime": "2027-06-15T18:00:00Z",
        "ticket_price": 1000.00,
        "total_seats": 100,
    }
    payload.update(overrides)
    return payload


def test_admin_can_create_event(client, admin_token):
    response = client.post(
        "/api/events",
        json=valid_event_payload(),
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 201
    data = response.json()
    assert data["event_code"] == "ROCK2027"
    assert data["available_seats"] == 100
    assert data["total_seats"] == 100


def test_normal_user_cannot_create_event(client, normal_token):
    response = client.post(
        "/api/events",
        json=valid_event_payload(event_code="NORMAL123"),
        headers={"Authorization": f"Bearer {normal_token}"}
    )
    assert response.status_code == 403


def test_duplicate_event_code_rejected(client, admin_token):
    client.post(
        "/api/events",
        json=valid_event_payload(),
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    response = client.post(
        "/api/events",
        json=valid_event_payload(name="Another Event"),
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 409
    assert "already exists" in response.json()["detail"].lower()


def test_invalid_category_rejected(client, admin_token):
    response = client.post(
        "/api/events",
        json=valid_event_payload(event_code="BADCAT", category="party"),
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 422