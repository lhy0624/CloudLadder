"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/hooks/use-session";
import { createBrowserSupabase } from "@/lib/supabase/browser";

const navMuted = "text-sm text-[var(--muted)] transition hover:text-[var(--foreground-strong)]";
const authBtn =
  "rounded-lg border border-[var(--border)] bg-[var(--elevated)] px-4 py-1.5 text-xs font-medium text-[var(--foreground)] transition hover:border-[var(--foreground)]/25 hover:bg-[var(--foreground)]/10 hover:text-[var(--foreground-strong)]";

export function SiteHeader() {
  const router = useRouter();
  const { session, loading, refresh } = useSession();

  async function logout() {
    const supabase = createBrowserSupabase();
    if (supabase) {
      await supabase.auth.signOut();
    }
    refresh();
    router.refresh();
    router.push("/");
  }

  return (
    <header className="border-b border-[var(--border)] bg-[var(--card)]/90 backdrop-blur-md">
      <div className="relative mx-auto flex min-h-[3.5rem] max-w-3xl items-center px-4 py-3">
        <div className="z-10 flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-2">
          <Link href="/posts" className={navMuted}>
            社区
          </Link>
          {!loading && session ? (
            <Link href="/profile" className={navMuted}>
              我的
            </Link>
          ) : null}
          {!loading &&
            (session ? (
              <Link href="/questions" className={navMuted}>
                题库
              </Link>
            ) : (
              <Link href="/login?next=%2Fquestions" className={navMuted} title="登录后可访问题库">
                题库
              </Link>
            ))}
          <Link href="/contact" className={navMuted}>
            联系我们
          </Link>
        </div>

        <Link
          href="/"
          className="pointer-events-auto absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-center text-xs font-semibold tracking-tight text-[var(--foreground-strong)] sm:text-sm"
        >
          Cloud Ladder
        </Link>

        <div className="z-10 flex min-w-0 flex-1 flex-wrap items-center justify-end gap-2">
          {loading ? (
            <span className="inline-block h-8 w-28 shrink-0 rounded-md bg-[var(--elevated)]" aria-hidden />
          ) : session ? (
            <span className="flex flex-wrap items-center justify-end gap-2">
              <Link
                href="/profile"
                className="max-w-[10rem] truncate text-sm text-[var(--muted)] transition hover:text-[var(--foreground-strong)]"
                title={session.email}
              >
                {session.email}
              </Link>
              <button
                type="button"
                onClick={logout}
                className={`${authBtn} text-[var(--muted)] hover:text-[var(--foreground-strong)]`}
              >
                退出
              </button>
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Link href="/login" className={authBtn}>
                登录
              </Link>
              <Link href="/register" className={authBtn}>
                注册
              </Link>
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
