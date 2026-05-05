"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { createBrowserSupabase, isSupabaseConfigured } from "@/lib/supabase/browser";
import type { Author, Comment } from "@/lib/data/types";
import { useSession } from "@/hooks/use-session";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("zh-CN", { dateStyle: "medium", timeStyle: "short" });
}

type Props = {
  postId: string;
  initialComments: Comment[];
};

export function PostComments({ postId, initialComments }: Props) {
  const router = useRouter();
  const { session, loading } = useSession();
  const [draft, setDraft] = useState("");
  const [local, setLocal] = useState<Comment[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const all = useMemo(() => [...initialComments, ...local], [initialComments, local]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const body = draft.trim();
    if (!body || !session) return;
    setError(null);

    if (!isSupabaseConfigured()) {
      const id =
        typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `local_${Date.now()}`;
      const author: Author = { name: null, email: session.email };
      setLocal((prev) => [...prev, { id, body, createdAt: new Date().toISOString(), author }]);
      setDraft("");
      return;
    }

    const supabase = createBrowserSupabase();
    if (!supabase) {
      setError("无法连接 Supabase。");
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user?.id) {
      setError("请先登录。");
      return;
    }

    setPending(true);
    try {
      const { error: profileErr } = await supabase.from("profiles").upsert(
        { id: user.id, email: user.email ?? null },
        { onConflict: "id" },
      );
      if (profileErr) {
        setError(profileErr.message);
        return;
      }

      const { error: insertErr } = await supabase.from("post_comments").insert({
        post_id: postId,
        author_id: user.id,
        body,
      });

      if (insertErr) {
        setError(insertErr.message);
        return;
      }

      setDraft("");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-medium text-[var(--foreground-strong)]">评论</h2>
      <ul className="space-y-3">
        {all.length === 0 ? (
          <li className="text-sm text-[var(--muted)]">暂无评论。</li>
        ) : (
          all.map((c) => (
            <li key={c.id} className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 shadow-md shadow-black/35">
              <p className="whitespace-pre-wrap text-sm text-[var(--foreground)]">{c.body}</p>
              <p className="mt-2 text-xs text-[var(--muted)]">
                {c.author.name ?? c.author.email} · {formatDate(c.createdAt)}
              </p>
            </li>
          ))
        )}
      </ul>

      {error ? (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300" role="alert">
          {error}
        </p>
      ) : null}

      {loading ? (
        <div className="h-24 rounded-lg bg-[var(--border)]/30" aria-hidden />
      ) : session ? (
        <form onSubmit={(e) => void submit(e)} className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 shadow-md shadow-black/35">
          <label htmlFor="comment" className="sr-only">
            发表评论
          </label>
          <textarea
            id="comment"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={3}
            className="w-full resize-y rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
            placeholder={
              isSupabaseConfigured()
                ? "写下你的看法…（会保存到数据库）"
                : "写下你的看法…（未配置 Supabase 时仅保存在本页，刷新后消失）"
            }
          />
          <button
            type="submit"
            disabled={!draft.trim() || pending}
            className="rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-white shadow-md shadow-blue-500/20 transition hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending ? "发送中…" : "发表评论"}
          </button>
        </form>
      ) : (
        <p className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--elevated)] px-3 py-4 text-sm text-[var(--muted)]">
          请
          <Link
            href={`/login?next=${encodeURIComponent(`/posts/${postId}`)}`}
            className="mx-1 font-medium text-[var(--link)] underline hover:text-[var(--foreground-strong)]"
          >
            登录
          </Link>
          后发表评论。
        </p>
      )}
    </section>
  );
}
