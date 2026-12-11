import pytest
from datetime import datetime, timezone, timedelta

from app.models.user import User
from app.core.security import hash_password


@pytest.fixture
def normal_user(db_session):
    user = User(
        name="Booker",
        email="booker@test.com",
        password_hash=hash_password("strongpassword123"),
        role="user",
    )
    db_session.add(user)
    db_session.commit()
    return user


@pytest.fixture
def user_token(client, normal_user):
    response = client.post(
        "/api/auth/login",
        json={"email": "booker@test.com", "password": "strongpassword123"},
    )
    return response.json()["access_token"]


@pytest.fixture
def admin_token(client, db_session):
    admin = User(
        name="Admin",
        email="bookingadmin@test.com",
        password_hash=hash_password("adminpass123"),
        role="admin",
    )
    db_session.add(admin)
    db_session.commit()
    resp = client.post(
        "/api/auth/login",
        json={"email": "bookingadmin@test.com", "password": "adminpass123"},
    )
    return resp.json()["access_token"]


@pytest.fixture
def event(client, admin_token):
    future = (datetime.now(timezone.utc) + timedelta(days=30)).isoformat()
    resp = client.post(
        "/api/events",
        json={
            "event_code": "BOOK001",
            "name": "Bookable Event",
            "venue": "Test Venue",
            "category": "concert",
            "event_datetime": future,
            "ticket_price": 1000.00,
            "total_seats": 100,
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    return resp.json()


def test_book_tickets_success(client, user_token, event):
    response = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 3},
        headers={"Authorization": f"Bearer {user_token}"},
    )
    assert response.status_code == 201
    data = response.json()
    assert data["tickets"] == 3
    assert float(data["total_price"]) == 3000.00
    assert data["status"] == "confirmed"


def test_booking_decrements_available_seats(client, user_token, event):
    client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 3},
        headers={"Authorization": f"Bearer {user_token}"},
    )
    resp = client.get(f"/api/events")
    events = resp.json()
    updated = next(e for e in events if e["id"] == event["id"])
    assert updated["available_seats"] == 97


def test_booking_zero_tickets_rejected(client, user_token, event):
    response = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 0},
        headers={"Authorization": f"Bearer {user_token}"},
    )
    assert response.status_code in (400, 422)


def test_booking_negative_tickets_rejected(client, user_token, event):
    response = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": -1},
        headers={"Authorization": f"Bearer {user_token}"},
    )
    assert response.status_code in (400, 422)


def test_booking_more_than_available_rejected(client, user_token, event):
    response = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 101},
        headers={"Authorization": f"Bearer {user_token}"},
    )
    assert response.status_code == 400
    # seats should be unchanged
    resp = client.get("/api/events")
    updated = next(e for e in resp.json() if e["id"] == event["id"])
    assert updated["available_seats"] == 100


def test_booking_past_event_rejected(client, admin_token, user_token):
    past = (datetime.now(timezone.utc) - timedelta(days=1)).isoformat()
    resp = client.post(
        "/api/events",
        json={
            "event_code": "PAST999",
            "name": "Past Event",
            "venue": "Nowhere",
            "category": "concert",
            "event_datetime": past,
            "ticket_price": 500.00,
            "total_seats": 50,
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    past_id = resp.json()["id"]
    response = client.post(
        f"/api/events/{past_id}/book",
        json={"tickets": 1},
        headers={"Authorization": f"Bearer {user_token}"},
    )
    assert response.status_code == 400


def test_booking_unauthenticated_rejected(client, event):
    response = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 1},
    )
    assert response.status_code == 401
    
def test_user_sees_only_own_bookings(client, user_token, admin_token):
    # Admin creates an event
    future = (datetime.now(timezone.utc) + timedelta(days=30)).isoformat()
    event = client.post(
        "/api/events",
        json={
            "event_code": "OWN001",
            "name": "Own Event",
            "venue": "Venue",
            "category": "concert",
            "event_datetime": future,
            "ticket_price": 500.0,
            "total_seats": 10,
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    ).json()

    # User 1 books
    client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 2},
        headers={"Authorization": f"Bearer {user_token}"},
    )

    # Register user 2 and book
    client.post(
        "/api/auth/register",
        json={"name": "U2", "email": "u2@example.com", "password": "strongpassword123"},
    )
    u2_token = client.post(
        "/api/auth/login",
        json={"email": "u2@example.com", "password": "strongpassword123"},
    ).json()["access_token"]
    client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 1},
        headers={"Authorization": f"Bearer {u2_token}"},
    )

    # User 1 should only see their own booking
    response = client.get(
        "/api/bookings/me",
        headers={"Authorization": f"Bearer {user_token}"},
    )
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["tickets"] == 2


def test_cancel_booking_success(client, user_token, event):
    booking = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 3},
        headers={"Authorization": f"Bearer {user_token}"},
    ).json()

    response = client.post(
        f"/api/bookings/{booking['id']}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "cancelled"


def test_cancel_restores_seats(client, user_token, event):
    booking = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 3},
        headers={"Authorization": f"Bearer {user_token}"},
    ).json()

    client.post(
        f"/api/bookings/{booking['id']}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    resp = client.get("/api/events")
    updated = next(e for e in resp.json() if e["id"] == event["id"])
    assert updated["available_seats"] == 100


def test_cancel_twice_rejected(client, user_token, event):
    booking = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 1},
        headers={"Authorization": f"Bearer {user_token}"},
    ).json()

    client.post(
        f"/api/bookings/{booking['id']}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )
    response = client.post(
        f"/api/bookings/{booking['id']}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )
    assert response.status_code == 400


def test_cancel_other_users_booking_forbidden(client, user_token, event, admin_token):
    # Admin books (admin can also book)
    admin_booking = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 1},
        headers={"Authorization": f"Bearer {admin_token}"},
    ).json()

    # Regular user tries to cancel admin's booking
    response = client.post(
        f"/api/bookings/{admin_booking['id']}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )
    assert response.status_code == 403
    
def test_user_sees_only_own_bookings(client, user_token, admin_token):
    # Admin creates an event
    future = (datetime.now(timezone.utc) + timedelta(days=30)).isoformat()
    event = client.post(
        "/api/events",
        json={
            "event_code": "OWN001",
            "name": "Own Event",
            "venue": "Venue",
            "category": "concert",
            "event_datetime": future,
            "ticket_price": 500.0,
            "total_seats": 10,
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    ).json()

    # User 1 books
    client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 2},
        headers={"Authorization": f"Bearer {user_token}"},
    )

    # Register user 2 and book
    client.post(
        "/api/auth/register",
        json={"name": "U2", "email": "u2@example.com", "password": "strongpassword123"},
    )
    u2_token = client.post(
        "/api/auth/login",
        json={"email": "u2@example.com", "password": "strongpassword123"},
    ).json()["access_token"]
    client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 1},
        headers={"Authorization": f"Bearer {u2_token}"},
    )

    # User 1 should only see their own booking
    response = client.get(
        "/api/bookings/me",
        headers={"Authorization": f"Bearer {user_token}"},
    )
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["tickets"] == 2


def test_cancel_booking_success(client, user_token, event):
    booking = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 3},
        headers={"Authorization": f"Bearer {user_token}"},
    ).json()

    response = client.post(
        f"/api/bookings/{booking['id']}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "cancelled"


def test_cancel_restores_seats(client, user_token, event):
    booking = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 3},
        headers={"Authorization": f"Bearer {user_token}"},
    ).json()

    client.post(
        f"/api/bookings/{booking['id']}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    resp = client.get("/api/events")
    updated = next(e for e in resp.json() if e["id"] == event["id"])
    assert updated["available_seats"] == 100


def test_cancel_twice_rejected(client, user_token, event):
    booking = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 1},
        headers={"Authorization": f"Bearer {user_token}"},
    ).json()

    client.post(
        f"/api/bookings/{booking['id']}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )
    response = client.post(
        f"/api/bookings/{booking['id']}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )
    assert response.status_code == 400


def test_cancel_other_users_booking_forbidden(client, user_token, event, admin_token):
    # Admin books (admin can also book)
    admin_booking = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 1},
        headers={"Authorization": f"Bearer {admin_token}"},
    ).json()

    # Regular user tries to cancel admin's booking
    response = client.post(
        f"/api/bookings/{admin_booking['id']}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )
    assert response.status_code == 403