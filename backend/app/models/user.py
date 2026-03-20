from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import date
from uuid import UUID

class UserProfile(BaseModel):
    id: UUID
    username: str
    email: str
    avatar_url: Optional[str] = None
    total_xp: int = 0
    level: int = 1
    streak_count: int = 0
    last_active: Optional[date] = None

class UserPublic(BaseModel):
    id: UUID
    username: str
    avatar_url: Optional[str] = None
    total_xp: int
    level: int
    streak_count: int

class Badge(BaseModel):
    id: UUID
    name: str
    description: str
    icon: str
    condition_type: str
    condition_value: int

class UserBadge(BaseModel):
    id: UUID
    user_id: UUID
    badge: Badge
    earned_at: str

class XPLog(BaseModel):
    id: UUID
    user_id: UUID
    xp_amount: int
    reason: str
    created_at: str

class LeaderboardEntry(BaseModel):
    username: str
    avatar_url: Optional[str] = None
    total_xp: int
    level: int
    streak_count: int

class LevelInfo(BaseModel):
    current_level: int
    current_xp: int
    xp_for_next_level: int
    xp_progress: int
    progress_percent: float

def get_level_info(xp: int) -> LevelInfo:
    thresholds = [0, 100, 250, 500, 1000, 2000, 3500, 5000, 7500, 10000]
    level = 1
    for i, t in enumerate(reversed(thresholds)):
        if xp >= t:
            level = len(thresholds) - i
            break

    current_threshold = thresholds[min(level - 1, len(thresholds) - 1)]
    next_threshold = thresholds[min(level, len(thresholds) - 1)]
    xp_progress = xp - current_threshold
    xp_needed = next_threshold - current_threshold
    percent = round((xp_progress / xp_needed) * 100, 1) if xp_needed > 0 else 100.0

    return LevelInfo(
        current_level=level,
        current_xp=xp,
        xp_for_next_level=next_threshold,
        xp_progress=xp_progress,
        progress_percent=min(percent, 100.0)
    )