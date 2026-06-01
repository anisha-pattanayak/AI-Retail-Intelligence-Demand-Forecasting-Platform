from __future__ import annotations

from fastapi import APIRouter, HTTPException, status

from app.core.security import create_access_token, hash_password, verify_password
from app.models.schemas import TokenResponse, UserLogin, UserProfile, UserRegister


router = APIRouter(prefix="/auth", tags=["auth"])


USERS: dict[str, dict[str, str]] = {
    "executive@retail.ai": {
        "id": "executive",
        "name": "Retail Executive",
        "email": "executive@retail.ai",
        "role": "Business Executive",
        "password_hash": hash_password("retail-demo"),
    },
    "analyst@retail.ai": {
        "id": "analyst",
        "name": "Data Analyst",
        "email": "analyst@retail.ai",
        "role": "Data Analyst",
        "password_hash": hash_password("retail-demo"),
    },
}


@router.post("/login", response_model=TokenResponse)
def login(payload: UserLogin) -> TokenResponse:
    user = USERS.get(payload.email.lower())
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    profile = _profile(user)
    return TokenResponse(
        access_token=create_access_token(user["id"], user["role"]),
        user=profile,
    )


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: UserRegister) -> TokenResponse:
    email = payload.email.lower()
    if email in USERS:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="User already exists",
        )
    user = {
        "id": email.split("@")[0].replace(".", "-"),
        "name": payload.name,
        "email": email,
        "role": payload.role,
        "password_hash": hash_password(payload.password),
    }
    USERS[email] = user
    profile = _profile(user)
    return TokenResponse(
        access_token=create_access_token(user["id"], user["role"]),
        user=profile,
    )


def _profile(user: dict[str, str]) -> UserProfile:
    return UserProfile(
        id=user["id"],
        email=user["email"],
        name=user["name"],
        role=user["role"],  # type: ignore[arg-type]
    )
