from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy import select
from sqlalchemy.orm import Session
import httpx
from app.core.config import get_settings
from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.entities import Application, Attachment, Profile

router = APIRouter(tags=["attachments"])
MAX_FILE_SIZE = 10 * 1024 * 1024
ALLOWED_TYPES = {"application/pdf", "image/jpeg", "image/png", "text/plain", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"}


@router.get("/applications/{application_id}/attachments")
def list_attachments(application_id: str, db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    application = db.scalar(select(Application).where(Application.id == application_id, Application.user_id == user.id))
    if not application:
        raise HTTPException(status_code=404, detail="Application not found.")
    return db.scalars(select(Attachment).where(Attachment.application_id == application_id).order_by(Attachment.created_at.desc())).all()


@router.post("/applications/{application_id}/attachments")
async def upload_attachment(application_id: str, file: UploadFile = File(...), db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    application = db.scalar(select(Application).where(Application.id == application_id, Application.user_id == user.id))
    if not application:
        raise HTTPException(status_code=404, detail="Application not found.")
    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File exceeds the 10 MB limit.")
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=415, detail="Unsupported file type.")
    settings = get_settings()
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise HTTPException(status_code=503, detail="Attachment storage is not configured.")
    path = f"{user.id}/{application_id}/{file.filename}"
    url = f"{settings.supabase_url}/storage/v1/object/application-attachments/{path}"
    response = httpx.post(url, headers={"Authorization": f"Bearer {settings.supabase_service_role_key}", "apikey": settings.supabase_service_role_key, "Content-Type": file.content_type}, content=content, timeout=30)
    if response.status_code not in (200, 201):
        raise HTTPException(status_code=502, detail="Storage upload failed.")
    attachment = Attachment(user_id=user.id, application_id=application_id, file_name=file.filename or "attachment", storage_path=path, file_type=file.content_type or "application/octet-stream", file_size=len(content))
    db.add(attachment)
    db.commit()
    db.refresh(attachment)
    signed = httpx.post(f"{settings.supabase_url}/storage/v1/object/sign/application-attachments/{path}", headers={"Authorization": f"Bearer {settings.supabase_service_role_key}", "apikey": settings.supabase_service_role_key}, json={"expiresIn": 3600}, timeout=30)
    signed_url = f"{settings.supabase_url}/storage/v1{signed.json()['signedURL']}" if signed.status_code == 200 and signed.json().get("signedURL") else None
    return {"id": attachment.id, "file_name": attachment.file_name, "file_type": attachment.file_type, "file_size": attachment.file_size, "signed_url": signed_url}


@router.delete("/attachments/{attachment_id}", status_code=204)
def delete_attachment(attachment_id: str, db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    attachment = db.scalar(select(Attachment).where(Attachment.id == attachment_id, Attachment.user_id == user.id))
    if not attachment:
        raise HTTPException(status_code=404, detail="Attachment not found.")
    db.delete(attachment)
    db.commit()
