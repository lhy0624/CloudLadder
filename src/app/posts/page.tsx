import Link from "next/link";
import { PostEngagement } from "@/components/post-engagement";
import { PostsToolbar } from "@/components/posts-toolbar";
import { filterPostSummaries, getPosts } from "@/lib/data/posts";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("zh-CN", { dateStyle: "medium", timeStyle: "short" });
}

function pickSearchParam(v: string | string[] | undefined): string {
  if (Array.isArray(v)) return (v[0] ?? "").trim();
  return (v ?? "").trim();
}

type PageProps = {
  searchParams: Record<string, string | string[] | undefined>;
};

function popularCommunityTags(
  posts: { communityTags: string[] }[],
  limit: number,
): { name: string; count: number }[] {
  const tagCounts = new Map<string, { display: string; count: number }>();
  for (const p of posts) {
    for (const t of p.communityTags) {
      const k = t.toLowerCase();
      const cur = tagCounts.get(k);
      if (cur) cur.count += 1;
      else tagCounts.set(k, { display: t, count: 1 });
    }
  }
  return Array.from(tagCounts.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
    .map(({ display, count }) => ({ name: display, count }));
}

export default async function PostsPage({ searchParams }: PageProps) {
  const q = pickSearchParam(searchParams.q);
  const tag = pickSearchParam(searchParams.tag);
  const all = await getPosts();
  const posts = filterPostSummaries(all, { query: q, communityTag: tag || undefined });
  const popular = popularCommunityTags(all, 16);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground-strong)]">社区</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          未登录可浏览帖子；发帖、评论、题库需登录。帖子上的「社区标签」仅用于本页搜索与筛选，与题库标签无关。
        </p>
      </div>
      <form
        action="/posts"
        method="get"
        className="flex flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 shadow-lg shadow-black/40 sm:flex-row sm:items-center sm:gap-3"
        role="search"
      >
        {tag ? <input type="hidden" name="tag" value={tag} /> : null}
        <label htmlFor="post-search" className="sr-only">
          搜索帖子
        </label>
        <input
          id="post-search"
          type="search"
          name="q"
          defaultValue={q}
          placeholder="搜索标题、正文、社区标签或作者…"
          autoComplete="off"
          className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
        />
        <div className="flex shrink-0 gap-2">
          <button
            type="submit"
            className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-500/20 transition hover:bg-[var(--accent-hover)]"
          >
            搜索
          </button>
          {q || tag ? (
            <Link
              href="/posts"
              className="inline-flex items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--elevated)] px-4 py-2 text-sm text-[var(--link)] transition hover:bg-[var(--accent)]/10"
            >
              清除
            </Link>
          ) : null}
        </div>
      </form>

      {tag ? (
        <p className="text-sm text-[var(--muted)]">
          当前社区标签「<span className="font-medium text-[var(--foreground-strong)]">{tag}</span>」
          {posts.length > 0 ? (
            <>
              ，共 <span className="font-medium text-[var(--foreground-strong)]">{posts.length}</span> 条。
            </>
          ) : (
            <>，暂无匹配帖子。</>
          )}{" "}
          <Link href={q ? `/posts?q=${encodeURIComponent(q)}` : "/posts"} className="text-[var(--link)] underline hover:text-[var(--foreground-strong)]">
            仅清除标签筛选
          </Link>
        </p>
      ) : null}

      {q ? (
        <p className="text-sm text-[var(--muted)]">
          {posts.length > 0 ? (
            <>
              与「<span className="font-medium text-[var(--foreground-strong)]">{q}</span>」相关的帖子共{" "}
              <span className="font-medium text-[var(--foreground-strong)]">{posts.length}</span> 条。
            </>
          ) : (
            <>
              未找到与「<span className="font-medium text-[var(--foreground-strong)]">{q}</span>」相关的帖子，可换个关键词或{" "}
              <Link href="/posts" className="text-[var(--link)] underline hover:text-[var(--foreground-strong)]">
                查看全部
              </Link>
              。
            </>
          )}
        </p>
      ) : null}

      {popular.length > 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-3 shadow-md shadow-black/35">
          <p className="mb-2 text-xs font-medium text-[var(--muted)]">热门社区标签</p>
          <div className="flex flex-wrap gap-2">
            {popular.map(({ name, count }) => {
              const active = name.toLowerCase() === tag.toLowerCase();
              const href =
                q.trim() !== ""
                  ? `/posts?q=${encodeURIComponent(q)}&tag=${encodeURIComponent(name)}`
                  : `/posts?tag=${encodeURIComponent(name)}`;
              return (
                <Link
                  key={name.toLowerCase()}
                  href={href}
                  className={
                    active
                      ? "rounded-full border border-[var(--accent)] bg-[var(--accent)]/15 px-2.5 py-1 text-xs font-medium text-[var(--foreground-strong)]"
                      : "rounded-full border border-[var(--border)] bg-[var(--elevated)] px-2.5 py-1 text-xs text-[var(--muted)] transition hover:border-[var(--accent)]/40 hover:text-[var(--foreground-strong)]"
                  }
                >
                  #{name}
                  <span className="ml-1 tabular-nums opacity-70">{count}</span>
                </Link>
              );
            })}
          </div>
        </div>
      ) : null}

      <PostsToolbar />
      <ul className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-xl shadow-black/45">
        {posts.length === 0 ? (
          <li className="px-4 py-8 text-center text-sm text-[var(--muted)]">
            {q || tag ? "没有匹配的帖子。" : "暂无帖子。"}
          </li>
        ) : (
          posts.map((post) => (
            <li key={post.id} className="px-4 py-4 transition hover:bg-[var(--elevated)]">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={
                    post.type === "QUESTION_SUBMISSION"
                      ? "rounded bg-violet-500/15 px-2 py-0.5 text-xs font-medium text-violet-300"
                      : "rounded bg-[var(--border)] px-2 py-0.5 text-xs text-[var(--muted)]"
                  }
                >
                  {post.type === "QUESTION_SUBMISSION" ? "带题投稿" : "讨论"}
                </span>
                {post.communityTags.map((name) => (
                  <Link
                    key={`${post.id}-${name.toLowerCase()}`}
                    href={`/posts?tag=${encodeURIComponent(name)}`}
                    className="text-xs text-[var(--muted)] hover:text-[var(--accent)]"
                  >
                    #{name}
                  </Link>
                ))}
              </div>
              <Link href={`/posts/${post.id}`} className="mt-1 block">
                <h2 className="font-medium text-[var(--foreground-strong)]">{post.title}</h2>
                <p className="mt-1 line-clamp-2 text-sm text-[var(--muted)]">{post.body}</p>
              </Link>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                <p className="text-xs text-[var(--muted)]">
                  {post.author.name ?? post.author.email} · {formatDate(post.createdAt)} · 评论 {post._count.comments}
                </p>
                <PostEngagement postId={post.id} favoriteCount={post._count.favorites} variant="compact" />
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
