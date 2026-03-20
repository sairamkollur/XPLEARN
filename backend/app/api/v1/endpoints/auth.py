from fastapi import APIRouter, HTTPException
from app.schemas.user import RegisterRequest, LoginRequest
from app.services.auth_service import register_user, login_user, get_profile

router = APIRouter()

@router.post("/register")
def register(data: RegisterRequest):
    return register_user(data)

@router.post("/login")
def login(data: LoginRequest):
    return login_user(data)

@router.get("/profile/{user_id}")
def profile(user_id: str):
    return get_profile(user_id)