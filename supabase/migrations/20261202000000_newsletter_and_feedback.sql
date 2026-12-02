-- Newsletter subscribers, broadcast idempotency log, and reader feedback.
-- RLS is enabled with no anonymous policies so subscriber emails cannot be read publicly;
-- server endpoints access these tables using SUPABASE_SERVICE_ROLE_KEY.

create table if not exists public.newsletter_subscribers (
  id bigint generated always as identity primary key,
  email text not null unique check (email = lower(email)),
  status text not null default 'active' check (status in ('active', 'unsubscribed')),
  unsubscribe_token text not null unique,
  source text not null default 'writing_index',
  article_title text,
  subscribed_at timestamptz not null default now(),
  unsubscribed_at timestamptz
);

create index if not exists newsletter_subscribers_active_idx
  on public.newsletter_subscribers (subscribed_at desc)
  where status = 'active';

create table if not exists public.newsletter_broadcasts (
  id bigint generated always as identity primary key,
  article_slug text not null unique,
  article_title text not null,
  recipient_count integer not null default 0,
  sent_at timestamptz not null default now()
);

create table if not exists public.reader_feedback (
  id bigint generated always as identity primary key,
  category text not null check (category in ('Helpful', 'Topic request', 'Feedback')),
  message text not null,
  email text,
  article_slug text,
  article_title text,
  created_at timestamptz not null default now()
);

alter table public.newsletter_subscribers enable row level security;
alter table public.newsletter_broadcasts enable row level security;
alter table public.reader_feedback enable row level security;
