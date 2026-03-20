from fastapi import APIRouter
from app.api.v1.endpoints import auth, quiz, leaderboard, progress, ai

router = APIRouter()

router.include_router(auth.router, prefix="/auth", tags=["Auth"])
router.include_router(quiz.router, prefix="/quiz", tags=["Quiz"])
router.include_router(leaderboard.router, prefix="/leaderboard", tags=["Leaderboard"])
router.include_router(progress.router, prefix="/progress", tags=["Progress"])
router.include_router(ai.router, prefix="/ai", tags=["AI"])