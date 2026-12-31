from datetime import datetime, timedelta
from fastapi import APIRouter, Depends
from sqlalchemy import select, func
from sqlalchemy.orm import Session
from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.entities import Application, ApplicationRound, Reminder, EmailAccount, Profile

router = APIRouter(tags=["dashboard"])


@router.get("/dashboard/summary")
def summary(db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    applications = db.scalars(select(Application).where(Application.user_id == user.id)).all()
    status_counts = {status: sum(1 for item in applications if item.status == status) for status in ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"]}
    now = datetime.utcnow()
    deadlines = [item for item in applications if item.end_date and item.end_date >= now.date() and item.status not in ("Selected", "Rejected", "Withdrawn")]
    rounds = db.scalars(select(ApplicationRound).where(ApplicationRound.user_id == user.id, ApplicationRound.scheduled_at >= now).order_by(ApplicationRound.scheduled_at).limit(10)).all()
    reminders = db.scalars(select(Reminder).where(Reminder.user_id == user.id, Reminder.is_completed == False, Reminder.reminder_at >= now).order_by(Reminder.reminder_at).limit(10)).all()
    return {
        "total": len(applications),
        "applied": status_counts["Applied"],
        "shortlisted": status_counts["Shortlisted"],
        "interviews": status_counts["Interview"],
        "selected": status_counts["Selected"],
        "rejected": status_counts["Rejected"],
        "upcoming_deadlines": [{"id": item.id, "title": item.title, "organization": item.organization, "date": item.end_date.isoformat()} for item in sorted(deadlines, key=lambda x: x.end_date)[:10]],
        "upcoming_rounds": [{"id": item.id, "application_id": item.application_id, "title": item.round_name, "type": item.round_type, "date": item.scheduled_at.isoformat()} for item in rounds],
        "upcoming_reminders": [{"id": item.id, "title": item.title, "date": item.reminder_at.isoformat(), "application_id": item.application_id} for item in reminders],
        "recent": [{"id": item.id, "title": item.title, "organization": item.organization, "status": item.status, "applied_date": item.applied_date.isoformat() if item.applied_date else None, "email_account_id": item.email_account_id} for item in sorted(applications, key=lambda x: x.created_at, reverse=True)[:8]],
    }


@router.get("/dashboard/analytics")
def analytics(db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    applications = db.scalars(select(Application).where(Application.user_id == user.id)).all()
    status_distribution = {}
    opportunity_distribution = {}
    email_distribution = {}
    monthly = {}
    for item in applications:
        status_distribution[item.status] = status_distribution.get(item.status, 0) + 1
        opportunity_distribution[item.opportunity_type] = opportunity_distribution.get(item.opportunity_type, 0) + 1
        email_distribution[item.email_account_id or "No email"] = email_distribution.get(item.email_account_id or "No email", 0) + 1
        if item.applied_date:
            key = item.applied_date.strftime("%Y-%m")
            monthly[key] = monthly.get(key, 0) + 1
    submitted = sum(1 for item in applications if item.status not in ("Not Applied",))
    selected = sum(1 for item in applications if item.status == "Selected")
    return {
        "status_distribution": [{"name": key, "value": value} for key, value in status_distribution.items()],
        "opportunity_distribution": [{"name": key, "value": value} for key, value in opportunity_distribution.items()],
        "email_distribution": [{"name": key, "value": value} for key, value in email_distribution.items()],
        "monthly_activity": [{"month": key, "value": value} for key, value in sorted(monthly.items())],
        "conversion_metrics": {"submitted": submitted, "selected": selected, "conversion_rate": round((selected / submitted * 100) if submitted else 0, 1)},
    }
