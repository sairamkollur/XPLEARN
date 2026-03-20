from app.db.supabase_client import supabase
from app.schemas.user import RegisterRequest, LoginRequest
from fastapi import HTTPException

def register_user(data: RegisterRequest):
    try:
        res = supabase.auth.sign_up({
            "email": data.email,
            "password": data.password,
            "options": {"data": {"username": data.username}}
        })
        if res.user is None:
            raise HTTPException(status_code=400, detail="Registration failed")
        return {"message": "Registered! Check email to confirm.", "user_id": res.user.id}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

def login_user(data: LoginRequest):
    try:
        res = supabase.auth.sign_in_with_password({
            "email": data.email,
            "password": data.password
        })
        if res.user is None:
            raise HTTPException(status_code=401, detail="Invalid credentials")
        return {
            "access_token": res.session.access_token,
            "user": {
                "id": res.user.id,
                "email": res.user.email,
                "username": res.user.user_metadata.get("username", "")
            }
        }
    except Exception as e:
        raise HTTPException(status_code=401, detail=str(e))

def get_profile(user_id: str):
    res = supabase.table("profiles").select("*").eq("id", user_id).single().execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="User not found")
    return res.data