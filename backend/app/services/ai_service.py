from app.db.supabase_client import supabase
from app.schemas.quiz import GenerateRequest
from app.core.config import settings
from fastapi import HTTPException
import httpx
import json

async def generate_quiz(data: GenerateRequest):
    prompt = f"""Generate {data.num_questions} multiple choice questions about "{data.topic}" in {data.subject}.
Difficulty: {data.difficulty}

Return ONLY a valid JSON array, no explanation, no markdown:
[
  {{
    "question_text": "...",
    "option_a": "...",
    "option_b": "...",
    "option_c": "...",
    "option_d": "...",
    "correct_option": "a",
    "explanation": "..."
  }}
]"""

    async with httpx.AsyncClient() as client:
        response = await client.post(
            "https://openrouter.ai/api/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {settings.OPENROUTER_API_KEY}",
                "Content-Type": "application/json"
            },
            json={
                "model": settings.OPENROUTER_MODEL,
                "messages": [{"role": "user", "content": prompt}]
            },
            timeout=30.0
        )

    result = response.json()
    raw = result["choices"][0]["message"]["content"]
    raw = raw.strip().removeprefix("```json").removeprefix("```").removesuffix("```").strip()

    try:
        questions = json.loads(raw)
    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="AI returned invalid JSON")

    subject_res = supabase.table("subjects").select("id").eq("name", data.subject).single().execute()
    if not subject_res.data:
        raise HTTPException(status_code=404, detail=f"Subject '{data.subject}' not found")

    xp_map = {"easy": 10, "medium": 20, "hard": 35}
    quiz_res = supabase.table("quizzes").insert({
        "subject_id": subject_res.data["id"],
        "title": f"AI Quiz: {data.topic}",
        "difficulty": data.difficulty,
        "xp_reward": xp_map.get(data.difficulty, 20),
        "is_ai_generated": True
    }).execute()

    quiz_id = quiz_res.data[0]["id"]
    for q in questions:
        q["quiz_id"] = quiz_id

    supabase.table("questions").insert(questions).execute()
    return {"quiz_id": quiz_id, "questions": questions, "title": f"AI Quiz: {data.topic}"}