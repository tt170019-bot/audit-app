-- Baseline for the `templates` table (Checklist Templates).
--
-- The production table was originally created by hand in the Supabase
-- dashboard, so no migration recorded it and the later migrations
-- (20260725… onward) all assume it already exists. This file reconstructs
-- that starting point from the app code (checklist-source.js) and the later
-- migrations, so a fresh Supabase project can be rebuilt by running every
-- file in this folder in order.
--
-- SAFE ON THE EXISTING DATABASE: everything here runs only when `templates`
-- does not exist yet. On production it is a no-op — it never changes the
-- live table or its RLS policies.
--
-- Columns added by later migrations (revision_no, revision_date, division,
-- maturity_scales, template_no, behavior_outcome_assessment) are deliberately
-- NOT created here; those migrations add them.
--
-- DRAFT: reconstructed without access to the live schema. Before relying on
-- it, compare with the real table (Supabase dashboard -> Table Editor, or
-- `supabase db pull`) and correct column types / defaults / policies.

do $$
begin
  if to_regclass('public.templates') is not null then
    raise notice 'templates already exists — baseline skipped';
    return;
  end if;

  create table public.templates (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    filename text,
    sections jsonb not null default '[]'::jsonb,
    items jsonb not null default '[]'::jsonb,
    -- Legacy single-scale shape; superseded by maturity_scales but still read
    -- as a fallback (audit-rules.js deriveMaturityScales).
    maturity_scale jsonb,
    created_by uuid references auth.users(id) on delete set null,
    updated_by uuid references auth.users(id) on delete set null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
  );

  alter table public.templates enable row level security;

  -- Auditors read templates without logging in (anon key).
  create policy "templates_select_all"
    on public.templates for select
    using (true);

  -- Writes use the Registrant's own access token (supabase-client.js
  -- writeRequest), so auth.uid() is the real Registrant and the who-changed-it
  -- stamps can't be forged.
  create policy "templates_insert_authenticated"
    on public.templates for insert
    to authenticated
    with check (created_by = auth.uid() and updated_by = auth.uid());

  create policy "templates_update_authenticated"
    on public.templates for update
    to authenticated
    using (true)
    with check (updated_by = auth.uid());

  -- The delete policy is added by 20260726010000_templates_delete_policy.sql.
end;
$$;
