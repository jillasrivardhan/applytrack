# API

Base URL: `/api/v1`

Protected routes require `Authorization: Bearer <Supabase access token>`.

## Resources

- `GET/PATCH /users/me`
- `GET/POST /applications`
- `GET/PATCH/DELETE /applications/{id}`
- `GET/POST /email-accounts`
- `PATCH/DELETE /email-accounts/{id}`
- `GET/POST /applications/{id}/rounds`
- `PATCH/DELETE /rounds/{id}`
- `GET/POST/PATCH/DELETE /reminders`
- `POST /reminders/{id}/snooze`
- `GET/PATCH /notifications/{id}`
- `GET /dashboard/summary`
- `GET /dashboard/analytics`
- `GET /calendar/events`
- `GET/POST /applications/{id}/attachments`
- `DELETE /attachments/{id}`

Health endpoint: `GET /health`

OpenAPI documentation is served by FastAPI at `/docs` and `/openapi.json`.
