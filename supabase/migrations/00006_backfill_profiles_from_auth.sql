-- 若注册时未写入 public.profiles（例如触发器未建、或用户早于 00001 注册），
-- 发帖会因 posts_author_id_fkey 失败。本脚本为 auth.users 中尚无 profile 的用户补一行。

insert into public.profiles (id, email)
select u.id, u.email
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id)
on conflict (id) do nothing;
