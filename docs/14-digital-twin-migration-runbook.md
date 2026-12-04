# SQLite Database Runbook

## Database choice

The application now uses SQLite through Prisma. PostgreSQL is no longer used by this application branch. The previously provisioned PostgreSQL database is intentionally left untouched and is not connected to this application.

## Local development

1. Install dependencies with `npm install`.
2. Set `DATABASE_URL="file:./dev.db"` in `.env`.
3. Run `npm run db:generate`.
4. Run `npm run db:deploy` to create/update the local SQLite schema.
5. Run `npm run dev`.

The local database file is `prisma/dev.db` and should be backed up like any other local data file. Do not commit it.

## Render preview

The free Render preview uses `DATABASE_URL=file:/tmp/the-agent-network.db`. This is intentionally ephemeral storage. Data may be lost whenever Render restarts, rebuilds, or replaces the instance. Do not use it for important personal records or production accounts. No persistent disk or paid resource is being created.

At process start, Prisma applies the current schema with `prisma db push`. This is suitable only for this disposable preview database; do not point it at the old PostgreSQL database or any database containing data that must be retained.

## Limitations

SQLite is appropriate for a single-instance, low-traffic prototype. It is not configured here for multi-instance production use. Back up the local database file regularly. The Render preview is for testing only.
