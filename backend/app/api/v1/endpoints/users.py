from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.entities import Profile
from app.schemas.user import UserOut, UserUpdate

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me", response_model=UserOut)
def get_me(profile: Profile = Depends(get_current_user)):
    return profile


@router.patch("/me", response_model=UserOut)
def update_me(payload: UserUpdate, db: Session = Depends(get_db), profile: Profile = Depends(get_current_user)):
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(profile, field, value)
    db.commit()
    db.refresh(profile)
    return profile


@router.delete("/me", status_code=204)
def delete_me(db: Session = Depends(get_db), profile: Profile = Depends(get_current_user)):
    db.delete(profile)
    db.commit()
