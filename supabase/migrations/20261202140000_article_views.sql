-- Privacy-friendly, cookieless article view counter.
-- RLS is enabled with no anonymous policies; server routes read and increment
-- counts via SUPABASE_SERVICE_ROLE_KEY.

create table if not exists public.article_views (
  slug text primary key,
  views bigint not null default 0 check (views >= 0),
  updated_at timestamptz not null default now()
);

alter table public.article_views enable row level security;

create or replace function public.increment_article_views(p_slug text)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  new_count bigint;
begin
  insert into public.article_views (slug, views, updated_at)
  values (p_slug, 1, now())
  on conflict (slug)
  do update set
    views = public.article_views.views + 1,
    updated_at = now()
  returning views into new_count;

  return new_count;
end;
$$;

revoke all on function public.increment_article_views(text) from public;
grant execute on function public.increment_article_views(text) to service_role;
