from datetime import datetime
from pydantic import BaseModel, EmailStr
from app.schemas.common import ORMModel


class EmailAccountCreate(BaseModel):
    email: EmailStr
    display_name: str | None = None
    is_default: bool = False


class EmailAccountUpdate(BaseModel):
    email: EmailStr | None = None
    display_name: str | None = None
    is_default: bool | None = None


class EmailAccountOut(ORMModel):
    id: str
    user_id: str
    email: str
    display_name: str | None
    is_default: bool
    created_at: datetime
    updated_at: datetime
