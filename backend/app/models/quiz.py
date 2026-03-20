from pydantic import BaseModel
from typing import Optional, List
from uuid import UUID
from datetime import datetime

class Subject(BaseModel):
    id: UUID
    name: str
    description: Optional[str] = None
    icon: Optional[str] = None
    color: Optional[str] = None

class Quiz(BaseModel):
    id: UUID
    subject_id: UUID
    title: str
    difficulty: str
    xp_reward: int
    is_ai_generated: bool = False
    created_at: datetime

class QuestionPublic(BaseModel):
    id: UUID
    quiz_id: UUID
    question_text: str
    option_a: str
    option_b: str
    option_c: str
    option_d: str

class QuestionFull(QuestionPublic):
    correct_option: str
    explanation: Optional[str] = None

class QuizWithQuestions(BaseModel):
    quiz: Quiz
    questions: List[QuestionPublic]

class QuizAttempt(BaseModel):
    id: UUID
    user_id: UUID
    quiz_id: UUID
    score: int
    total_questions: int
    xp_earned: int
    completed_at: datetime

class QuizResult(BaseModel):
    score: int
    correct: int
    total: int
    xp_earned: int
    new_total_xp: int
    new_level: int
    progress_percent: float
    answers_breakdown: List[dict]
    badges_earned: List[dict] = []