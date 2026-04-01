create type public.payment_attempt_status as enum (
  'pending',
  'cancelled',
  'failed',
  'succeeded'
);

create table public.payment_attempts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  initiated_by_user_id uuid not null references public."user" (id) on delete restrict,
  provider text not null default 'toss',
  order_id text not null,
  payment_key text,
  plan_code text not null,
  amount integer not null,
  status public.payment_attempt_status not null default 'pending',
  failure_code text,
  failure_message text,
  raw_payload jsonb,
  cancelled_at timestamptz,
  failed_at timestamptz,
  succeeded_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index payment_attempts_order_id_unique_idx
  on public.payment_attempts (order_id);

create index payment_attempts_workspace_idx
  on public.payment_attempts (workspace_id, created_at desc);

create trigger set_payment_attempts_updated_at
before update on public.payment_attempts
for each row execute function public.set_updated_at();

alter table public.payment_attempts enable row level security;

create policy "payment_attempts_select_workspace_members"
on public.payment_attempts
for select
using (public.is_workspace_member(workspace_id));

create policy "payment_attempts_insert_workspace_admins"
on public.payment_attempts
for insert
with check (public.has_workspace_role(workspace_id, array['owner', 'admin']));

create policy "payment_attempts_update_workspace_admins"
on public.payment_attempts
for update
using (public.has_workspace_role(workspace_id, array['owner', 'admin']))
with check (public.has_workspace_role(workspace_id, array['owner', 'admin']));
