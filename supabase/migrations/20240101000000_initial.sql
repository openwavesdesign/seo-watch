-- SEO Watch initial schema
-- Users are handled by Supabase Auth

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  domain text not null,
  name text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.crawls (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade not null,
  status text default 'pending' check (status in ('pending', 'running', 'completed', 'failed')),
  pages_scanned int default 0,
  health_score int,
  critical_count int default 0,
  warning_count int default 0,
  passed_count int default 0,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz default now()
);

create table public.issues (
  id uuid primary key default gen_random_uuid(),
  crawl_id uuid references public.crawls(id) on delete cascade not null,
  project_id uuid references public.projects(id) on delete cascade not null,
  severity text not null check (severity in ('critical', 'warning', 'info', 'passed')),
  category text not null,
  title text not null,
  description text,
  page_url text,
  created_at timestamptz default now()
);

-- Row Level Security
alter table public.projects enable row level security;
alter table public.crawls enable row level security;
alter table public.issues enable row level security;

create policy "Users can manage own projects" on public.projects
  for all using (auth.uid() = user_id);

create policy "Users can view own crawls" on public.crawls
  for all using (project_id in (select id from public.projects where user_id = auth.uid()));

create policy "Users can view own issues" on public.issues
  for all using (project_id in (select id from public.projects where user_id = auth.uid()));

-- Indexes for performance
create index projects_user_id_idx on public.projects(user_id);
create index crawls_project_id_idx on public.crawls(project_id);
create index issues_crawl_id_idx on public.issues(crawl_id);
create index issues_project_id_idx on public.issues(project_id);

-- Updated_at trigger for projects
create or replace function public.update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger projects_updated_at
  before update on public.projects
  for each row execute function public.update_updated_at_column();
