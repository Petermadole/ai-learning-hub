-- ============================================================
-- AI Learning Hub - Supabase Database Schema
-- ============================================================

-- -----------------------------------------------
-- 1. Profiles table
-- -----------------------------------------------
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  display_name text,
  avatar_url text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can delete their own profile"
  on public.profiles for delete
  using (auth.uid() = id);

-- -----------------------------------------------
-- 2. Projects table
-- -----------------------------------------------
create table public.projects (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  idea text not null,
  ai_summary text,
  status text default 'active' not null,
  total_steps int default 0 not null,
  completed_steps int default 0 not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.projects enable row level security;

create policy "Users can view their own projects"
  on public.projects for select
  using (auth.uid() = user_id);

create policy "Users can insert their own projects"
  on public.projects for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own projects"
  on public.projects for update
  using (auth.uid() = user_id);

create policy "Users can delete their own projects"
  on public.projects for delete
  using (auth.uid() = user_id);

-- -----------------------------------------------
-- 3. Steps table
-- -----------------------------------------------
create table public.steps (
  id uuid default gen_random_uuid() primary key,
  project_id uuid references public.projects(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  step_number int not null,
  title text not null,
  description text not null,
  youtube_video_id text,
  youtube_title text,
  is_completed boolean default false not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.steps enable row level security;

create policy "Users can view their own steps"
  on public.steps for select
  using (auth.uid() = user_id);

create policy "Users can insert their own steps"
  on public.steps for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own steps"
  on public.steps for update
  using (auth.uid() = user_id);

create policy "Users can delete their own steps"
  on public.steps for delete
  using (auth.uid() = user_id);

-- -----------------------------------------------
-- 4. Help Messages table
-- -----------------------------------------------
create table public.help_messages (
  id uuid default gen_random_uuid() primary key,
  step_id uuid references public.steps(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz default now() not null
);

alter table public.help_messages enable row level security;

create policy "Users can view their own help messages"
  on public.help_messages for select
  using (auth.uid() = user_id);

create policy "Users can insert their own help messages"
  on public.help_messages for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own help messages"
  on public.help_messages for update
  using (auth.uid() = user_id);

create policy "Users can delete their own help messages"
  on public.help_messages for delete
  using (auth.uid() = user_id);

-- -----------------------------------------------
-- 5. Auto-create profile on user signup
-- -----------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- -----------------------------------------------
-- 6. Indexes for common queries
-- -----------------------------------------------
create index idx_projects_user_id on public.projects(user_id);
create index idx_projects_status on public.projects(status);
create index idx_steps_project_id on public.steps(project_id);
create index idx_steps_user_id on public.steps(user_id);
create index idx_help_messages_step_id on public.help_messages(step_id);
create index idx_help_messages_user_id on public.help_messages(user_id);
