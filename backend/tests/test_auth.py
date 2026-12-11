def test_register_user_success(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Test User",
            "email": "test@example.com",
            "password": "strongpassword123"
        }
    )
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "test@example.com"
    assert data["name"] == "Test User"
    assert "id" in data
    assert "password" not in data
    assert "password_hash" not in data


def test_register_duplicate_email_fails(client):
    payload = {
        "name": "Test User",
        "email": "duplicate@example.com",
        "password": "strongpassword123"
    }
    client.post("/api/auth/register", json=payload)
    response = client.post("/api/auth/register", json=payload)
    assert response.status_code == 400
    assert "already registered" in response.json()["detail"].lower()
    
def test_login_success(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Login User",
            "email": "login@example.com",
            "password": "strongpassword123"
        }
    )
    
    response = client.post(
        "/api/auth/login",
        json={
            "email": "login@example.com",
            "password": "strongpassword123"
        }
    )
    
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_login_wrong_password_fails(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Login User",
            "email": "wrongpass@example.com",
            "password": "strongpassword123"
        }
    )
    
    response = client.post(
        "/api/auth/login",
        json={
            "email": "wrongpass@example.com",
            "password": "wrongpassword"
        }
    )
    
    assert response.status_code == 401

def test_protected_route_requires_token(client):
    # POST /api/events requires auth (admin); no token = 401
    response = client.post("/api/events", json={})
    assert response.status_code == 401


def test_protected_route_rejects_invalid_token(client):
    response = client.post(
        "/api/events",
        json={},
        headers={"Authorization": "Bearer invalid.token.here"}
    )
    assert response.status_code == 401


def test_protected_route_accepts_valid_token(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Auth User",
            "email": "authuser@example.com",
            "password": "strongpassword123"
        }
    )
    login = client.post(
        "/api/auth/login",
        json={"email": "authuser@example.com", "password": "strongpassword123"}
    )
    token = login.json()["access_token"]

    response = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    assert response.json()["email"] == "authuser@example.com"