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
    
def test_admin_can_delete_event(client, admin_token):
    resp = client.post(
        "/api/events",
        json=valid_event_payload(event_code="DEL001"),
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    event_id = resp.json()["id"]

    response = client.delete(
        f"/api/events/{event_id}",
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert response.status_code == 204


def test_normal_user_cannot_create_event(client, normal_token):
    response = client.post(
        "/api/events",
        json=valid_event_payload(event_code="NORMAL123"),
        headers={"Authorization": f"Bearer {normal_token}"}
    )
    assert response.status_code == 403

def test_normal_user_cannot_delete_event(client, normal_token, admin_token):
    resp = client.post(
        "/api/events",
        json=valid_event_payload(event_code="DEL002"),
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    event_id = resp.json()["id"]

    response = client.delete(
        f"/api/events/{event_id}",
        headers={"Authorization": f"Bearer {normal_token}"},
    )
    assert response.status_code == 403
    
def test_delete_nonexistent_event_404(client, admin_token):
    response = client.delete(
        "/api/events/999999",
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert response.status_code == 404
    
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
    
def test_list_events_returns_upcoming_only(client, admin_token):
    # Past event (should NOT be returned)
    client.post(
        "/api/events",
        json=valid_event_payload(
            event_code="PAST001",
            event_datetime="2020-01-01T10:00:00Z"
        ),
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    # Future event (SHOULD be returned)
    client.post(
        "/api/events",
        json=valid_event_payload(
            event_code="FUTURE001",
            event_datetime="2027-06-15T18:00:00Z"
        ),
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    response = client.get("/api/events")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["event_code"] == "FUTURE001"


def test_search_events_by_name(client, admin_token):
    client.post(
        "/api/events",
        json=valid_event_payload(event_code="JAZZ01", name="Jazz Night"),
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    client.post(
        "/api/events",
        json=valid_event_payload(event_code="ROCK01", name="Rock Concert"),
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    response = client.get("/api/events/search?name=jazz")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["event_code"] == "JAZZ01"


def test_search_events_by_category(client, admin_token):
    client.post(
        "/api/events",
        json=valid_event_payload(event_code="CAT01", category="concert"),
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    client.post(
        "/api/events",
        json=valid_event_payload(event_code="CAT02", category="sports"),
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    response = client.get("/api/events/search?category=sports")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["event_code"] == "CAT02"


def test_search_events_by_price_range(client, admin_token):
    client.post(
        "/api/events",
        json=valid_event_payload(event_code="CHEAP01", ticket_price=100),
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    client.post(
        "/api/events",
        json=valid_event_payload(event_code="EXPENSIVE01", ticket_price=5000),
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    response = client.get("/api/events/search?min_price=500&max_price=6000")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["event_code"] == "EXPENSIVE01"
    
def test_admin_can_add_seats(client, admin_token):
    resp = client.post(
        "/api/events",
        json=valid_event_payload(event_code="ADDST001"),
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    event_id = resp.json()["id"]

    response = client.post(
        f"/api/events/{event_id}/add-seats",
        json={"seats": 50},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["total_seats"] == 150
    assert data["available_seats"] == 150


def test_add_seats_requires_admin(client, normal_token):
    response = client.post(
        "/api/events/1/add-seats",
        json={"seats": 10},
        headers={"Authorization": f"Bearer {normal_token}"},
    )
    assert response.status_code == 403
    
def test_admin_can_update_event(client, admin_token):
    resp = client.post(
        "/api/events",
        json=valid_event_payload(event_code="UPD001"),
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    event_id = resp.json()["id"]

    response = client.put(
        f"/api/events/{event_id}",
        json={"name": "Updated Name", "venue": "Updated Venue"},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Updated Name"
    assert data["venue"] == "Updated Venue"
    assert data["event_code"] == "UPD001"  # unchanged


def test_update_to_existing_event_code_rejected(client, admin_token):
    e1 = client.post(
        "/api/events",
        json=valid_event_payload(event_code="UPDUQ01"),
        headers={"Authorization": f"Bearer {admin_token}"},
    ).json()
    client.post(
        "/api/events",
        json=valid_event_payload(event_code="UPDUQ02"),
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    response = client.put(
        f"/api/events/{e1['id']}",
        json={"event_code": "UPDUQ02"},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert response.status_code == 409


def test_update_with_same_code_allowed(client, admin_token):
    e = client.post(
        "/api/events",
        json=valid_event_payload(event_code="SELFCODE"),
        headers={"Authorization": f"Bearer {admin_token}"},
    ).json()

    # Updating its own code to itself should be fine
    response = client.put(
        f"/api/events/{e['id']}",
        json={"event_code": "SELFCODE", "name": "Renamed"},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert response.status_code == 200


def test_normal_user_cannot_update_event(client, normal_token, admin_token):
    e = client.post(
        "/api/events",
        json=valid_event_payload(event_code="UPDNOADMIN"),
        headers={"Authorization": f"Bearer {admin_token}"},
    ).json()

    response = client.put(
        f"/api/events/{e['id']}",
        json={"name": "Hacked"},
        headers={"Authorization": f"Bearer {normal_token}"},
    )
    assert response.status_code == 403


def test_update_nonexistent_event_404(client, admin_token):
    response = client.put(
        "/api/events/999999",
        json={"name": "Ghost"},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert response.status_code == 404