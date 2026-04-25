# Studosos — Student Social Platform

A production-ready social platform for students, built with Next.js (App Router), Supabase, and Tailwind CSS.

## Features

- **Auth** — Google OAuth via Supabase, persistent sessions, protected routes
- **Feed** — Real-time post feed with likes, comments, images
- **Posts** — Create, edit, delete, share posts with image upload
- **Likes** — Optimistic like/unlike toggle
- **Comments** — Per-post comment thread with delete
- **Profiles** — View/edit profile, avatar upload, stats
- **Friends** — Follow/unfollow, followers & following lists, user search
- **Chat** — 1-to-1 real-time messaging via Supabase channels

## Tech Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 15 (App Router) |
| UI | React + Tailwind CSS (mobile-first) |
| Backend | Supabase (Auth, DB, Realtime, Storage) |
| Language | TypeScript |

## Project Structure

```
studosos/
├── app/
│   ├── (main)/              # Authenticated routes (with bottom nav)
│   │   ├── page.tsx         # Home feed
│   │   ├── create/          # Create post
│   │   ├── friends/         # Friends & search
│   │   ├── chat/            # Chat list + chat room
│   │   ├── profile/         # Own profile
│   │   └── post/[id]/       # Post detail
│   ├── login/               # Login page
│   └── auth/callback/       # OAuth callback
├── components/              # Reusable UI components
├── hooks/                   # Custom React hooks
├── lib/supabase/            # Supabase client (browser, server, middleware)
├── services/                # API layer (posts, likes, comments, follows, messages)
├── types/                   # TypeScript interfaces
└── supabase/schema.sql      # Full DB schema + RLS policies
```

## Setup Instructions

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Wait for it to initialize.

### 2. Run the Database Schema

In Supabase Dashboard → **SQL Editor**, run the contents of `supabase/schema.sql`.

This creates all tables, indexes, RLS policies, triggers, and realtime subscriptions.

### 3. Configure Google OAuth

1. In Supabase Dashboard → **Authentication → Providers**, enable **Google**.
2. Create OAuth credentials in [Google Cloud Console](https://console.cloud.google.com).
3. Set the **Authorized redirect URI** to:
   ```
   https://<your-supabase-project>.supabase.co/auth/v1/callback
   ```
4. Paste your `Client ID` and `Client Secret` into Supabase.

### 4. Create Storage Bucket

1. In Supabase Dashboard → **Storage**, create a bucket named **`public-assets`**.
2. Enable **Public bucket** (for public image reads).
3. Add these storage policies:
   - **INSERT**: `auth.role() = 'authenticated'` — allows authenticated uploads
   - **SELECT**: `true` — public reads
   - **UPDATE/DELETE**: `auth.uid() = owner` — owner-only modification

### 5. Configure Environment Variables

Copy `.env.local` and fill in your Supabase credentials:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Find these in Supabase Dashboard → **Project Settings → API**.

### 6. Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Database Schema

```sql
users    (id, name, email, avatar_url, created_at)
posts    (id, user_id, content, image_url, created_at)
likes    (id, user_id, post_id)            -- unique per user+post
comments (id, user_id, post_id, content, created_at)
follows  (id, follower_id, following_id)   -- unique, no self-follow
messages (id, sender_id, receiver_id, content, created_at)
```

## RLS Policy Summary

| Table | Read | Insert | Update | Delete |
|---|---|---|---|---|
| users | authenticated | own row | own row | — |
| posts | authenticated | own user_id | own row | own row |
| likes | authenticated | own user_id | — | own row |
| comments | authenticated | own user_id | — | own row |
| follows | authenticated | own follower_id | — | own row |
| messages | sender or receiver | own sender_id | — | — |

## Deploy

Deploy to Vercel in one click — all environment variables transfer via the Vercel dashboard.

```bash
vercel deploy
```
