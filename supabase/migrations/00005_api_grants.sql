-- 让 anon / authenticated 在表级有权限，RLS 策略才会生效。
-- 若未执行本文件，客户端可能出现：permission denied for table posts

grant usage on schema public to anon, authenticated;

grant select on table public.profiles to anon, authenticated;
grant insert, update on table public.profiles to authenticated;

grant select on table public.posts to anon, authenticated;
grant insert, update, delete on table public.posts to authenticated;

grant select on table public.post_comments to anon, authenticated;
grant insert, update, delete on table public.post_comments to authenticated;

grant select on table public.question_categories to anon, authenticated;

grant select on table public.questions to anon, authenticated;
grant insert, update, delete on table public.questions to authenticated;
