from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.entities import EmailAccount, Application, Profile
from app.schemas.email_account import EmailAccountCreate, EmailAccountUpdate, EmailAccountOut

router = APIRouter(prefix="/email-accounts", tags=["email accounts"])


@router.get("", response_model=list[EmailAccountOut])
def list_accounts(db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    return db.scalars(select(EmailAccount).where(EmailAccount.user_id == user.id).order_by(EmailAccount.created_at.desc())).all()


@router.post("", response_model=EmailAccountOut, status_code=201)
def create_account(payload: EmailAccountCreate, db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    existing = db.scalar(select(EmailAccount).where(EmailAccount.user_id == user.id, EmailAccount.email == str(payload.email)))
    if existing:
        raise HTTPException(status_code=409, detail="Email account already exists.")
    if payload.is_default:
        db.query(EmailAccount).filter(EmailAccount.user_id == user.id).update({"is_default": False})
    account = EmailAccount(user_id=user.id, email=str(payload.email), display_name=payload.display_name, is_default=payload.is_default)
    db.add(account)
    db.commit()
    db.refresh(account)
    if payload.is_default:
        user.default_email_account_id = account.id
        db.commit()
    return account


@router.patch("/{account_id}", response_model=EmailAccountOut)
def update_account(account_id: str, payload: EmailAccountUpdate, db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    account = db.scalar(select(EmailAccount).where(EmailAccount.id == account_id, EmailAccount.user_id == user.id))
    if not account:
        raise HTTPException(status_code=404, detail="Email account not found.")
    changes = payload.model_dump(exclude_unset=True)
    if "is_default" in changes and changes["is_default"]:
        db.query(EmailAccount).filter(EmailAccount.user_id == user.id).update({"is_default": False})
    for field, value in changes.items():
        setattr(account, field, str(value) if field == "email" else value)
    db.commit()
    db.refresh(account)
    if account.is_default:
        user.default_email_account_id = account.id
        db.commit()
    return account


@router.delete("/{account_id}", status_code=204)
def delete_account(account_id: str, db: Session = Depends(get_db), user: Profile = Depends(get_current_user)):
    account = db.scalar(select(EmailAccount).where(EmailAccount.id == account_id, EmailAccount.user_id == user.id))
    if not account:
        raise HTTPException(status_code=404, detail="Email account not found.")
    referenced = db.scalar(select(Application.id).where(Application.email_account_id == account.id).limit(1))
    if referenced:
        raise HTTPException(status_code=409, detail="Reassign applications before deleting this email account.")
    db.delete(account)
    db.commit()
