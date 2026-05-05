"use client";

import Link from "next/link";
import { useSession } from "@/hooks/use-session";

export function HomeCta() {
  const { session, loading } = useSession();

  if (loading) {
    return <div className="mx-auto h-28 w-full max-w-md rounded-2xl bg-[var(--elevated)]" aria-hidden />;
  }

  const questionsHref = session ? "/questions" : "/login?next=%2Fquestions";

  const primaryBtn =
    "inline-flex min-h-[3.25rem] flex-1 items-center justify-center rounded-2xl bg-[var(--foreground-strong)] px-8 py-3.5 text-center text-base font-semibold text-[var(--background)] shadow-lg shadow-black/45 transition hover:bg-[#e4e4e4] sm:max-w-xs sm:flex-none";
  const secondaryBtn =
    "inline-flex min-h-[3.25rem] flex-1 items-center justify-center rounded-2xl border-2 border-[var(--border)] bg-[var(--card)] px-8 py-3.5 text-center text-base font-semibold text-[var(--foreground)] shadow-md shadow-black/35 transition hover:border-[var(--foreground)]/30 hover:bg-[var(--elevated)] sm:max-w-xs sm:flex-none";

  return (
    <div className="flex flex-col items-stretch justify-center gap-4 sm:flex-row sm:items-center sm:justify-center">
      <Link href="/posts" className={primaryBtn}>
        进入社区
      </Link>
      <Link href={questionsHref} className={secondaryBtn} title={session ? "访问题库" : "登录后可访问题库"}>
        访问题库
      </Link>
    </div>
  );
}
