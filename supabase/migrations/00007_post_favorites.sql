-- 收藏：每用户每帖一条，触发器维护 posts.favorite_count

create table if not exists public.post_favorites (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create index if not exists post_favorites_user_id on public.post_favorites (user_id);

alter table public.post_favorites enable row level security;

drop policy if exists "post_favorites_select_own" on public.post_favorites;
create policy "post_favorites_select_own"
  on public.post_favorites for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "post_favorites_insert_own" on public.post_favorites;
create policy "post_favorites_insert_own"
  on public.post_favorites for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "post_favorites_delete_own" on public.post_favorites;
create policy "post_favorites_delete_own"
  on public.post_favorites for delete
  to authenticated
  using (auth.uid() = user_id);

create or replace function public.bump_post_favorite_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    update public.posts set favorite_count = favorite_count + 1, updated_at = now() where id = new.post_id;
    return new;
  elsif tg_op = 'DELETE' then
    update public.posts set favorite_count = greatest(favorite_count - 1, 0), updated_at = now() where id = old.post_id;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists tr_post_favorites_count on public.post_favorites;
create trigger tr_post_favorites_count
  after insert or delete on public.post_favorites
  for each row execute function public.bump_post_favorite_count();

grant select, insert, delete on table public.post_favorites to authenticated;
