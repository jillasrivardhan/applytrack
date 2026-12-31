# Deployment

## Frontend on Vercel

Set:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_API_URL`

Use the production frontend URL as the Supabase OAuth redirect origin.

## Backend

Build the included Docker image or deploy `backend/app` to a Python-capable host:

```powershell
docker build -t applytrack-api .
docker run --env-file backend/.env -p 8000:8000 applytrack-api
```

Set all backend values from `backend/.env.example`. Configure HTTPS CORS origins explicitly.

## Database

Use Supabase PostgreSQL and run Alembic migrations before application startup. Production migrations must not be replaced by manual table changes.

## OAuth

Configure Google Cloud OAuth consent and credentials, then enable Google in Supabase Auth. Authorized redirect URLs must include both local and production frontend callback URLs.

## Storage

Create a private `application-attachments` bucket. Configure RLS or server-side service-role access. Never expose the service-role key in Next.js browser code.
