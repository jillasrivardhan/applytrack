from datetime import datetime
from pydantic import BaseModel
from app.schemas.common import ORMModel


class UserUpdate(BaseModel):
    full_name: str | None = None
    avatar_url: str | None = None
    timezone: str | None = None
    theme_preference: str | None = None
    date_format: str | None = None
    default_email_account_id: str | None = None


class UserOut(ORMModel):
    id: str
    full_name: str | None
    avatar_url: str | None
    timezone: str
    theme_preference: str
    date_format: str
    default_email_account_id: str | None
    created_at: datetime
    updated_at: datetime
