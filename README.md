# ApplyTrack

ApplyTrack is a multi-user application tracking SaaS. It centralizes applications, selection rounds, reminders, deadlines, email accounts, notifications, calendar events, analytics, and account settings.

## Stack

- Frontend: Next.js App Router, TypeScript, Tailwind CSS, TanStack Query, Supabase Auth
- Backend: FastAPI, SQLAlchemy, Pydantic, Alembic
- Database: Supabase PostgreSQL
- Storage: private Supabase Storage bucket

## Local setup

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

The supplied root `.env.local` is for local convenience. Keep real environment values in `frontend/.env.local`; it is ignored by Git.

### Backend

```powershell
cd backend
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

Copy `backend/.env.example` to `backend/.env` and configure Supabase values before using authenticated API routes.

## Verification

```powershell
cd backend
python -m pytest -q

cd ..\frontend
npm run build
```

## Required external configuration

1. Create or select a Supabase project.
2. Enable Google as an authentication provider.
3. Configure the Google OAuth client and authorized redirect URLs.
4. Add `http://localhost:3000/auth/callback` for local development.
5. Set production callback URLs before deployment.
6. Configure a private Supabase Storage bucket named `application-attachments` to enable uploads.

No database password, service-role key, Google client secret, or production credential is stored in the application source.
