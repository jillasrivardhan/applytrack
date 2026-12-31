from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select, func, or_
from sqlalchemy.orm import Session
from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.entities import Application, EmailAccount, ActivityLog, Profile
from app.schemas.application import ApplicationCreate, ApplicationUpdate, ApplicationOut

router = APIRouter(prefix="/applications", tags=["applications"])


@router.get("", response_model=dict)
def list_applications(
    db: Session = Depends(get_db),
    user: Profile = Depends(get_current_user),
    search: str | None = None,
    status: str | None = None,
    opportunity_type: str | None = None,
    email_account_id: str | None = None,
    applied_from: date | None = None,
    applied_to: date | None = None,
    deadline_from: date | None = None,
    deadline_to: date | None = None,
    sort: str = "recent",
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
):
    query = select(Application).where(Application.user_id == user.id)
    if search:
        pattern = f"%{search}%"
        query = query.where(or_(Application.title.ilike(pattern), Application.organization.ilike(pattern), Application.opportunity_type.ilike(pattern)))
    if status:
        query = query.where(Application.status == status)
    if opportunity_type:
        query = query.where(Application.opportunity_type == opportunity_type)
    if email_account_id:
        query = query.where(Application.email_account_id == email_account_id)
    if applied_from:
        query = query.where(Application.applied_date >= applied_from)
    if applied_to:
        query = query.where(Application.applied_date <= applied_to)
    if deadline_from:
        query = query.where(Application.end_date >= deadline_from)
    if deadline_to:
        query = query.where(Application.end_date <= deadline_to)
    count_query = select(func.count()).select_from(query.subquery())
    total = db.scalar(count_query) or 0
    sort_map = {
        "recent": Application.created_at.desc(),
        "updated": Application.updated_at.desc(),
        "applied": Application.applied_date.desc().nulls_last(),
        "deadline": Application.end_date.asc().nulls_last(),
        "organization": Application.organization.asc(),
    }
    query = query.order_by(sort_map.get(sort, Application.created_at.desc())).offset((page - 1) * page_size).limit(page_size)
    items = db.scalars(query).all()
    serialized = [
        {
            "id": item.id,
            "user_id": item.user_id,
            "email_account_id": item.email_account_id,
            "title": item.title,
            "organization": item.organization,
            "application_url": item.application_url,
            "opportunity_type": item.opportunity_type,
            "start_date": item.start_date.isoformat() if item.start_date else None,
            "end_date": item.end_date.isoformat() if item.end_date else None,
            "applied_date": item.applied_date.isoformat() if item.applied_date else None,
            "status": item.status,
            "description": item.description,
            "notes": item.notes,
            "archived": item.archived,
            "created_at": item.created_at.isoformat(),
            "updated_at": item.updated_at.isoformat(),
        }
        for item in items
    ]
    return {"items": serialized, "total": total, "page": page, "page_size": page_size}


@router.post("", response_model=ApplicationOut, status_code=201)
def create_application(payload: ApplicationCreate, db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    try:
        payload.validate_dates()
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    if payload.email_account_id:
        account = db.scalar(select(EmailAccount).where(EmailAccount.id == payload.email_account_id, EmailAccount.user_id == user.id))
        if not account:
            raise HTTPException(status_code=422, detail="Email account not found.")
    application = Application(user_id=user.id, **payload.model_dump())
    db.add(application)
    db.flush()
    db.add(ActivityLog(user_id=user.id, application_id=application.id, action_type="created", description="Application created"))
    db.commit()
    db.refresh(application)
    return application


@router.get("/{application_id}", response_model=ApplicationOut)
def get_application(application_id: str, db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    application = db.scalar(select(Application).where(Application.id == application_id, Application.user_id == user.id))
    if not application:
        raise HTTPException(status_code=404, detail="Application not found.")
    return application


@router.patch("/{application_id}", response_model=ApplicationOut)
def update_application(application_id: str, payload: ApplicationUpdate, db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    application = db.scalar(select(Application).where(Application.id == application_id, Application.user_id == user.id))
    if not application:
        raise HTTPException(status_code=404, detail="Application not found.")
    changes = payload.model_dump(exclude_unset=True)
    if "email_account_id" in changes and changes["email_account_id"]:
        account = db.scalar(select(EmailAccount).where(EmailAccount.id == changes["email_account_id"], EmailAccount.user_id == user.id))
        if not account:
            raise HTTPException(status_code=422, detail="Email account not found.")
    old_status = application.status
    for field, value in changes.items():
        setattr(application, field, value)
    if application.start_date and application.end_date and application.end_date < application.start_date:
        raise HTTPException(status_code=422, detail="Closing date cannot be before opening date.")
    action = "status_changed" if "status" in changes and changes["status"] != old_status else "updated"
    db.flush()
    db.add(ActivityLog(user_id=user.id, application_id=application.id, action_type=action, description=f"Status changed from {old_status} to {application.status}" if action == "status_changed" else "Application updated"))
    db.commit()
    db.refresh(application)
    return application


@router.delete("/{application_id}", status_code=204)
def delete_application(application_id: str, db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    application = db.scalar(select(Application).where(Application.id == application_id, Application.user_id == user.id))
    if not application:
        raise HTTPException(status_code=404, detail="Application not found.")
    db.delete(application)
    db.commit()
