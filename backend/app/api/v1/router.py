from fastapi import APIRouter
from app.api.v1.endpoints import users, email_accounts, applications, rounds, reminders, dashboard, calendar, attachments

api_router = APIRouter()
api_router.include_router(users.router)
api_router.include_router(email_accounts.router)
api_router.include_router(applications.router)
api_router.include_router(rounds.router)
api_router.include_router(reminders.router)
api_router.include_router(dashboard.router)
api_router.include_router(calendar.router)
api_router.include_router(attachments.router)
