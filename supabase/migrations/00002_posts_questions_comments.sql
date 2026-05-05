-- 社区帖子、评论、题库题目与分类（RLS：匿名可读公开帖子与已发布题目；登录用户可发帖/评/建题）

-- 分类
create table if not exists public.question_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  parent_id uuid references public.question_categories (id) on delete set null,
  sort_order int not null default 0
);

alter table public.question_categories enable row level security;

create policy "question_categories_select_all"
  on public.question_categories for select
  using (true);

-- 帖子
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'DISCUSSION'
    check (type in ('DISCUSSION', 'QUESTION_SUBMISSION')),
  title text not null,
  body text not null,
  stem_latex text,
  tags jsonb not null default '[]'::jsonb,
  author_id uuid not null references public.profiles (id) on delete cascade,
  like_count int not null default 0,
  favorite_count int not null default 0,
  comment_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posts_created_at_desc on public.posts (created_at desc);

alter table public.posts enable row level security;

create policy "posts_select_all"
  on public.posts for select
  using (true);

create policy "posts_insert_authenticated"
  on public.posts for insert
  to authenticated
  with check (author_id = auth.uid());

create policy "posts_update_own"
  on public.posts for update
  to authenticated
  using (author_id = auth.uid());

create policy "posts_delete_own"
  on public.posts for delete
  to authenticated
  using (author_id = auth.uid());

-- 评论
create table if not exists public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists post_comments_post_id on public.post_comments (post_id);

alter table public.post_comments enable row level security;

create policy "post_comments_select_all"
  on public.post_comments for select
  using (true);

create policy "post_comments_insert_authenticated"
  on public.post_comments for insert
  to authenticated
  with check (author_id = auth.uid());

create policy "post_comments_update_own"
  on public.post_comments for update
  to authenticated
  using (author_id = auth.uid())
  with check (author_id = auth.uid());

create policy "post_comments_delete_own"
  on public.post_comments for delete
  to authenticated
  using (author_id = auth.uid());

-- 题目
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  stem_latex text not null,
  solution_latex text,
  status text not null default 'DRAFT'
    check (status in ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
  category_id uuid references public.question_categories (id) on delete set null,
  author_id uuid not null references public.profiles (id) on delete restrict,
  source_post_id uuid unique references public.posts (id) on delete set null,
  tags jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists questions_published_updated on public.questions (status, updated_at desc);

alter table public.questions enable row level security;

create policy "questions_select_published_or_own"
  on public.questions for select
  using (status = 'PUBLISHED' or author_id = auth.uid());

create policy "questions_insert_authenticated"
  on public.questions for insert
  to authenticated
  with check (author_id = auth.uid());

create policy "questions_update_own"
  on public.questions for update
  to authenticated
  using (author_id = auth.uid());

-- 评论数维护
create or replace function public.bump_post_comment_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    update public.posts
    set comment_count = comment_count + 1, updated_at = now()
    where id = new.post_id;
    return new;
  elsif tg_op = 'DELETE' then
    update public.posts
    set comment_count = greatest(comment_count - 1, 0), updated_at = now()
    where id = old.post_id;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists tr_post_comments_count on public.post_comments;
create trigger tr_post_comments_count
  after insert or delete on public.post_comments
  for each row execute function public.bump_post_comment_count();

-- 示例分类（便于本地联调）
insert into public.question_categories (id, name, slug, sort_order)
values
  ('00000000-0000-0000-0000-000000000001', '高等数学', 'calculus', 0)
on conflict (slug) do nothing;
