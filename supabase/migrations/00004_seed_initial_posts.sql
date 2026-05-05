-- 当 public.posts 尚无任何行、且已有至少一名注册用户（profiles 有记录）时，插入两条示例社区帖子。
-- 若你尚未注册：请先在本站注册一次，再执行本文件；或直接在「发布新帖」里发帖。

insert into public.posts (
  id,
  type,
  title,
  body,
  stem_latex,
  tags,
  community_tags,
  author_id,
  like_count,
  favorite_count,
  comment_count
)
select
  v.id,
  v.type,
  v.title,
  v.body,
  v.stem_latex,
  v.tags,
  v.community_tags,
  a.id,
  0,
  0,
  0
from (
  values
    (
      'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'::uuid,
      'DISCUSSION'::text,
      '欢迎加入 Cloud Ladder 社区'::text,
      E'这里可以讨论数学、分享解题思路或投稿题目。

发帖时可添加「社区标签」，方便他人在社区列表里搜索；这些标签与题库题目标签相互独立。'::text,
      null::text,
      '[]'::jsonb,
      array['讨论', '新人']::text[]
    ),
    (
      'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22'::uuid,
      'QUESTION_SUBMISSION'::text,
      '【投稿示例】极限与连续'::text,
      '可将题意、草稿或附件说明写在正文；若在发帖页填写「题干 LaTeX」，帖子会显示为「带题投稿」。'::text,
      null::text,
      '[]'::jsonb,
      array['高数', '投稿']::text[]
    )
) as v(id, type, title, body, stem_latex, tags, community_tags)
cross join (
  select id from public.profiles order by id limit 1
) as a
where not exists (select 1 from public.posts limit 1);
