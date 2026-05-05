import Link from "next/link";
import { DeleteMyPostButton } from "@/components/delete-my-post-button";
import type { FavoritedPostEntry, PostSummary } from "@/lib/data/types";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("zh-CN", { dateStyle: "medium", timeStyle: "short" });
}

function typeBadge(type: PostSummary["type"]) {
  return type === "QUESTION_SUBMISSION" ? (
    <span className="rounded bg-violet-500/15 px-2 py-0.5 text-xs font-medium text-violet-300">带题投稿</span>
  ) : (
    <span className="rounded bg-[var(--border)] px-2 py-0.5 text-xs text-[var(--muted)]">讨论</span>
  );
}

export function ProfilePostCard({ post, showDelete = false }: { post: PostSummary; showDelete?: boolean }) {
  return (
    <li className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-md shadow-black/35">
      <div className="flex flex-wrap items-center gap-2">
        {typeBadge(post.type)}
        {post.communityTags.map((name) => (
          <span key={name.toLowerCase()} className="text-xs text-[var(--muted)]">
            #{name}
          </span>
        ))}
      </div>
      <Link href={`/posts/${post.id}`} className="mt-2 block font-medium text-[var(--foreground-strong)] hover:text-[var(--accent)]">
        {post.title}
      </Link>
      <p className="mt-1 line-clamp-2 text-sm text-[var(--muted)]">{post.body}</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-2">
        <p className="text-xs text-[var(--muted)]">
          {formatDate(post.createdAt)} · 评论 {post._count.comments} · 收藏 {post._count.favorites}
        </p>
        {showDelete ? <DeleteMyPostButton postId={post.id} /> : null}
      </div>
    </li>
  );
}

export function ProfileFavoritedCard({ entry }: { entry: FavoritedPostEntry }) {
  const { post, favoritedAt } = entry;
  return (
    <li className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-md shadow-black/35">
      <p className="text-xs text-[var(--muted)]">收藏于 {formatDate(favoritedAt)}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {typeBadge(post.type)}
        {post.communityTags.map((name) => (
          <span key={name.toLowerCase()} className="text-xs text-[var(--muted)]">
            #{name}
          </span>
        ))}
      </div>
      <Link href={`/posts/${post.id}`} className="mt-2 block font-medium text-[var(--foreground-strong)] hover:text-[var(--accent)]">
        {post.title}
      </Link>
      <p className="mt-1 line-clamp-2 text-sm text-[var(--muted)]">{post.body}</p>
      <p className="mt-2 text-xs text-[var(--muted)]">
        作者 {post.author.name ?? post.author.email} · {formatDate(post.createdAt)}
      </p>
    </li>
  );
}
