-- Create public.intelligence_reports table
create table if not exists public.intelligence_reports (
    id uuid default gen_random_uuid() primary key,
    repository_id uuid not null references public.repositories(id) on delete cascade,
    summary jsonb default '{}'::jsonb not null,
    architecture_explanation jsonb default '{}'::jsonb not null,
    learning_path jsonb default '{}'::jsonb not null,
    module_insights jsonb default '[]'::jsonb not null,
    recommendations jsonb default '{}'::jsonb not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,

    constraint unique_repository_intelligence unique (repository_id)
);

-- Enable Row Level Security (RLS)
alter table public.intelligence_reports enable row level security;

-- Create RLS Policies
create policy "Users can view intelligence reports of their own repositories"
    on public.intelligence_reports for select
    using (
        exists (
            select 1 from public.repositories r
            where r.id = intelligence_reports.repository_id
            and r.user_id = auth.uid()
        )
    );

create policy "Users can insert intelligence reports of their own repositories"
    on public.intelligence_reports for insert
    with check (
        exists (
            select 1 from public.repositories r
            where r.id = intelligence_reports.repository_id
            and r.user_id = auth.uid()
        )
    );

create policy "Users can update intelligence reports of their own repositories"
    on public.intelligence_reports for update
    using (
        exists (
            select 1 from public.repositories r
            where r.id = intelligence_reports.repository_id
            and r.user_id = auth.uid()
        )
    )
    with check (
        exists (
            select 1 from public.repositories r
            where r.id = intelligence_reports.repository_id
            and r.user_id = auth.uid()
        )
    );

create policy "Users can delete intelligence reports of their own repositories"
    on public.intelligence_reports for delete
    using (
        exists (
            select 1 from public.repositories r
            where r.id = intelligence_reports.repository_id
            and r.user_id = auth.uid()
        )
    );

-- Bind updated_at trigger
create or replace trigger trigger_intelligence_reports_updated_at
    before update on public.intelligence_reports
    for each row
    execute function public.handle_updated_at();

-- Indexes for performance
create index if not exists intelligence_reports_repository_id_idx on public.intelligence_reports (repository_id);
