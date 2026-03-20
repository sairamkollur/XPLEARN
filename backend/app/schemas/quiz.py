from pydantic import BaseModel, field_validator
from typing import Dict, List, Optional
from uuid import UUID

class AnswerItem(BaseModel):
    question_id: str
    selected_option: str

class QuizSubmitIn(BaseModel):
    quiz_id: str
    user_id: str
    answers: Dict[str, str]  # {question_id: selected_option}

class QuizResultOut(BaseModel):
    score: int
    correct: int
    total: int
    xp_earned: int
    new_total_xp: int
    new_level: int
    progress_percent: float

class GenerateRequest(BaseModel):
    subject: str
    topic: str
    difficulty: str = "medium"
    num_questions: int = 5

    @field_validator("difficulty")
    @classmethod
    def valid_difficulty(cls, v):
        if v not in ["easy", "medium", "hard"]:
            raise ValueError("Difficulty must be easy, medium or hard")
        return v

    @field_validator("num_questions")
    @classmethod
    def valid_count(cls, v):
        if not 1 <= v <= 10:
            raise ValueError("num_questions must be between 1 and 10")
        return v