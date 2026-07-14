-- Create public.repositories table
create table if not exists public.repositories (
    id uuid default gen_random_uuid() primary key,
    user_id uuid not null references auth.users(id) on delete cascade,
    owner text not null,
    repository_name text not null,
    github_url text not null,
    description text,
    default_branch text default 'main' not null,
    language text,
    stars integer default 0 not null,
    forks integer default 0 not null,
    topics text[] default '{}'::text[] not null,
    license text,
    size integer default 0 not null,
    avatar text,
    status text default 'pending' not null, -- 'pending', 'analyzing', 'ready', 'error'
    analysis_progress integer default 0 not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
    
    constraint unique_user_github_url unique (user_id, github_url)
);

-- Enable Row Level Security (RLS)
alter table public.repositories enable row level security;

-- Create RLS Policies
create policy "Users can view their own repositories"
    on public.repositories for select
    using (auth.uid() = user_id);

create policy "Users can insert their own repositories"
    on public.repositories for insert
    with check (auth.uid() = user_id);

create policy "Users can update their own repositories"
    on public.repositories for update
    using (auth.uid() = user_id)
    with check (auth.uid() = user_id);

create policy "Users can delete their own repositories"
    on public.repositories for delete
    using (auth.uid() = user_id);

-- Create trigger function for updated_at
create or replace function public.handle_updated_at()
returns trigger as $$
begin
    new.updated_at = timezone('utc'::text, now());
    return new;
end;
$$ language plpgsql;

-- Bind trigger to table
create or replace trigger trigger_repositories_updated_at
    before update on public.repositories
    for each row
    execute function public.handle_updated_at();

-- Indexes for performance queries
create index if not exists repositories_user_id_idx on public.repositories (user_id);
