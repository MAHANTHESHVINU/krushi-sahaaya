-- Run this in the Supabase SQL Editor for the shared version.
-- Guest access is intentional for the village pilot. Optional email auth is also supported by the app.

create table if not exists public.workers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  status text not null default 'approved' check (status in ('pending', 'approved', 'rejected')),
  name text not null,
  phone text not null,
  village text not null,
  skill text not null,
  team text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  status text not null default 'approved' check (status in ('pending', 'approved', 'rejected')),
  work_type text not null,
  location text not null,
  count text not null,
  wage text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  applicant_id uuid references auth.users(id) on delete set null,
  applicant_name text not null,
  applicant_phone text not null,
  message text,
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now()
);

alter table public.workers enable row level security;
alter table public.jobs enable row level security;

grant select, insert on public.workers to anon;
grant select, insert on public.jobs to anon;
grant select, insert on public.workers to authenticated;
grant select, insert on public.jobs to authenticated;
grant update on public.workers to authenticated;
grant update on public.jobs to authenticated;
grant update, delete on public.workers to authenticated;
grant update, delete on public.jobs to authenticated;
grant insert on public.applications to anon;
grant insert, select, update on public.applications to authenticated;

-- Existing installations can be upgraded safely with these statements.
alter table public.workers add column if not exists owner_id uuid references auth.users(id) on delete set null;
alter table public.jobs add column if not exists owner_id uuid references auth.users(id) on delete set null;
alter table public.workers add column if not exists status text not null default 'approved';
alter table public.jobs add column if not exists status text not null default 'approved';
alter table public.workers alter column status set default 'pending';
alter table public.jobs alter column status set default 'pending';

create policy "public can read workers" on public.workers for select to anon using (true);
create policy "public can create workers" on public.workers for insert to anon with check (true);
create policy "public can read jobs" on public.jobs for select to anon using (true);
create policy "public can create jobs" on public.jobs for insert to anon with check (true);
create policy "signed in users can read workers" on public.workers for select to authenticated using (true);
create policy "signed in users can create workers" on public.workers for insert to authenticated with check (true);
create policy "signed in users can read jobs" on public.jobs for select to authenticated using (true);
create policy "signed in users can create jobs" on public.jobs for insert to authenticated with check (true);
create policy "admins can update workers" on public.workers for update to authenticated using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin') with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
create policy "admins can update jobs" on public.jobs for update to authenticated using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin') with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
create policy "owners can edit workers" on public.workers for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "owners can edit jobs" on public.jobs for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "owners can delete workers" on public.workers for delete to authenticated using (owner_id = auth.uid());
create policy "owners can delete jobs" on public.jobs for delete to authenticated using (owner_id = auth.uid());
alter table public.applications enable row level security;
create policy "anyone can submit applications" on public.applications for insert to anon, authenticated with check (true);
create policy "job owners can read applications" on public.applications for select to authenticated using (exists (select 1 from public.jobs where jobs.id = applications.job_id and jobs.owner_id = auth.uid()));
