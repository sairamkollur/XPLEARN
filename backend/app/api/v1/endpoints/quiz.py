from fastapi import APIRouter, HTTPException
from app.schemas.quiz import QuizSubmitIn, QuizResultOut
from app.services.quiz_service import (
    get_all_quizzes,
    get_quiz_questions,
    submit_quiz
)
from app.db.supabase_client import supabase

router = APIRouter()

@router.get("/subjects")
def get_subjects():
    res = supabase.table("subjects").select("*").execute()
    return res.data

@router.get("/subject/{subject_id}")
def get_quizzes_by_subject(subject_id: str):
    res = supabase.table("quizzes").select("*").eq("subject_id", subject_id).execute()
    return res.data

@router.get("/")
def list_quizzes():
    return get_all_quizzes()

@router.get("/{quiz_id}/questions")
def fetch_questions(quiz_id: str):
    result = get_quiz_questions(quiz_id)
    if not result:
        raise HTTPException(status_code=404, detail="Quiz not found")
    return result

@router.post("/submit", response_model=QuizResultOut)
def submit(payload: QuizSubmitIn):
    return submit_quiz(
        quiz_id=payload.quiz_id,
        user_id=payload.user_id,
        answers=payload.answers
    )