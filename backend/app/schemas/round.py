from datetime import datetime
from pydantic import BaseModel, Field
from app.schemas.common import ORMModel


class RoundCreate(BaseModel):
    round_name: str = Field(min_length=1, max_length=255)
    round_type: str
    scheduled_at: datetime | None = None
    meeting_url: str | None = Field(default=None, max_length=2000)
    status: str = "Pending"
    result: str | None = None
    notes: str | None = None
    sort_order: int = 0


class RoundUpdate(BaseModel):
    round_name: str | None = Field(default=None, min_length=1, max_length=255)
    round_type: str | None = None
    scheduled_at: datetime | None = None
    meeting_url: str | None = Field(default=None, max_length=2000)
    status: str | None = None
    result: str | None = None
    notes: str | None = None
    sort_order: int | None = None
    completed_at: datetime | None = None


class RoundOut(ORMModel):
    id: str
    application_id: str
    user_id: str
    round_name: str
    round_type: str
    scheduled_at: datetime | None
    meeting_url: str | None
    status: str
    result: str | None
    notes: str | None
    completed_at: datetime | None
    sort_order: int
    created_at: datetime
    updated_at: datetime
