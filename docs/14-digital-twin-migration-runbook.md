# Digital Twin Database Migration Runbook

## Important distinction

The repository now has a migration chain for a fresh database:

1. `20261203180000_initial_schema` creates the original platform baseline.
2. `20261203190000_digital_twin_core` creates twin identity, memory, conversations, and messages.
3. `20261203200000_twin_persona_versions` adds versioned persona snapshots.\n4. `20261203210000_twin_model_context_consent` adds explicit opt-in consent for sharing profile and memory context with the AI model.

The baseline migration is intended for a **new empty database**. Do not run it blindly against the existing Render database: the existing platform tables may already have been created outside Prisma Migrate, and the baseline would then fail because those tables exist.

## Fresh database

1. Create an empty PostgreSQL database.
2. Set `DATABASE_URL`.
3. Run `npm ci`.
4. Run `npx prisma validate`.
5. Run `npm run db:generate`.
6. Run `npm run db:deploy`.
7. Run `npm run typecheck`, `npm test`, and `npm run build`.

CI uses a disposable PostgreSQL service and runs this migration chain from empty.

## Existing database created before migration history

Do not assume that an existing database matches the baseline. First obtain a verified backup and inspect its schema, enums, indexes, constraints, and `_prisma_migrations` table.

Only if the existing schema is proven to match the baseline migration exactly, record the baseline as already applied:

```bash
npx prisma migrate resolve --applied 20261203180000_initial_schema
npm run db:deploy
```

If the baseline does not match, create a reviewed reconciliation migration. Do not use `prisma db push`, `prisma migrate reset`, or manual table deletion against shared or production data.

## Current Render preview database

The Render instance `the-agent-network-db` is a temporary free PostgreSQL database scheduled to expire at **2026-12-04 05:51 UTC (08:51 Riyadh)**. Its IP allowlist is empty, so the connected read-only query path cannot inspect it. No migration or deployment has been run against it.

Before expiry, the owner must export/backup any data that matters and decide whether to retain it on a suitable database. Do not upgrade to a paid plan or create replacement paid infrastructure without explicit approval.

## Model provider

The twin chat adapter is disabled unless all required server-side values are configured:

- `TWIN_AI_BASE_URL` (optional; defaults to the OpenAI-compatible API base URL)
- `TWIN_AI_API_KEY`
- `TWIN_AI_MODEL`

Keep credentials out of source control and client-side environment variables. Without the key and model, chat remains in transparent offline mode. Personal profile and memory context are excluded from model requests unless the owner explicitly enables the consent control in their profile. Highly sensitive memories are always excluded. No paid provider is enabled by default.
