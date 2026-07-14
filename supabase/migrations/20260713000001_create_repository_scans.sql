-- Create public.repository_scans table
create table if not exists public.repository_scans (
    id uuid default gen_random_uuid() primary key,
    repository_id uuid not null references public.repositories(id) on delete cascade,
    total_files integer default 0 not null,
    total_directories integer default 0 not null,
    languages jsonb default '{}'::jsonb not null,
    frameworks jsonb default '[]'::jsonb not null,
    dependencies jsonb default '[]'::jsonb not null,
    file_tree jsonb default '[]'::jsonb not null,
    package_manager text,
    statistics jsonb default '{}'::jsonb not null,
    scan_status text default 'pending' not null, -- 'pending', 'scanning', 'completed', 'failed'
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table public.repository_scans enable row level security;

-- Create RLS Policies
create policy "Users can view scans of their own repositories"
    on public.repository_scans for select
    using (
        exists (
            select 1 from public.repositories r
            where r.id = repository_scans.repository_id
            and r.user_id = auth.uid()
        )
    );

create policy "Users can insert scans of their own repositories"
    on public.repository_scans for insert
    with check (
        exists (
            select 1 from public.repositories r
            where r.id = repository_scans.repository_id
            and r.user_id = auth.uid()
        )
    );

create policy "Users can update scans of their own repositories"
    on public.repository_scans for update
    using (
        exists (
            select 1 from public.repositories r
            where r.id = repository_scans.repository_id
            and r.user_id = auth.uid()
        )
    )
    with check (
        exists (
            select 1 from public.repositories r
            where r.id = repository_scans.repository_id
            and r.user_id = auth.uid()
        )
    );

create policy "Users can delete scans of their own repositories"
    on public.repository_scans for delete
    using (
        exists (
            select 1 from public.repositories r
            where r.id = repository_scans.repository_id
            and r.user_id = auth.uid()
        )
    );

-- Bind updated_at trigger
create or replace trigger trigger_repository_scans_updated_at
    before update on public.repository_scans
    for each row
    execute function public.handle_updated_at();

-- Indexes for performance
create index if not exists repository_scans_repository_id_idx on public.repository_scans (repository_id);
