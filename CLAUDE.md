# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Start dev server at http://localhost:3000
npm run build     # Production build (run this to catch type/compile errors)
npm run lint      # ESLint check
```

No test suite is configured yet.

To push schema changes to Supabase:
```bash
supabase db push
```

## Architecture

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui · Supabase (Postgres + Auth + Storage) 

**Two auth systems run in parallel:**
- Student auth: Supabase Auth (`@supabase/ssr`). Browser client in `src/lib/supabase/client.ts`, server client in `src/lib/supabase/server.ts`.
- Admin auth: hardcoded credentials from `ADMIN_USERNAME` / `ADMIN_PASSWORD` env vars. `POST /api/auth/admin` validates and sets an `admin_auth` httpOnly cookie. The `/admin` page reads this cookie server-side; no Supabase session involved.

**Shared logout:** `POST /api/auth/logout` clears both the Supabase session and the `admin_auth` cookie.

**Slot availability** is computed client-side on the registration page by querying the `registrations` table filtered by `camp_month` + `category`, then counting per `time_slot`. The RLS policy `"Public read registrations count"` allows this without auth.

**Business rules live in `src/lib/constants.ts`:** fees per category, time slots, max students per slot (10), and the 5% returning-student discount. Change values there to affect the whole app.

**Database schema** (`supabase/migrations/001_initial_schema.sql`):
- `students` — one row per auth user; `id` is a FK to `auth.users`
- `registrations` — one row per student per camp month (unique constraint on `student_id + camp_month`); stores `fee_paid` at registration time, `classes_completed` (admin-updated)

**Student photo uploads** go to the `student-photos` Supabase Storage bucket (public). Upload happens inside the registration form before the DB insert.

## Environment variables

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
ADMIN_USERNAME
ADMIN_PASSWORD
```

Supabase project ref: `hqsjhijnymoypoowlxah` (ap-southeast-1, Singapore).
