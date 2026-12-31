from datetime import datetime
from pydantic import BaseModel, Field
from app.schemas.common import ORMModel


class ReminderCreate(BaseModel):
    application_id: str | None = None
    title: str = Field(min_length=1, max_length=255)
    description: str | None = None
    reminder_at: datetime


class ReminderUpdate(BaseModel):
    application_id: str | None = None
    title: str | None = Field(default=None, min_length=1, max_length=255)
    description: str | None = None
    reminder_at: datetime | None = None
    is_completed: bool | None = None


class ReminderOut(ORMModel):
    id: str
    user_id: str
    application_id: str | None
    title: str
    description: str | None
    reminder_at: datetime
    is_completed: bool
    created_at: datetime
    updated_at: datetime
