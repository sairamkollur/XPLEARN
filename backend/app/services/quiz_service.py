from app.db.supabase_client import supabase
from fastapi import HTTPException
from typing import Dict
import math

def get_all_quizzes():
    res = supabase.table("quizzes").select("*, subjects(name, icon, color)").execute()
    return res.data

def get_quiz_questions(quiz_id: str):
    quiz = supabase.table("quizzes").select("*").eq("id", quiz_id).single().execute()
    if not quiz.data:
        return None
    questions = supabase.table("questions").select(
        "id, question_text, option_a, option_b, option_c, option_d"
    ).eq("quiz_id", quiz_id).execute()
    return {"quiz": quiz.data, "questions": questions.data}

def submit_quiz(quiz_id: str, user_id: str, answers: Dict[str, str]):
    questions = supabase.table("questions").select("*").eq("quiz_id", quiz_id).execute()
    quiz = supabase.table("quizzes").select("*").eq("id", quiz_id).single().execute()

    if not quiz.data:
        raise HTTPException(status_code=404, detail="Quiz not found")

    total = len(questions.data)
    if total == 0:
        raise HTTPException(status_code=400, detail="Quiz has no questions")

    correct = sum(
        1 for q in questions.data
        if answers.get(q["id"]) == q["correct_option"]
    )

    score_pct = math.floor((correct / total) * 100)
    xp_earned = math.floor((score_pct / 100) * quiz.data["xp_reward"])

    # Save attempt
    supabase.table("quiz_attempts").insert({
        "user_id": user_id,
        "quiz_id": quiz_id,
        "score": score_pct,
        "total_questions": total,
        "xp_earned": xp_earned
    }).execute()

    # Update XP + level
    profile = supabase.table("profiles").select("total_xp").eq("id", user_id).single().execute()
    new_xp = profile.data["total_xp"] + xp_earned
    new_level = _get_level(new_xp)

    supabase.table("profiles").update({
        "total_xp": new_xp,
        "level": new_level,
        "last_active": "now()"
    }).eq("id", user_id).execute()

    # Log XP
    supabase.table("xp_history").insert({
        "user_id": user_id,
        "xp_amount": xp_earned,
        "reason": f"Completed: {quiz.data['title']}"
    }).execute()

    # Check badges
    badges_earned = _check_and_award_badges(user_id, new_xp, new_level)

    # Level progress
    thresholds = [0, 100, 250, 500, 1000, 2000, 3500, 5000, 7500, 10000]
    current_threshold = thresholds[min(new_level - 1, len(thresholds) - 1)]
    next_threshold = thresholds[min(new_level, len(thresholds) - 1)]
    xp_progress = new_xp - current_threshold
    xp_needed = next_threshold - current_threshold
    progress_percent = round((xp_progress / xp_needed) * 100, 1) if xp_needed > 0 else 100.0

    return {
        "score": score_pct,
        "correct": correct,
        "total": total,
        "xp_earned": xp_earned,
        "new_total_xp": new_xp,
        "new_level": new_level,
        "progress_percent": min(progress_percent, 100.0),
        "badges_earned": badges_earned
    }

def _get_level(xp: int) -> int:
    thresholds = [0, 100, 250, 500, 1000, 2000, 3500, 5000, 7500, 10000]
    for i, t in enumerate(reversed(thresholds)):
        if xp >= t:
            return len(thresholds) - i
    return 1

def _check_and_award_badges(user_id: str, total_xp: int, level: int) -> list:
    earned = []
    all_badges = supabase.table("badges").select("*").execute().data
    user_badges = supabase.table("user_badges").select("badge_id").eq("user_id", user_id).execute().data
    owned_ids = {b["badge_id"] for b in user_badges}

    attempts = supabase.table("quiz_attempts").select("id").eq("user_id", user_id).execute().data
    quizzes_completed = len(attempts)

    for badge in all_badges:
        if badge["id"] in owned_ids:
            continue
        should_earn = False
        ct = badge["condition_type"]
        cv = badge["condition_value"]

        if ct == "quizzes_completed" and quizzes_completed >= cv:
            should_earn = True
        elif ct == "total_xp" and total_xp >= cv:
            should_earn = True
        elif ct == "level" and level >= cv:
            should_earn = True

        if should_earn:
            supabase.table("user_badges").insert({
                "user_id": user_id,
                "badge_id": badge["id"]
            }).execute()
            earned.append(badge)

    return earned