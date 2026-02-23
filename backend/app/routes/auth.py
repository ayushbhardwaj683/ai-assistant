from fastapi import APIRouter
from app.services.auth_service import register_user, login_user

router = APIRouter(prefix="/auth")

@router.post("/register")
def register(data: dict):
    return register_user(data["name"], data["email"], data["password"])

@router.post("/login")
def login(data: dict):
    user = login_user(data["email"], data["password"])
    if not user:
        return {"error": "Invalid credentials"}
    return user