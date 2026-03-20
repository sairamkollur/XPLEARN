from fastapi import APIRouter, HTTPException
from app.schemas.quiz import GenerateRequest
from app.services.ai_service import generate_quiz

router = APIRouter()

@router.post("/generate")
async def generate(payload: GenerateRequest):
    return await generate_quiz(payload)