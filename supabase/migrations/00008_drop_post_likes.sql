-- 若曾执行过旧版 00007（含 post_likes），执行本文件移除点赞表与相关函数（CASCADE 会一并删掉触发器）。
-- 全新环境若只执行当前 00007，无需本文件。

drop table if exists public.post_likes cascade;
drop function if exists public.bump_post_like_count();
