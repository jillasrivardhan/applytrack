# Architecture

ApplyTrack is a modular monolith:

```text
Browser
  -> Next.js UI
  -> Supabase Google OAuth session
  -> FastAPI REST API
  -> Supabase JWT JWKS validation
  -> User ownership checks
  -> SQLAlchemy repositories/services
  -> PostgreSQL
```

The frontend owns UI state, validation feedback, navigation, and session handling. The backend owns authentication, authorization, business rules, filtering, analytics, and database writes.

Every private endpoint derives the Supabase user ID from the validated access token. Client-supplied user IDs are never trusted.
