from datetime import date, datetime, time
from fastapi import APIRouter, Depends, Query
from sqlalchemy import select, or_
from sqlalchemy.orm import Session
from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.entities import Application, ApplicationRound, Reminder, Profile

router = APIRouter(tags=["calendar"])


@router.get("/calendar/events")
def calendar_events(
    start: date | None = None,
    end: date | None = None,
    db: Session = Depends(get_db),
    user: Profile = Depends(get_current_user),
):
    start_at = datetime.combine(start, time.min) if start else datetime.utcnow().replace(day=1)
    end_at = datetime.combine(end, time.max) if end else start_at.replace(month=(start_at.month % 12) + 1)
    events = []
    applications = db.scalars(select(Application).where(Application.user_id == user.id, Application.end_date.is_not(None)).where(Application.end_date >= start_at.date(), Application.end_date <= end_at.date())).all()
    for item in applications:
        events.append({"id": f"deadline-{item.id}", "title": f"Deadline: {item.title}", "start": item.end_date.isoformat(), "type": "deadline", "application_id": item.id, "color": "#ef4444"})
    dated_applications = db.scalars(
        select(Application).where(
            Application.user_id == user.id,
            or_(
                Application.applied_date.between(start_at.date(), end_at.date()),
                Application.start_date.between(start_at.date(), end_at.date()),
            ),
        )
    ).all()
    for item in dated_applications:
        if item.applied_date and start_at.date() <= item.applied_date <= end_at.date():
            events.append({"id": f"applied-{item.id}", "title": f"Applied: {item.title}", "start": item.applied_date.isoformat(), "type": "reminder", "application_id": item.id, "color": "#10b981"})
        if item.start_date and start_at.date() <= item.start_date <= end_at.date():
            events.append({"id": f"opening-{item.id}", "title": f"Opens: {item.title}", "start": item.start_date.isoformat(), "type": "reminder", "application_id": item.id, "color": "#10b981"})
    rounds = db.scalars(select(ApplicationRound).where(ApplicationRound.user_id == user.id, ApplicationRound.scheduled_at >= start_at, ApplicationRound.scheduled_at <= end_at)).all()
    for item in rounds:
        color = "#8b5cf6" if "Interview" in item.round_type else "#3b82f6"
        events.append({"id": f"round-{item.id}", "title": item.round_name, "start": item.scheduled_at.isoformat(), "type": "round", "application_id": item.application_id, "round_id": item.id, "color": color})
    reminders = db.scalars(select(Reminder).where(Reminder.user_id == user.id, Reminder.reminder_at >= start_at, Reminder.reminder_at <= end_at)).all()
    for item in reminders:
        events.append({"id": f"reminder-{item.id}", "title": item.title, "start": item.reminder_at.isoformat(), "type": "reminder", "application_id": item.application_id, "color": "#10b981"})
    return events
