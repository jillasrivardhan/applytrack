from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.db.session import Base, get_db
from app.core.dependencies import get_current_user
from app.models.entities import Profile


engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
TestingSessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
Base.metadata.create_all(bind=engine)


def override_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


current_user = {"id": "user-a"}


def override_user():
    db = TestingSessionLocal()
    profile = db.get(Profile, current_user["id"])
    if not profile:
        profile = Profile(id=current_user["id"])
        db.add(profile)
        db.commit()
        db.refresh(profile)
    db.close()
    return Profile(id=current_user["id"])


app.dependency_overrides[get_db] = override_db
app.dependency_overrides[get_current_user] = override_user
client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200


def test_application_crud_and_cross_user_isolation():
    created = client.post("/api/v1/applications", json={"title":"Backend Engineer","organization":"Acme","opportunity_type":"Full-time Job","status":"Applied"})
    assert created.status_code == 201
    application_id = created.json()["id"]
    assert client.get(f"/api/v1/applications/{application_id}").status_code == 200

    current_user["id"] = "user-b"
    assert client.get(f"/api/v1/applications/{application_id}").status_code == 404
    assert client.patch(f"/api/v1/applications/{application_id}", json={"status":"Selected"}).status_code == 404
    assert client.delete(f"/api/v1/applications/{application_id}").status_code == 404


def test_application_collection_serializes_plain_items():
    current_user["id"] = "collection-test-user"
    created = client.post("/api/v1/applications", json={"title":"Developer","organization":"Example","opportunity_type":"Full-time Job","status":"Applied"})
    assert created.status_code == 201
    response = client.get("/api/v1/applications?page_size=100")
    assert response.status_code == 200
    body = response.json()
    assert body["total"] >= 1
    assert body["items"][0]["title"] == "Developer"


def test_email_account_duplicate():
    current_user["id"] = "email-test-user"
    first = client.post("/api/v1/email-accounts", json={"email":"test@example.com","is_default":True})
    assert first.status_code == 201
    duplicate = client.post("/api/v1/email-accounts", json={"email":"test@example.com","is_default":False})
    assert duplicate.status_code == 409


def test_reminder_and_notification_owned_actions():
    current_user["id"] = "reminder-test-user"
    reminder = client.post("/api/v1/reminders", json={"title":"Call recruiter","reminder_at":"2027-01-05T09:00:00Z"})
    assert reminder.status_code == 201
    reminder_id = reminder.json()["id"]
    assert client.patch(f"/api/v1/reminders/{reminder_id}", json={"is_completed": True}).status_code == 200
    assert client.delete(f"/api/v1/reminders/{reminder_id}").status_code == 204
