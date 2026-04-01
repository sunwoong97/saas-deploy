create extension if not exists pgcrypto;

create type public.workspace_member_role as enum (
  'owner',
  'admin',
  'editor',
  'viewer'
);

create type public.workspace_plan_code as enum (
  'free',
  'pro',
  'enterprise'
);

create type public.note_status as enum (
  'draft',
  'published',
  'archived',
  'trashed'
);

create type public.attachment_kind as enum (
  'file',
  'image',
  'audio',
  'video',
  'link'
);

create type public.note_link_source as enum (
  'manual',
  'ai'
);

create type public.share_access_level as enum (
  'view',
  'edit'
);

create type public.subscription_status as enum (
  'trialing',
  'active',
  'past_due',
  'canceled',
  'incomplete',
  'unpaid'
);

create table public."user" (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text not null,
  avatar_url text,
  bio text,
  locale text,
  timezone text,
  email_confirmed_at timestamptz,
  last_sign_in_at timestamptz,
  auth_raw_user_meta_data jsonb not null default '{}'::jsonb,
  onboarded_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index user_email_unique_idx
  on public."user" ((lower(email)))
  where email is not null;

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references public."user" (id) on delete cascade,
  name text not null,
  slug text,
  description text,
  plan_code public.workspace_plan_code not null default 'free',
  is_personal boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index workspaces_slug_unique_idx
  on public.workspaces ((lower(slug)))
  where slug is not null;

create unique index workspaces_personal_owner_unique_idx
  on public.workspaces (owner_user_id)
  where is_personal = true;

create table public.workspace_members (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references public."user" (id) on delete cascade,
  role public.workspace_member_role not null default 'viewer',
  invited_by_user_id uuid references public."user" (id) on delete set null,
  joined_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now()),
  primary key (workspace_id, user_id)
);

create index workspace_members_user_idx
  on public.workspace_members (user_id);

create table public.folders (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  parent_folder_id uuid references public.folders (id) on delete cascade,
  created_by_user_id uuid references public."user" (id) on delete set null,
  name text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index folders_workspace_idx
  on public.folders (workspace_id);

create index folders_parent_idx
  on public.folders (parent_folder_id);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  folder_id uuid references public.folders (id) on delete set null,
  owner_user_id uuid not null references public."user" (id) on delete cascade,
  created_by_user_id uuid references public."user" (id) on delete set null,
  last_edited_by_user_id uuid references public."user" (id) on delete set null,
  title text not null default '',
  excerpt text,
  content text not null default '',
  editor_format text not null default 'rich_text',
  status public.note_status not null default 'draft',
  is_pinned boolean not null default false,
  cover_image_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  last_edited_at timestamptz not null default timezone('utc', now())
);

create index notes_workspace_idx
  on public.notes (workspace_id);

create index notes_folder_idx
  on public.notes (folder_id);

create index notes_owner_idx
  on public.notes (owner_user_id);

create index notes_workspace_updated_idx
  on public.notes (workspace_id, updated_at desc);

create table public.note_versions (
  id uuid primary key default gen_random_uuid(),
  note_id uuid not null references public.notes (id) on delete cascade,
  version_number integer not null,
  title text not null,
  excerpt text,
  content text not null,
  editor_format text not null,
  status public.note_status not null,
  created_by_user_id uuid references public."user" (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  unique (note_id, version_number)
);

create index note_versions_note_idx
  on public.note_versions (note_id, version_number desc);

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  created_by_user_id uuid references public."user" (id) on delete set null,
  name text not null,
  color text not null default '#2563eb',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index tags_workspace_name_unique_idx
  on public.tags (workspace_id, lower(name));

create table public.note_tags (
  note_id uuid not null references public.notes (id) on delete cascade,
  tag_id uuid not null references public.tags (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (note_id, tag_id)
);

create index note_tags_tag_idx
  on public.note_tags (tag_id);

create table public.note_attachments (
  id uuid primary key default gen_random_uuid(),
  note_id uuid not null references public.notes (id) on delete cascade,
  uploaded_by_user_id uuid references public."user" (id) on delete set null,
  kind public.attachment_kind not null default 'file',
  storage_bucket text not null,
  storage_path text not null,
  file_name text not null,
  mime_type text,
  file_size_bytes bigint,
  public_url text,
  created_at timestamptz not null default timezone('utc', now())
);

create index note_attachments_note_idx
  on public.note_attachments (note_id);

create table public.note_links (
  id uuid primary key default gen_random_uuid(),
  from_note_id uuid not null references public.notes (id) on delete cascade,
  to_note_id uuid not null references public.notes (id) on delete cascade,
  source public.note_link_source not null default 'manual',
  strength numeric(5,4),
  created_by_user_id uuid references public."user" (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  constraint note_links_not_self check (from_note_id <> to_note_id)
);

create unique index note_links_unique_idx
  on public.note_links (from_note_id, to_note_id, source);

create index note_links_to_note_idx
  on public.note_links (to_note_id);

create table public.favorite_notes (
  user_id uuid not null references public."user" (id) on delete cascade,
  note_id uuid not null references public.notes (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, note_id)
);

create index favorite_notes_note_idx
  on public.favorite_notes (note_id);

create table public.note_share_links (
  id uuid primary key default gen_random_uuid(),
  note_id uuid not null references public.notes (id) on delete cascade,
  created_by_user_id uuid not null references public."user" (id) on delete cascade,
  token text not null default encode(gen_random_bytes(24), 'hex'),
  access_level public.share_access_level not null default 'view',
  allow_download boolean not null default true,
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (token)
);

create index note_share_links_note_idx
  on public.note_share_links (note_id);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  plan_code public.workspace_plan_code not null,
  status public.subscription_status not null,
  billing_provider text not null default 'manual',
  provider_customer_id text,
  provider_subscription_id text,
  current_period_start timestamptz,
  current_period_end timestamptz,
  trial_ends_at timestamptz,
  cancel_at_period_end boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index subscriptions_provider_subscription_id_unique_idx
  on public.subscriptions (provider_subscription_id)
  where provider_subscription_id is not null;

create index subscriptions_workspace_idx
  on public.subscriptions (workspace_id, created_at desc);

create table public.billing_invoices (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid not null references public.subscriptions (id) on delete cascade,
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  provider_invoice_id text,
  status text not null,
  amount_due integer not null default 0,
  amount_paid integer not null default 0,
  currency text not null default 'krw',
  paid_at timestamptz,
  receipt_url text,
  raw_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create unique index billing_invoices_provider_invoice_unique_idx
  on public.billing_invoices (provider_invoice_id)
  where provider_invoice_id is not null;

create index billing_invoices_workspace_idx
  on public.billing_invoices (workspace_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create or replace function public.workspace_member_has_role(
  p_workspace_id uuid,
  p_roles public.workspace_member_role[]
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = p_workspace_id
      and wm.user_id = auth.uid()
      and wm.role = any (p_roles)
  );
$$;

create or replace function public.is_workspace_member(p_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = p_workspace_id
      and wm.user_id = auth.uid()
  );
$$;

create or replace function public.can_access_note(p_note_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.notes n
    join public.workspace_members wm
      on wm.workspace_id = n.workspace_id
    where n.id = p_note_id
      and wm.user_id = auth.uid()
  );
$$;

create or replace function public.can_edit_note(p_note_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.notes n
    join public.workspace_members wm
      on wm.workspace_id = n.workspace_id
    where n.id = p_note_id
      and wm.user_id = auth.uid()
      and wm.role = any (array['owner', 'admin', 'editor']::public.workspace_member_role[])
  );
$$;

create or replace function public.handle_auth_user_upsert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_display_name text;
begin
  v_display_name := coalesce(
    nullif(new.raw_user_meta_data ->> 'display_name', ''),
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'name', ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'New User'
  );

  insert into public."user" (
    id,
    email,
    display_name,
    avatar_url,
    email_confirmed_at,
    last_sign_in_at,
    auth_raw_user_meta_data
  )
  values (
    new.id,
    new.email,
    v_display_name,
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture'),
    new.email_confirmed_at,
    new.last_sign_in_at,
    coalesce(new.raw_user_meta_data, '{}'::jsonb)
  )
  on conflict (id) do update
  set
    email = excluded.email,
    display_name = excluded.display_name,
    avatar_url = excluded.avatar_url,
    email_confirmed_at = excluded.email_confirmed_at,
    last_sign_in_at = excluded.last_sign_in_at,
    auth_raw_user_meta_data = excluded.auth_raw_user_meta_data,
    updated_at = timezone('utc', now());

  return new;
end;
$$;

create or replace function public.handle_public_user_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_workspace_id uuid;
begin
  select w.id
    into v_workspace_id
  from public.workspaces w
  where w.owner_user_id = new.id
    and w.is_personal = true
  limit 1;

  if v_workspace_id is null then
    insert into public.workspaces (
      owner_user_id,
      name,
      plan_code,
      is_personal
    )
    values (
      new.id,
      coalesce(nullif(new.display_name, ''), 'My Library'),
      'free',
      true
    )
    returning id into v_workspace_id;
  end if;

  insert into public.workspace_members (
    workspace_id,
    user_id,
    role
  )
  values (
    v_workspace_id,
    new.id,
    'owner'
  )
  on conflict (workspace_id, user_id) do update
  set role = 'owner';

  return new;
end;
$$;

create or replace function public.handle_note_version_snapshot()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_next_version integer;
begin
  if tg_op = 'UPDATE' and
     old.title is not distinct from new.title and
     old.excerpt is not distinct from new.excerpt and
     old.content is not distinct from new.content and
     old.editor_format is not distinct from new.editor_format and
     old.status is not distinct from new.status then
    return new;
  end if;

  select coalesce(max(version_number), 0) + 1
    into v_next_version
  from public.note_versions
  where note_id = new.id;

  insert into public.note_versions (
    note_id,
    version_number,
    title,
    excerpt,
    content,
    editor_format,
    status,
    created_by_user_id
  )
  values (
    new.id,
    v_next_version,
    new.title,
    new.excerpt,
    new.content,
    new.editor_format,
    new.status,
    new.last_edited_by_user_id
  );

  return new;
end;
$$;

create trigger set_user_updated_at
before update on public."user"
for each row
execute function public.set_updated_at();

create trigger set_workspaces_updated_at
before update on public.workspaces
for each row
execute function public.set_updated_at();

create trigger set_folders_updated_at
before update on public.folders
for each row
execute function public.set_updated_at();

create trigger set_notes_updated_at
before update on public.notes
for each row
execute function public.set_updated_at();

create trigger set_tags_updated_at
before update on public.tags
for each row
execute function public.set_updated_at();

create trigger set_note_share_links_updated_at
before update on public.note_share_links
for each row
execute function public.set_updated_at();

create trigger set_subscriptions_updated_at
before update on public.subscriptions
for each row
execute function public.set_updated_at();

drop trigger if exists on_auth_user_upsert on auth.users;
create trigger on_auth_user_upsert
after insert or update on auth.users
for each row
execute function public.handle_auth_user_upsert();

create trigger on_public_user_created
after insert on public."user"
for each row
execute function public.handle_public_user_created();

create trigger on_note_version_snapshot
after insert or update on public.notes
for each row
execute function public.handle_note_version_snapshot();

insert into public."user" (
  id,
  email,
  display_name,
  avatar_url,
  email_confirmed_at,
  last_sign_in_at,
  auth_raw_user_meta_data
)
select
  au.id,
  au.email,
  coalesce(
    nullif(au.raw_user_meta_data ->> 'display_name', ''),
    nullif(au.raw_user_meta_data ->> 'full_name', ''),
    nullif(au.raw_user_meta_data ->> 'name', ''),
    nullif(split_part(coalesce(au.email, ''), '@', 1), ''),
    'New User'
  ),
  coalesce(au.raw_user_meta_data ->> 'avatar_url', au.raw_user_meta_data ->> 'picture'),
  au.email_confirmed_at,
  au.last_sign_in_at,
  coalesce(au.raw_user_meta_data, '{}'::jsonb)
from auth.users au
on conflict (id) do update
set
  email = excluded.email,
  display_name = excluded.display_name,
  avatar_url = excluded.avatar_url,
  email_confirmed_at = excluded.email_confirmed_at,
  last_sign_in_at = excluded.last_sign_in_at,
  auth_raw_user_meta_data = excluded.auth_raw_user_meta_data,
  updated_at = timezone('utc', now());

alter table public."user" enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.folders enable row level security;
alter table public.notes enable row level security;
alter table public.note_versions enable row level security;
alter table public.tags enable row level security;
alter table public.note_tags enable row level security;
alter table public.note_attachments enable row level security;
alter table public.note_links enable row level security;
alter table public.favorite_notes enable row level security;
alter table public.note_share_links enable row level security;
alter table public.subscriptions enable row level security;
alter table public.billing_invoices enable row level security;

create policy "user_select_self"
on public."user"
for select
to authenticated
using (id = auth.uid());

create policy "user_update_self"
on public."user"
for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

create policy "workspaces_select_members"
on public.workspaces
for select
to authenticated
using (public.is_workspace_member(id));

create policy "workspaces_insert_owner"
on public.workspaces
for insert
to authenticated
with check (owner_user_id = auth.uid());

create policy "workspaces_update_admins"
on public.workspaces
for update
to authenticated
using (public.workspace_member_has_role(id, array['owner', 'admin']::public.workspace_member_role[]))
with check (public.workspace_member_has_role(id, array['owner', 'admin']::public.workspace_member_role[]));

create policy "workspaces_delete_owner"
on public.workspaces
for delete
to authenticated
using (public.workspace_member_has_role(id, array['owner']::public.workspace_member_role[]));

create policy "workspace_members_select_members"
on public.workspace_members
for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy "workspace_members_insert_admins"
on public.workspace_members
for insert
to authenticated
with check (public.workspace_member_has_role(workspace_id, array['owner', 'admin']::public.workspace_member_role[]));

create policy "workspace_members_update_admins"
on public.workspace_members
for update
to authenticated
using (public.workspace_member_has_role(workspace_id, array['owner', 'admin']::public.workspace_member_role[]))
with check (public.workspace_member_has_role(workspace_id, array['owner', 'admin']::public.workspace_member_role[]));

create policy "workspace_members_delete_admins_or_self"
on public.workspace_members
for delete
to authenticated
using (
  public.workspace_member_has_role(workspace_id, array['owner', 'admin']::public.workspace_member_role[])
  or user_id = auth.uid()
);

create policy "folders_select_workspace_members"
on public.folders
for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy "folders_insert_workspace_editors"
on public.folders
for insert
to authenticated
with check (
  public.workspace_member_has_role(workspace_id, array['owner', 'admin', 'editor']::public.workspace_member_role[])
  and (created_by_user_id is null or created_by_user_id = auth.uid())
);

create policy "folders_update_workspace_editors"
on public.folders
for update
to authenticated
using (public.workspace_member_has_role(workspace_id, array['owner', 'admin', 'editor']::public.workspace_member_role[]))
with check (public.workspace_member_has_role(workspace_id, array['owner', 'admin', 'editor']::public.workspace_member_role[]));

create policy "folders_delete_workspace_editors"
on public.folders
for delete
to authenticated
using (public.workspace_member_has_role(workspace_id, array['owner', 'admin', 'editor']::public.workspace_member_role[]));

create policy "notes_select_workspace_members"
on public.notes
for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy "notes_insert_workspace_editors"
on public.notes
for insert
to authenticated
with check (
  public.workspace_member_has_role(workspace_id, array['owner', 'admin', 'editor']::public.workspace_member_role[])
  and owner_user_id = auth.uid()
  and (created_by_user_id is null or created_by_user_id = auth.uid())
  and (last_edited_by_user_id is null or last_edited_by_user_id = auth.uid())
);

create policy "notes_update_workspace_editors"
on public.notes
for update
to authenticated
using (public.workspace_member_has_role(workspace_id, array['owner', 'admin', 'editor']::public.workspace_member_role[]))
with check (
  public.workspace_member_has_role(workspace_id, array['owner', 'admin', 'editor']::public.workspace_member_role[])
  and owner_user_id in (select u.id from public."user" u)
  and (last_edited_by_user_id is null or last_edited_by_user_id = auth.uid())
);

create policy "notes_delete_workspace_editors"
on public.notes
for delete
to authenticated
using (public.workspace_member_has_role(workspace_id, array['owner', 'admin', 'editor']::public.workspace_member_role[]));

create policy "note_versions_select_note_members"
on public.note_versions
for select
to authenticated
using (public.can_access_note(note_id));

create policy "note_versions_insert_note_editors"
on public.note_versions
for insert
to authenticated
with check (
  public.can_edit_note(note_id)
  and (created_by_user_id is null or created_by_user_id = auth.uid())
);

create policy "tags_select_workspace_members"
on public.tags
for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy "tags_insert_workspace_editors"
on public.tags
for insert
to authenticated
with check (
  public.workspace_member_has_role(workspace_id, array['owner', 'admin', 'editor']::public.workspace_member_role[])
  and (created_by_user_id is null or created_by_user_id = auth.uid())
);

create policy "tags_update_workspace_editors"
on public.tags
for update
to authenticated
using (public.workspace_member_has_role(workspace_id, array['owner', 'admin', 'editor']::public.workspace_member_role[]))
with check (public.workspace_member_has_role(workspace_id, array['owner', 'admin', 'editor']::public.workspace_member_role[]));

create policy "tags_delete_workspace_editors"
on public.tags
for delete
to authenticated
using (public.workspace_member_has_role(workspace_id, array['owner', 'admin', 'editor']::public.workspace_member_role[]));

create policy "note_tags_select_note_members"
on public.note_tags
for select
to authenticated
using (public.can_access_note(note_id));

create policy "note_tags_insert_note_editors"
on public.note_tags
for insert
to authenticated
with check (public.can_edit_note(note_id));

create policy "note_tags_delete_note_editors"
on public.note_tags
for delete
to authenticated
using (public.can_edit_note(note_id));

create policy "note_attachments_select_note_members"
on public.note_attachments
for select
to authenticated
using (public.can_access_note(note_id));

create policy "note_attachments_insert_note_editors"
on public.note_attachments
for insert
to authenticated
with check (
  public.can_edit_note(note_id)
  and (uploaded_by_user_id is null or uploaded_by_user_id = auth.uid())
);

create policy "note_attachments_delete_note_editors"
on public.note_attachments
for delete
to authenticated
using (public.can_edit_note(note_id));

create policy "note_links_select_note_members"
on public.note_links
for select
to authenticated
using (public.can_access_note(from_note_id) and public.can_access_note(to_note_id));

create policy "note_links_insert_note_editors"
on public.note_links
for insert
to authenticated
with check (
  public.can_edit_note(from_note_id)
  and public.can_edit_note(to_note_id)
  and (created_by_user_id is null or created_by_user_id = auth.uid())
);

create policy "note_links_delete_note_editors"
on public.note_links
for delete
to authenticated
using (public.can_edit_note(from_note_id));

create policy "favorite_notes_select_self"
on public.favorite_notes
for select
to authenticated
using (user_id = auth.uid());

create policy "favorite_notes_insert_self"
on public.favorite_notes
for insert
to authenticated
with check (
  user_id = auth.uid()
  and public.can_access_note(note_id)
);

create policy "favorite_notes_delete_self"
on public.favorite_notes
for delete
to authenticated
using (user_id = auth.uid());

create policy "note_share_links_select_note_editors"
on public.note_share_links
for select
to authenticated
using (public.can_edit_note(note_id));

create policy "note_share_links_insert_note_editors"
on public.note_share_links
for insert
to authenticated
with check (
  public.can_edit_note(note_id)
  and created_by_user_id = auth.uid()
);

create policy "note_share_links_update_note_editors"
on public.note_share_links
for update
to authenticated
using (public.can_edit_note(note_id))
with check (public.can_edit_note(note_id));

create policy "note_share_links_delete_note_editors"
on public.note_share_links
for delete
to authenticated
using (public.can_edit_note(note_id));

create policy "subscriptions_select_workspace_members"
on public.subscriptions
for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy "subscriptions_insert_workspace_admins"
on public.subscriptions
for insert
to authenticated
with check (public.workspace_member_has_role(workspace_id, array['owner', 'admin']::public.workspace_member_role[]));

create policy "subscriptions_update_workspace_admins"
on public.subscriptions
for update
to authenticated
using (public.workspace_member_has_role(workspace_id, array['owner', 'admin']::public.workspace_member_role[]))
with check (public.workspace_member_has_role(workspace_id, array['owner', 'admin']::public.workspace_member_role[]));

create policy "subscriptions_delete_workspace_owner"
on public.subscriptions
for delete
to authenticated
using (public.workspace_member_has_role(workspace_id, array['owner']::public.workspace_member_role[]));

create policy "billing_invoices_select_workspace_members"
on public.billing_invoices
for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy "billing_invoices_insert_workspace_admins"
on public.billing_invoices
for insert
to authenticated
with check (public.workspace_member_has_role(workspace_id, array['owner', 'admin']::public.workspace_member_role[]));

create policy "billing_invoices_update_workspace_admins"
on public.billing_invoices
for update
to authenticated
using (public.workspace_member_has_role(workspace_id, array['owner', 'admin']::public.workspace_member_role[]))
with check (public.workspace_member_has_role(workspace_id, array['owner', 'admin']::public.workspace_member_role[]));

create policy "billing_invoices_delete_workspace_owner"
on public.billing_invoices
for delete
to authenticated
using (public.workspace_member_has_role(workspace_id, array['owner']::public.workspace_member_role[]));
