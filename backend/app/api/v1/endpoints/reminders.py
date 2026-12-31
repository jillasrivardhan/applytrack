from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.entities import Application, Notification, Reminder, Profile
from app.schemas.reminder import ReminderCreate, ReminderUpdate, ReminderOut

router = APIRouter(tags=["reminders"])


@router.get("/reminders", response_model=list[ReminderOut])
def list_reminders(db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    return db.scalars(select(Reminder).where(Reminder.user_id == user.id).order_by(Reminder.reminder_at)).all()


@router.post("/reminders", response_model=ReminderOut, status_code=201)
def create_reminder(payload: ReminderCreate, db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    if payload.application_id:
        application = db.scalar(select(Application).where(Application.id == payload.application_id, Application.user_id == user.id))
        if not application:
            raise HTTPException(status_code=404, detail="Application not found.")
    reminder = Reminder(user_id=user.id, **payload.model_dump())
    db.add(reminder)
    db.commit()
    db.refresh(reminder)
    return reminder


@router.patch("/reminders/{reminder_id}", response_model=ReminderOut)
def update_reminder(reminder_id: str, payload: ReminderUpdate, db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    reminder = db.scalar(select(Reminder).where(Reminder.id == reminder_id, Reminder.user_id == user.id))
    if not reminder:
        raise HTTPException(status_code=404, detail="Reminder not found.")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(reminder, field, value)
    db.commit()
    db.refresh(reminder)
    return reminder


@router.delete("/reminders/{reminder_id}", status_code=204)
def delete_reminder(reminder_id: str, db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    reminder = db.scalar(select(Reminder).where(Reminder.id == reminder_id, Reminder.user_id == user.id))
    if not reminder:
        raise HTTPException(status_code=404, detail="Reminder not found.")
    db.delete(reminder)
    db.commit()


@router.post("/reminders/{reminder_id}/snooze", response_model=ReminderOut)
def snooze_reminder(reminder_id: str, minutes: int = 30, db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    reminder = db.scalar(select(Reminder).where(Reminder.id == reminder_id, Reminder.user_id == user.id))
    if not reminder:
        raise HTTPException(status_code=404, detail="Reminder not found.")
    reminder.reminder_at = max(reminder.reminder_at, datetime.utcnow()) + timedelta(minutes=minutes)
    db.commit()
    db.refresh(reminder)
    return reminder


@router.get("/notifications", response_model=list[dict])
def list_notifications(db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    notifications = db.scalars(select(Notification).where(Notification.user_id == user.id).order_by(Notification.created_at.desc())).all()
    return [dict(id=n.id, title=n.title, message=n.message, notification_type=n.notification_type, is_read=n.is_read, application_id=n.application_id, created_at=n.created_at.isoformat()) for n in notifications]


@router.patch("/notifications/{notification_id}", response_model=dict)
def update_notification(notification_id: str, db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    notification = db.scalar(select(Notification).where(Notification.id == notification_id, Notification.user_id == user.id))
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found.")
    notification.is_read = True
    db.commit()
    return dict(id=notification.id, title=notification.title, message=notification.message, notification_type=notification.notification_type, is_read=True)


@router.delete("/notifications/{notification_id}", status_code=204)
def delete_notification(notification_id: str, db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    notification = db.scalar(select(Notification).where(Notification.id == notification_id, Notification.user_id == user.id))
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found.")
    db.delete(notification)
    db.commit()


@router.post("/notifications/mark-all-read", response_model=dict)
def mark_all_notifications_read(db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    unread = db.scalars(select(Notification).where(Notification.user_id == user.id, Notification.is_read == False)).all()
    for notification in unread:
        notification.is_read = True
    db.commit()
    return {"updated": len(unread)}


@router.post("/reminders/process-due", status_code=200)
def process_due_reminders(db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    due = db.scalars(select(Reminder).where(Reminder.user_id == user.id, Reminder.is_completed == False, Reminder.reminder_at <= datetime.utcnow())).all()
    created = 0
    for reminder in due:
        exists = db.scalar(select(Notification).where(Notification.reminder_id == reminder.id))
        if not exists:
            db.add(Notification(user_id=user.id, application_id=reminder.application_id, reminder_id=reminder.id, title="Reminder due", message=reminder.title, notification_type="reminder"))
            created += 1
    db.commit()
    return {"created": created}
