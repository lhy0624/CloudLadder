# Cloud Ladder

数学 **社区** 与 **题库** 前端；**鉴权与帖子/题库列表已接 Supabase**（未配置环境变量时列表仍回退本地 mock）。

技术栈：**Next.js 14（App Router）** + **TypeScript** + **Tailwind CSS** + **Supabase（Auth + 可选 Postgres）**。

## Supabase 配置

1. 在 [Supabase](https://supabase.com) 新建项目，复制 **Project URL** 与 **anon public** key。
2. 项目根目录复制环境变量并填写：

   ```bash
   cp .env.example .env.local
   ```

   **部署到 Vercel 时**：必须在 Vercel 项目 **Settings → Environment Variables** 里同样添加 `NEXT_PUBLIC_SUPABASE_URL` 与 `NEXT_PUBLIC_SUPABASE_ANON_KEY`，并勾选 **Production**（预览域名还要勾选 **Preview**），保存后 **Redeploy**；仅 `.env.local` 不会出现在线上。

3. Supabase Dashboard → **Authentication → URL Configuration**：
   - **Site URL**：`http://localhost:3000`（开发）
   - **Redirect URLs** 增加：`http://localhost:3000/auth/callback`
4. 在 **SQL Editor** 依次执行（或 `supabase db push`）：
   - `supabase/migrations/00001_profiles.sql` — 注册后自动写入 `profiles`
   - `supabase/migrations/00002_posts_questions_comments.sql` — `posts` / `post_comments` / `questions` / `question_categories` 与 RLS
   - `supabase/migrations/00003_post_community_tags.sql` — 帖子 `community_tags`（社区标签，与题库无关）
   - `supabase/migrations/00004_seed_initial_posts.sql` — **可选**：在 `posts` 仍为空且已至少注册一名用户时，写入两条示例帖子（作者取 `profiles` 中任意一行）
   - `supabase/migrations/00005_api_grants.sql` — 为 `anon` / `authenticated` 授予表级权限；**若发帖报 `permission denied for table posts`，请执行本文件**
   - `supabase/migrations/00006_backfill_profiles_from_auth.sql` — **可选**：为已有登录用户补全 `profiles` 行；**若发帖报 `posts_author_id_fkey`，在 SQL Editor 执行一次**
   - `supabase/migrations/00007_post_favorites.sql` — `post_favorites` 表与触发器（**收藏**；执行后帖子页收藏按钮才会写入数据库）
   - `supabase/migrations/00008_drop_post_likes.sql` — **仅升级用**：若曾跑过旧版含 `post_likes` 的 00007，执行一次以删除点赞表

## 本地开发

```bash
npm install
npm run dev
```

打开 <http://localhost:3000>。使用 **注册** / **登录** 创建 Supabase 用户后，可访问题库与发帖演示页。登录后顶栏 **「我的」** 或点击邮箱进入 **`/profile` 个人主页**（昵称、密码、我的帖子、收藏）。

## 数据与 RLS 说明

- `src/lib/data/posts.ts`、`questions.ts` 在存在 `NEXT_PUBLIC_SUPABASE_*` 时会用 `createServerSupabase()` 查询上述表；**表里没有帖子时列表就是空的**（mock 仅在未配置环境变量时使用）。可先执行 `00004_seed_initial_posts.sql`（需先有一名注册用户），或在站内「发布新帖」自行发帖。帖子的 **`community_tags`** 为社区自由标签；题库题目仍使用 `questions.tags`（结构不同，互不影响）。
- 匿名用户可读帖子与评论、可读已发布题目与分类；发帖 / 评论 / 新建题目需 **已登录**（`author_id` 须为当前用户）。
- 在 Dashboard 插入示例题目时：`status = 'PUBLISHED'`，`author_id` 填某用户的 `profiles.id`（与 `auth.users.id` 相同），`tags` 使用与前端 `QuestionTag[]` 一致的 JSON 数组。

## 常用命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 本地开发 |
| `npm run build` | 生产构建 |
| `npm run lint` | ESLint |

## 目录说明

- `src/lib/supabase/` — 浏览器端、服务端、Middleware 中的 Supabase 客户端
- `src/lib/data/` — 当前 mock 数据与类型；接库时在此发查询
- `supabase/migrations/` — 示例 SQL，可在 Dashboard 执行

## 许可证

私有项目请自行补充许可证文件。
