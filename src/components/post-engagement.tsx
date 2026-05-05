"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { createBrowserSupabase, isSupabaseConfigured } from "@/lib/supabase/browser";

type Props = {
  postId: string;
  favoriteCount: number;
  /** compact：列表行内；bar：详情页稍大按钮 */
  variant?: "compact" | "bar";
};

export function PostEngagement({ postId, favoriteCount, variant = "compact" }: Props) {
  const router = useRouter();
  const supabase = createBrowserSupabase();
  const [favs, setFavs] = useState(favoriteCount);
  const [favorited, setFavorited] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    setFavs(favoriteCount);
  }, [favoriteCount]);

  const loadState = useCallback(async () => {
    setErr(null);
    if (!isSupabaseConfigured() || !supabase) {
      setUserId(null);
      setFavorited(false);
      return;
    }
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user?.id) {
      setUserId(null);
      setFavorited(false);
      return;
    }
    setUserId(user.id);
    const { data } = await supabase
      .from("post_favorites")
      .select("post_id")
      .eq("post_id", postId)
      .eq("user_id", user.id)
      .maybeSingle();
    setFavorited(Boolean(data));
  }, [postId, supabase]);

  useEffect(() => {
    void loadState();
  }, [loadState]);

  async function ensureProfile(uid: string, email: string | undefined) {
    if (!supabase) return;
    await supabase.from("profiles").upsert({ id: uid, email: email ?? null }, { onConflict: "id" });
  }

  async function toggleFavorite() {
    if (!isSupabaseConfigured() || !supabase || !userId) return;
    setBusy(true);
    setErr(null);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user?.id) return;
      await ensureProfile(user.id, user.email ?? undefined);
      if (favorited) {
        const { error } = await supabase.from("post_favorites").delete().match({ post_id: postId, user_id: user.id });
        if (error) throw new Error(error.message);
        setFavorited(false);
        setFavs((n) => Math.max(0, n - 1));
      } else {
        const { error } = await supabase.from("post_favorites").insert({ post_id: postId, user_id: user.id });
        if (error) throw new Error(error.message);
        setFavorited(true);
        setFavs((n) => n + 1);
      }
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "收藏失败");
      await loadState();
    } finally {
      setBusy(false);
    }
  }

  const btn =
    variant === "bar"
      ? "rounded-lg border px-3 py-1.5 text-sm font-medium transition"
      : "rounded-md border px-2 py-1 text-xs font-medium transition";

  const on = "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--foreground-strong)]";
  const off = "border-[var(--border)] bg-[var(--elevated)] text-[var(--muted)] hover:border-[var(--accent)]/40 hover:text-[var(--foreground-strong)]";

  if (!isSupabaseConfigured()) {
    return (
      <span className={variant === "bar" ? "text-sm text-[var(--muted)]" : "text-xs text-[var(--muted)]"}>
        收藏 {favs}
        <span className="ml-2 opacity-80">（未接 Supabase，无互动）</span>
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {userId ? (
        <button
          type="button"
          disabled={busy}
          aria-pressed={favorited}
          onClick={() => void toggleFavorite()}
          className={`${btn} ${favorited ? on : off}`}
        >
          {busy ? "…" : favorited ? "已收藏" : "收藏"} <span className="tabular-nums opacity-90">{favs}</span>
        </button>
      ) : (
        <span className={variant === "bar" ? "text-sm text-[var(--muted)]" : "text-xs text-[var(--muted)]"}>
          收藏 {favs}
          <span className="mx-1">·</span>
          <Link href={`/login?next=${encodeURIComponent(`/posts/${postId}`)}`} className="text-[var(--link)] underline">
            登录
          </Link>
          后可收藏
        </span>
      )}
      {err ? <span className="text-xs text-red-400">{err}</span> : null}
    </div>
  );
}
