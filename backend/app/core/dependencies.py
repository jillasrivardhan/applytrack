from fastapi import Depends
from sqlalchemy.orm import Session
from app.core.security import verify_supabase_token
from app.db.session import get_db
from app.models.entities import Profile


def get_current_user(
    user_id: str = Depends(verify_supabase_token),
    db: Session = Depends(get_db),
) -> Profile:
    profile = db.get(Profile, user_id)
    if not profile:
        profile = Profile(id=user_id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile
