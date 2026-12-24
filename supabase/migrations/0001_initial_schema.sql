-- Personal AI Workspace: initial private cloud schema
-- Run once in the Supabase SQL Editor for the workspace project.

create extension if not exists pgcrypto;

create table if not exists public.workspace_resources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  description text not null default '',
  content text not null default '',
  category text not null check (category in (
    'Projects', 'Documents', 'Code Library', 'Tools & Applications',
    'Lists & Checklists', 'Ideas', 'Prompts & AI Outputs'
  )),
  folder text not null default '',
  tags text[] not null default '{}',
  pinned boolean not null default false,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create index if not exists workspace_resources_user_updated_idx
  on public.workspace_resources (user_id, updated_at desc);
create index if not exists workspace_resources_user_category_idx
  on public.workspace_resources (user_id, category);
create index if not exists workspace_resources_tags_idx
  on public.workspace_resources using gin (tags);

alter table public.workspace_resources enable row level security;

drop policy if exists "Users can read their own workspace resources" on public.workspace_resources;
create policy "Users can read their own workspace resources"
  on public.workspace_resources for select
  using (auth.uid() = user_id);

drop policy if exists "Users can create their own workspace resources" on public.workspace_resources;
create policy "Users can create their own workspace resources"
  on public.workspace_resources for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own workspace resources" on public.workspace_resources;
create policy "Users can update their own workspace resources"
  on public.workspace_resources for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own workspace resources" on public.workspace_resources;
create policy "Users can delete their own workspace resources"
  on public.workspace_resources for delete
  using (auth.uid() = user_id);

-- Immutable snapshots are written by the trusted application layer before updates.
create table if not exists public.workspace_resource_versions (
  id uuid primary key default gen_random_uuid(),
  resource_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  snapshot jsonb not null,
  created_at timestamptz not null default now(),
  foreign key (resource_id, user_id) references public.workspace_resources(id, user_id) on delete cascade
);

create index if not exists workspace_resource_versions_resource_idx
  on public.workspace_resource_versions (user_id, resource_id, created_at desc);

alter table public.workspace_resource_versions enable row level security;

drop policy if exists "Users can read their own resource versions" on public.workspace_resource_versions;
create policy "Users can read their own resource versions"
  on public.workspace_resource_versions for select
  using (auth.uid() = user_id);

drop policy if exists "Users can create their own resource versions" on public.workspace_resource_versions;
create policy "Users can create their own resource versions"
  on public.workspace_resource_versions for insert
  with check (auth.uid() = user_id);

-- Private object storage. Upload paths must begin with the authenticated user's UUID.
insert into storage.buckets (id, name, public, file_size_limit)
values ('workspace-files', 'workspace-files', false, 26214400)
on conflict (id) do update set public = false, file_size_limit = 26214400;

drop policy if exists "Users can read their own workspace files" on storage.objects;
create policy "Users can read their own workspace files"
  on storage.objects for select
  using (bucket_id = 'workspace-files' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users can upload their own workspace files" on storage.objects;
create policy "Users can upload their own workspace files"
  on storage.objects for insert
  with check (bucket_id = 'workspace-files' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users can update their own workspace files" on storage.objects;
create policy "Users can update their own workspace files"
  on storage.objects for update
  using (bucket_id = 'workspace-files' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'workspace-files' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users can delete their own workspace files" on storage.objects;
create policy "Users can delete their own workspace files"
  on storage.objects for delete
  using (bucket_id = 'workspace-files' and (storage.foldername(name))[1] = auth.uid()::text);


-- Optional links between resources, constrained to the same authenticated owner.
create table if not exists public.workspace_resource_links (
  user_id uuid not null references auth.users(id) on delete cascade,
  resource_id uuid not null,
  related_resource_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (user_id, resource_id, related_resource_id),
  check (resource_id <> related_resource_id),
  foreign key (resource_id, user_id) references public.workspace_resources(id, user_id) on delete cascade,
  foreign key (related_resource_id, user_id) references public.workspace_resources(id, user_id) on delete cascade
);

create index if not exists workspace_resource_links_related_idx
  on public.workspace_resource_links (user_id, related_resource_id);

alter table public.workspace_resource_links enable row level security;

drop policy if exists "Users can read their own resource links" on public.workspace_resource_links;
create policy "Users can read their own resource links"
  on public.workspace_resource_links for select
  using (auth.uid() = user_id);

drop policy if exists "Users can create their own resource links" on public.workspace_resource_links;
create policy "Users can create their own resource links"
  on public.workspace_resource_links for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own resource links" on public.workspace_resource_links;
create policy "Users can delete their own resource links"
  on public.workspace_resource_links for delete
  using (auth.uid() = user_id);
