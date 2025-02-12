-- Create conversations table for storing chat history
create table if not exists public.conversations (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade,
  messages jsonb not null default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Add indexes for better query performance
create index if not exists conversations_user_id_idx on public.conversations(user_id);
create index if not exists conversations_created_at_idx on public.conversations(created_at);

-- Add RLS policies
alter table public.conversations enable row level security;

-- Users can only see their own conversations
create policy "Users can view own conversations"
  on public.conversations for select
  using (auth.uid() = user_id);

-- Users can only insert their own conversations
create policy "Users can insert own conversations"
  on public.conversations for insert
  with check (auth.uid() = user_id);

-- Users can only update their own conversations
create policy "Users can update own conversations"
  on public.conversations for update
  using (auth.uid() = user_id);

-- Users can only delete their own conversations
create policy "Users can delete own conversations"
  on public.conversations for delete
  using (auth.uid() = user_id);

-- Create updated_at trigger
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

-- Add trigger to automatically update updated_at
create trigger handle_conversations_updated_at
  before update on public.conversations
  for each row
  execute function public.handle_updated_at();

-- Grant access to authenticated users
grant select, insert, update, delete on public.conversations to authenticated;
