-- Create public.architecture_maps table
create table if not exists public.architecture_maps (
    id uuid default gen_random_uuid() primary key,
    repository_id uuid not null references public.repositories(id) on delete cascade,
    nodes jsonb default '[]'::jsonb not null,
    edges jsonb default '[]'::jsonb not null,
    layers jsonb default '{}'::jsonb not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,

    constraint unique_repository_architecture unique (repository_id)
);

-- Enable Row Level Security (RLS)
alter table public.architecture_maps enable row level security;

-- Create RLS Policies
create policy "Users can view architecture maps of their own repositories"
    on public.architecture_maps for select
    using (
        exists (
            select 1 from public.repositories r
            where r.id = architecture_maps.repository_id
            and r.user_id = auth.uid()
        )
    );

create policy "Users can insert architecture maps of their own repositories"
    on public.architecture_maps for insert
    with check (
        exists (
            select 1 from public.repositories r
            where r.id = architecture_maps.repository_id
            and r.user_id = auth.uid()
        )
    );

create policy "Users can update architecture maps of their own repositories"
    on public.architecture_maps for update
    using (
        exists (
            select 1 from public.repositories r
            where r.id = architecture_maps.repository_id
            and r.user_id = auth.uid()
        )
    )
    with check (
        exists (
            select 1 from public.repositories r
            where r.id = architecture_maps.repository_id
            and r.user_id = auth.uid()
        )
    );

create policy "Users can delete architecture maps of their own repositories"
    on public.architecture_maps for delete
    using (
        exists (
            select 1 from public.repositories r
            where r.id = architecture_maps.repository_id
            and r.user_id = auth.uid()
        )
    );

-- Bind updated_at trigger
create or replace trigger trigger_architecture_maps_updated_at
    before update on public.architecture_maps
    for each row
    execute function public.handle_updated_at();

-- Indexes for performance
create index if not exists architecture_maps_repository_id_idx on public.architecture_maps (repository_id);
