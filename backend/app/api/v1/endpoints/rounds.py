from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.entities import Application, ApplicationRound, ActivityLog, Profile
from app.schemas.round import RoundCreate, RoundUpdate, RoundOut

router = APIRouter(tags=["rounds"])


@router.get("/applications/{application_id}/rounds", response_model=list[RoundOut])
def list_rounds(application_id: str, db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    application = db.scalar(select(Application).where(Application.id == application_id, Application.user_id == user.id))
    if not application:
        raise HTTPException(status_code=404, detail="Application not found.")
    return db.scalars(select(ApplicationRound).where(ApplicationRound.application_id == application_id).order_by(ApplicationRound.sort_order, ApplicationRound.created_at)).all()


@router.post("/applications/{application_id}/rounds", response_model=RoundOut, status_code=201)
def create_round(application_id: str, payload: RoundCreate, db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    application = db.scalar(select(Application).where(Application.id == application_id, Application.user_id == user.id))
    if not application:
        raise HTTPException(status_code=404, detail="Application not found.")
    round_item = ApplicationRound(application_id=application.id, user_id=user.id, **payload.model_dump())
    db.add(round_item)
    db.flush()
    db.add(ActivityLog(user_id=user.id, application_id=application.id, action_type="round_added", description=f"Round added: {round_item.round_name}"))
    db.commit()
    db.refresh(round_item)
    return round_item


@router.patch("/rounds/{round_id}", response_model=RoundOut)
def update_round(round_id: str, payload: RoundUpdate, db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    round_item = db.scalar(select(ApplicationRound).where(ApplicationRound.id == round_id, ApplicationRound.user_id == user.id))
    if not round_item:
        raise HTTPException(status_code=404, detail="Round not found.")
    changes = payload.model_dump(exclude_unset=True)
    for field, value in changes.items():
        setattr(round_item, field, value)
    if round_item.status in ("Completed", "Passed", "Failed") and not round_item.completed_at:
        round_item.completed_at = __import__("datetime").datetime.utcnow()
    db.flush()
    db.add(ActivityLog(user_id=user.id, application_id=round_item.application_id, action_type="round_completed" if round_item.completed_at else "round_updated", description=f"Round updated: {round_item.round_name}"))
    db.commit()
    db.refresh(round_item)
    return round_item


@router.delete("/rounds/{round_id}", status_code=204)
def delete_round(round_id: str, db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    round_item = db.scalar(select(ApplicationRound).where(ApplicationRound.id == round_id, ApplicationRound.user_id == user.id))
    if not round_item:
        raise HTTPException(status_code=404, detail="Round not found.")
    db.delete(round_item)
    db.commit()
