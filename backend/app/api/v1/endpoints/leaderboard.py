from fastapi import APIRouter
from app.db.supabase_client import supabase

router = APIRouter()

@router.get("/")
def get_leaderboard():
    res = supabase.table("profiles").select(
        "username, total_xp, level, streak_count"
    ).order("total_xp", desc=True).limit(10).execute()

    leaderboard = []
    for i, user in enumerate(res.data):
        leaderboard.append({
            "rank": i + 1,
            "username": user["username"],
            "total_xp": user["total_xp"],
            "level": user["level"],
            "streak_count": user["streak_count"]
        })

    return leaderboard