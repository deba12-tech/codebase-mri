-- Create public.health_reports table
create table if not exists public.health_reports (
    id uuid default gen_random_uuid() primary key,
    repository_id uuid not null references public.repositories(id) on delete cascade,
    overall_score integer not null,
    architecture_score integer not null,
    complexity_score integer not null,
    dependency_score integer not null,
    maintainability_score integer not null,
    risk_score integer not null,
    findings jsonb default '[]'::jsonb not null,
    recommendations jsonb default '[]'::jsonb not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,

    constraint unique_repository_health unique (repository_id)
);

-- Enable Row Level Security (RLS)
alter table public.health_reports enable row level security;

-- Create RLS Policies
create policy "Users can view health reports of their own repositories"
    on public.health_reports for select
    using (
        exists (
            select 1 from public.repositories r
            where r.id = health_reports.repository_id
            and r.user_id = auth.uid()
        )
    );

create policy "Users can insert health reports of their own repositories"
    on public.health_reports for insert
    with check (
        exists (
            select 1 from public.repositories r
            where r.id = health_reports.repository_id
            and r.user_id = auth.uid()
        )
    );

create policy "Users can update health reports of their own repositories"
    on public.health_reports for update
    using (
        exists (
            select 1 from public.repositories r
            where r.id = health_reports.repository_id
            and r.user_id = auth.uid()
        )
    )
    with check (
        exists (
            select 1 from public.repositories r
            where r.id = health_reports.repository_id
            and r.user_id = auth.uid()
        )
    );

create policy "Users can delete health reports of their own repositories"
    on public.health_reports for delete
    using (
        exists (
            select 1 from public.repositories r
            where r.id = health_reports.repository_id
            and r.user_id = auth.uid()
        )
    );

-- Bind updated_at trigger
create or replace trigger trigger_health_reports_updated_at
    before update on public.health_reports
    for each row
    execute function public.handle_updated_at();

-- Indexes for performance
create index if not exists health_reports_repository_id_idx on public.health_reports (repository_id);
