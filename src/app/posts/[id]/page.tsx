import Link from "next/link";
import { notFound } from "next/navigation";
import { PostComments } from "@/components/post-comments";
import { PostEngagement } from "@/components/post-engagement";
import { getPostById } from "@/lib/data/posts";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("zh-CN", { dateStyle: "medium", timeStyle: "short" });
}

type Props = { params: Promise<{ id: string }> };

export default async function PostDetailPage({ params }: Props) {
  const { id } = await params;
  const post = await getPostById(id);
  if (!post) notFound();

  return (
    <article className="space-y-6">
      <Link href="/posts" className="text-sm text-[var(--link)] hover:text-[var(--foreground-strong)]">
        ← 返回列表
      </Link>
      <header className="space-y-2 border-b border-[var(--border)] pb-6">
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
              key={name.toLowerCase()}
              href={`/posts?tag=${encodeURIComponent(name)}`}
              className="text-xs text-[var(--muted)] hover:text-[var(--accent)]"
            >
              #{name}
            </Link>
          ))}
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground-strong)]">{post.title}</h1>
        <p className="text-sm text-[var(--muted)]">
          {post.author.name ?? post.author.email} · {formatDate(post.createdAt)}
        </p>
        <PostEngagement postId={post.id} favoriteCount={post._count.favorites} variant="bar" />
        {post.sourcedQuestion && (
          <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-800 dark:text-emerald-200">
            已收录为题库题目（ID: {post.sourcedQuestion.id}，状态 {post.sourcedQuestion.status}）。
          </p>
        )}
      </header>
      <div className="prose prose-neutral max-w-none dark:prose-invert">
        <p className="whitespace-pre-wrap text-[var(--foreground)]">{post.body}</p>
      </div>
      <PostComments postId={post.id} initialComments={post.comments} />
    </article>
  );
}
