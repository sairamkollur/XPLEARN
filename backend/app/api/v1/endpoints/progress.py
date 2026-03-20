from fastapi import APIRouter, HTTPException
from app.db.supabase_client import supabase
from datetime import date, datetime

router = APIRouter()

@router.get("/{user_id}")
def get_progress(user_id: str):
    profile = supabase.table("profiles").select(
        "username, total_xp, level, streak_count, last_active"
    ).eq("id", user_id).single().execute()

    if not profile.data:
        raise HTTPException(status_code=404, detail="User not found")

    attempts = supabase.table("quiz_attempts").select(
        "score, total_questions, xp_earned, completed_at"
    ).eq("user_id", user_id).execute()

    badges = supabase.table("user_badges").select(
        "earned_at, badges(name, icon, description)"
    ).eq("user_id", user_id).execute()

    return {
        "profile": profile.data,
        "attempts": attempts.data,
        "badges": badges.data
    }

@router.post("/{user_id}/streak")
def update_streak(user_id: str):
    today = date.today().isoformat()

    profile = supabase.table("profiles").select(
        "streak_count, last_active"
    ).eq("id", user_id).single().execute().data

    last = profile.get("last_active")
    streak = profile.get("streak_count", 0)

    if last:
        last_date = datetime.strptime(last, "%Y-%m-%d").date()
        diff = (date.today() - last_date).days
        if diff == 1:
            streak += 1
        elif diff > 1:
            streak = 1
    else:
        streak = 1

    supabase.table("profiles").update({
        "streak_count": streak,
        "last_active": today
    }).eq("id", user_id).execute()

    return {"streak_count": streak}