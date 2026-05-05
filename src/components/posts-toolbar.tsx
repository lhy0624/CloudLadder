"use client";

import Link from "next/link";
import { useSession } from "@/hooks/use-session";

export function PostsToolbar() {
  const { session, loading } = useSession();

  if (loading) {
    return <div className="h-10 rounded-xl bg-[var(--elevated)]" aria-hidden />;
  }

  if (!session) {
    return (
      <p className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--elevated)] px-3 py-2 text-sm text-[var(--muted)]">
        浏览帖子无需登录。要
        <Link
          href="/login?next=%2Fposts%2Fnew"
          className="mx-1 font-medium text-[var(--link)] underline hover:text-[var(--foreground-strong)]"
        >
          登录
        </Link>
        后可发布新帖。
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-[var(--muted)]">已登录，可以发布新帖。</p>
      <Link
        href="/posts/new"
        className="rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-500/25 transition hover:bg-[var(--accent-hover)]"
      >
        发布新帖
      </Link>
    </div>
  );
}
