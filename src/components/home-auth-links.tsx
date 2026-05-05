"use client";

import Link from "next/link";
import { useSession } from "@/hooks/use-session";

const authBtn =
  "rounded-lg border border-[var(--border)] bg-[var(--elevated)] px-5 py-2 text-sm font-medium text-[var(--foreground)] transition hover:border-[var(--foreground)]/25 hover:bg-[var(--foreground)]/10 hover:text-[var(--foreground-strong)]";

export function HomeAuthLinks() {
  const { session, loading } = useSession();

  if (loading) {
    return <div className="mx-auto h-10 w-48 rounded-lg bg-[var(--elevated)]" aria-hidden />;
  }

  if (session) {
    return (
      <p className="text-center text-sm text-[var(--muted)]">
        已登录为{" "}
        <span className="font-medium text-[var(--foreground-strong)]">{session.email}</span>
        ，请使用顶部导航继续。
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Link href="/login" className={authBtn}>
        登录
      </Link>
      <Link href="/register" className={`${authBtn} text-[var(--muted)] hover:text-[var(--foreground-strong)]`}>
        注册
      </Link>
    </div>
  );
}
