from datetime import date, datetime
from pydantic import BaseModel, Field, HttpUrl
from app.schemas.common import ORMModel


OPPORTUNITY_TYPES = ["Internship", "Full-time Job", "Part-time Job", "Hackathon", "Scholarship", "Training Program", "Certification", "Other"]
STATUSES = ["Not Applied", "Applied", "Assessment", "Shortlisted", "Interview", "Selected", "Rejected", "Withdrawn", "On Hold"]


class ApplicationCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    organization: str = Field(min_length=1, max_length=255)
    application_url: str | None = Field(default=None, max_length=2000)
    opportunity_type: str
    email_account_id: str | None = None
    start_date: date | None = None
    end_date: date | None = None
    applied_date: date | None = None
    status: str = "Not Applied"
    description: str | None = None
    notes: str | None = None

    def validate_dates(self) -> "ApplicationCreate":
        if self.start_date and self.end_date and self.end_date < self.start_date:
            raise ValueError("Closing date cannot be before opening date.")
        if self.opportunity_type not in OPPORTUNITY_TYPES:
            raise ValueError("Invalid opportunity type.")
        if self.status not in STATUSES:
            raise ValueError("Invalid application status.")
        return self


class ApplicationUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=255)
    organization: str | None = Field(default=None, min_length=1, max_length=255)
    application_url: str | None = Field(default=None, max_length=2000)
    opportunity_type: str | None = None
    email_account_id: str | None = None
    start_date: date | None = None
    end_date: date | None = None
    applied_date: date | None = None
    status: str | None = None
    description: str | None = None
    notes: str | None = None
    archived: bool | None = None


class ApplicationOut(ORMModel):
    id: str
    user_id: str
    email_account_id: str | None
    title: str
    organization: str
    application_url: str | None
    opportunity_type: str
    start_date: date | None
    end_date: date | None
    applied_date: date | None
    status: str
    description: str | None
    notes: str | None
    archived: bool
    created_at: datetime
    updated_at: datetime
