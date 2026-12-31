# Database

PostgreSQL tables:

- profiles
- email_accounts
- applications
- application_rounds
- reminders
- notifications
- activity_logs
- attachments

Key relationships:

- profile 1:N email accounts
- profile 1:N applications
- email account 1:N applications
- application 1:N rounds, reminders, notifications, attachments, activity logs
- reminder 1:N one persisted notification

UUIDs are used for primary keys. Foreign keys use cascade or set-null behavior appropriate to the relationship. User and status/date indexes support authorization and filtering. Migrations are managed by Alembic.

## Supabase RLS

SQLAlchemy uses a privileged backend connection where configured. The backend therefore enforces ownership on every collection and resource query. If RLS is enabled, policies must use Supabase JWT claims or an explicitly propagated authenticated role. The service-role key must remain server-side only.
