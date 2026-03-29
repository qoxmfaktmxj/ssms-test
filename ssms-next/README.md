# SSMS Next

`ssms-next` is the Next.js migration target for the existing `ssms_new` operational console. The current baseline already includes:

- credential login through NextAuth
- tenant-scoped employee list and bulk actions
- pg-boss backed async bulk jobs
- Prisma-backed multi-tenant data access and audit logging

Wave 0 hardens that baseline so the rest of the SSMS modules can be migrated onto it.

## Stack

- Next.js 15 / React 19
- Prisma + PostgreSQL
- NextAuth credentials login
- `pg-boss` for async bulk work
- Vitest + Testing Library

## Local Setup

1. Start Postgres:

```bash
docker compose up -d
```

2. Create your local environment file from `.env.example` and set:

```bash
DATABASE_URL=postgresql://ssms_user:ssms_password@localhost:55433/ssms
NEXTAUTH_SECRET=<long-random-secret>
NEXTAUTH_URL=http://localhost:3000
SEED_PASSWORD=<local-only-seed-password>
PGBOSS_SCHEMA=pgboss
```

3. Apply schema and seed local data:

```bash
npm run db:deploy
npm run db:seed
```

4. Start the app:

```bash
npm run dev
```

The custom `server.ts` bootstraps Next.js and the `pg-boss` workers together. A healthy startup should log queue bootstrap success instead of missing-queue errors.

## Useful Commands

```bash
npm run dev
npm run lint
npm run typecheck
npm run test
npm run build
npx prisma migrate status
```

## Authentication And Seed Data

- The login screen no longer displays default credentials.
- `npm run db:seed` reads `SEED_PASSWORD` from your environment.
- If `SEED_PASSWORD` is missing in a local-only environment, the seed script generates a one-time password and prints it to the console.
- Seeding a non-local environment without `SEED_PASSWORD` is blocked.

## Wave 0 Foundation Targets

- Repair async bulk queue bootstrap in `src/lib/jobs.ts`
- Add a live Postgres-backed async job integration test
- Remove hardcoded credential exposure from seed/login flows
- Replace starter docs with project-specific setup and verification guidance
- Record the migration inventory so future waves do not drift

## Migration Inventory

The current migration inventory and module wave map live in [docs/migration-map.md](./docs/migration-map.md).

## Current Verification Baseline

Wave 0 is expected to keep these commands green:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```
