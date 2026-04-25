-- =============================================
-- STUDOSOS - Student Social Platform
-- Supabase PostgreSQL Schema + RLS Policies
-- =============================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- =============================================
-- TABLES
-- =============================================

-- USERS
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  email text not null unique,
  avatar_url text,
  created_at timestamptz not null default now()
);

-- POSTS
create table if not exists public.posts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  content text not null,
  image_url text,
  created_at timestamptz not null default now()
);

-- LIKES
create table if not exists public.likes (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, post_id)
);

-- COMMENTS
create table if not exists public.comments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

-- FOLLOWS
create table if not exists public.follows (
  id uuid primary key default uuid_generate_v4(),
  follower_id uuid not null references public.users(id) on delete cascade,
  following_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(follower_id, following_id),
  check (follower_id != following_id)
);

-- MESSAGES
create table if not exists public.messages (
  id uuid primary key default uuid_generate_v4(),
  sender_id uuid not null references public.users(id) on delete cascade,
  receiver_id uuid not null references public.users(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

-- =============================================
-- INDEXES for performance
-- =============================================

create index if not exists posts_user_id_idx on public.posts(user_id);
create index if not exists posts_created_at_idx on public.posts(created_at desc);
create index if not exists likes_post_id_idx on public.likes(post_id);
create index if not exists likes_user_id_idx on public.likes(user_id);
create index if not exists comments_post_id_idx on public.comments(post_id);
create index if not exists follows_follower_id_idx on public.follows(follower_id);
create index if not exists follows_following_id_idx on public.follows(following_id);
create index if not exists messages_sender_receiver_idx on public.messages(sender_id, receiver_id);
create index if not exists messages_created_at_idx on public.messages(created_at);

-- =============================================
-- ENABLE ROW LEVEL SECURITY
-- =============================================

alter table public.users enable row level security;
alter table public.posts enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;
alter table public.follows enable row level security;
alter table public.messages enable row level security;

-- =============================================
-- RLS POLICIES - USERS
-- =============================================

-- Anyone authenticated can read any user profile
create policy "Users are viewable by authenticated users"
  on public.users for select
  to authenticated
  using (true);

-- Users can only insert their own profile
create policy "Users can insert their own profile"
  on public.users for insert
  to authenticated
  with check (auth.uid() = id);

-- Users can only update their own profile
create policy "Users can update their own profile"
  on public.users for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- =============================================
-- RLS POLICIES - POSTS
-- =============================================

-- Anyone authenticated can read all posts
create policy "Posts are viewable by authenticated users"
  on public.posts for select
  to authenticated
  using (true);

-- Authenticated users can create posts
create policy "Authenticated users can create posts"
  on public.posts for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Only the post owner can update
create policy "Post owners can update their posts"
  on public.posts for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Only the post owner can delete
create policy "Post owners can delete their posts"
  on public.posts for delete
  to authenticated
  using (auth.uid() = user_id);

-- =============================================
-- RLS POLICIES - LIKES
-- =============================================

-- Anyone authenticated can read likes
create policy "Likes are viewable by authenticated users"
  on public.likes for select
  to authenticated
  using (true);

-- Authenticated users can like posts
create policy "Authenticated users can like posts"
  on public.likes for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Users can only remove their own likes
create policy "Users can remove their own likes"
  on public.likes for delete
  to authenticated
  using (auth.uid() = user_id);

-- =============================================
-- RLS POLICIES - COMMENTS
-- =============================================

-- Anyone authenticated can read comments
create policy "Comments are viewable by authenticated users"
  on public.comments for select
  to authenticated
  using (true);

-- Authenticated users can add comments
create policy "Authenticated users can add comments"
  on public.comments for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Only comment owners can delete their comments
create policy "Comment owners can delete their comments"
  on public.comments for delete
  to authenticated
  using (auth.uid() = user_id);

-- =============================================
-- RLS POLICIES - FOLLOWS
-- =============================================

-- Anyone authenticated can read follow relationships
create policy "Follows are viewable by authenticated users"
  on public.follows for select
  to authenticated
  using (true);

-- Authenticated users can follow others
create policy "Authenticated users can follow"
  on public.follows for insert
  to authenticated
  with check (auth.uid() = follower_id);

-- Users can only unfollow (delete their own follow)
create policy "Users can unfollow"
  on public.follows for delete
  to authenticated
  using (auth.uid() = follower_id);

-- =============================================
-- RLS POLICIES - MESSAGES
-- =============================================

-- Users can only read messages they sent or received
create policy "Users can read their own messages"
  on public.messages for select
  to authenticated
  using (auth.uid() = sender_id or auth.uid() = receiver_id);

-- Authenticated users can send messages
create policy "Authenticated users can send messages"
  on public.messages for insert
  to authenticated
  with check (auth.uid() = sender_id);

-- =============================================
-- STORAGE BUCKET
-- =============================================

-- Run this in Supabase Dashboard > Storage
-- Create a bucket named "public-assets" with public access enabled
-- Then add these storage policies:

-- Policy: Allow authenticated users to upload files
-- insert policy on storage.objects:
--   with check ( bucket_id = 'public-assets' AND auth.role() = 'authenticated' )

-- Policy: Allow public read access
-- select policy on storage.objects:
--   using ( bucket_id = 'public-assets' )

-- Policy: Allow users to update/delete their own files
-- update/delete policy on storage.objects:
--   using ( bucket_id = 'public-assets' AND auth.uid() = owner )

-- =============================================
-- AUTO-CREATE USER PROFILE ON SIGNUP
-- =============================================

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture')
  )
  on conflict (id) do update set
    email = excluded.email,
    name = coalesce(excluded.name, public.users.name),
    avatar_url = coalesce(excluded.avatar_url, public.users.avatar_url);
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to run after new user signs up
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- =============================================
-- REALTIME PUBLICATION
-- =============================================

-- Enable realtime for these tables in Supabase Dashboard > Database > Replication
-- Or run:
alter publication supabase_realtime add table public.posts;
alter publication supabase_realtime add table public.likes;
alter publication supabase_realtime add table public.comments;
alter publication supabase_realtime add table public.messages;
