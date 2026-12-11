from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import create_access_token, hash_password, verify_password
from app.models.user import User
from app.schemas.auth import LoginRequest, RegisterRequest

def register_user(db: Session, payload: RegisterRequest) -> User:
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email is already registered",
        )

    user = User(
        name=payload.name,
        email=payload.email.lower(),
        password_hash=hash_password(payload.password),
        role="user",
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

def login_user(db: Session, payload: LoginRequest) -> str:
    user = db.query(User).filter(User.email == payload.email.lower()).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return create_access_token(subject=user.id)

def test_protected_route_requires_token(client):
    response = client.get("/api/events")
    assert response.status_code == 401


def test_protected_route_rejects_invalid_token(client):
    response = client.get(
        "/api/events",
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