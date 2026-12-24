# Cloud storage setup

The application currently stores resource data in the browser. This document prepares the private Supabase backend; it does not connect or upload anything by itself.

## What the schema creates

- A private, per-user resource table with folders, tags, pin/archive flags, and timestamps.
- Row Level Security (RLS) policies that restrict each signed-in user to their own resources.
- A resource-version table for future revision history.
- A private file bucket with per-user path restrictions and a 25 MB per-file limit.

## Setup sequence

1. Create a Supabase project in the Supabase dashboard. Choose a strong database password and keep it private.
2. Open **SQL Editor** in that project.
3. Run the migration in [0001_initial_schema.sql](../supabase/migrations/0001_initial_schema.sql).
4. In **Project Settings → API**, copy the Project URL and the publishable/anon key.
5. Add these environment variables to the Vercel project under **Settings → Environment Variables** for Production and Preview:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (use the publishable key; never use the secret/service-role key)
6. Add the same values to a local `.env.local` only if local development is needed. Never commit `.env.local`.
7. Redeploy after adding the variables.

## Security rules

- Do not put a Supabase service-role key in a `NEXT_PUBLIC_*` variable or browser code.
- Do not disable RLS to make a query work.
- Keep the storage bucket private. Upload object paths must start with the signed-in user's UUID.
- The current app does not yet use these tables. Do not delete browser data after provisioning; cloud migration must be implemented and verified first.
- Export a JSON backup before any future migration. The import workflow merges new IDs and does not overwrite matching existing resources.

## Current status

Schema and setup instructions are prepared in source control. A Supabase project, environment variables, authentication flow, and verified cloud synchronization are still required before resources are stored in the cloud.
