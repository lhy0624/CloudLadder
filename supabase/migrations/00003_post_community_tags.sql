-- 社区帖子专用标签（与题库 questions.tags 无关），便于列表筛选与 GIN 检索

alter table public.posts
  add column if not exists community_tags text[] not null default '{}';

create index if not exists posts_community_tags_gin on public.posts using gin (community_tags);
