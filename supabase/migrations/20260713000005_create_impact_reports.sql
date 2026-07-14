-- Create public.impact_reports table
create table if not exists public.impact_reports (
    id uuid default gen_random_uuid() primary key,
    repository_id uuid not null references public.repositories(id) on delete cascade,
    target_node text not null,
    simulation_type text not null check (simulation_type in ('modify', 'delete', 'replace')),
    impact_score integer not null,
    risk_level text not null check (risk_level in ('low', 'medium', 'high', 'critical')),
    affected_nodes jsonb default '[]'::jsonb not null,
    affected_files jsonb default '[]'::jsonb not null,
    recommendations jsonb default '[]'::jsonb not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table public.impact_reports enable row level security;

-- Create RLS Policies
create policy "Users can view impact reports of their own repositories"
    on public.impact_reports for select
    using (
        exists (
            select 1 from public.repositories r
            where r.id = impact_reports.repository_id
            and r.user_id = auth.uid()
        )
    );

create policy "Users can insert impact reports of their own repositories"
    on public.impact_reports for insert
    with check (
        exists (
            select 1 from public.repositories r
            where r.id = impact_reports.repository_id
            and r.user_id = auth.uid()
        )
    );

create policy "Users can update impact reports of their own repositories"
    on public.impact_reports for update
    using (
        exists (
            select 1 from public.repositories r
            where r.id = impact_reports.repository_id
            and r.user_id = auth.uid()
        )
    )
    with check (
        exists (
            select 1 from public.repositories r
            where r.id = impact_reports.repository_id
            and r.user_id = auth.uid()
        )
    );

create policy "Users can delete impact reports of their own repositories"
    on public.impact_reports for delete
    using (
        exists (
            select 1 from public.repositories r
            where r.id = impact_reports.repository_id
            and r.user_id = auth.uid()
        )
    );

-- Bind updated_at trigger
create or replace trigger trigger_impact_reports_updated_at
    before update on public.impact_reports
    for each row
    execute function public.handle_updated_at();

-- Indexes for performance
create index if not exists impact_reports_repository_id_idx on public.impact_reports (repository_id);
