import Link from "next/link";
import { Suspense } from "react";
import { HomeAuthLinks } from "@/components/home-auth-links";
import { HomeCta } from "@/components/home-cta";

export default function HomePage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-10 pt-12 md:gap-12 md:pt-20">
      <header className="space-y-4 text-center">
        <p className="text-[11px] font-medium tracking-[0.2em] text-[var(--muted)]">让世界来认识你</p>
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-[var(--foreground-strong)] md:text-4xl">
          Cloud Ladder
        </h1>
        <p className="mx-auto max-w-xl text-pretty text-base leading-relaxed text-[var(--muted)] md:text-[17px]">
          社区讨论与题目投稿，与结构化 LaTeX 题库并存。当前为纯前端演示（mock 数据）；未登录可浏览社区帖子，登录后可访问题库、发布新帖与评论。
        </p>
      </header>

      <Suspense
        fallback={<div className="mx-auto h-28 w-full max-w-md rounded-2xl bg-[var(--elevated)]" aria-hidden />}
      >
        <HomeCta />
      </Suspense>

      <Suspense fallback={<div className="mx-auto h-10 w-48 rounded-lg bg-[var(--elevated)]" aria-hidden />}>
        <HomeAuthLinks />
      </Suspense>

      <p className="text-center text-sm text-[var(--muted)]">
        <Link href="/contact" className="underline decoration-[var(--border)] underline-offset-4 transition hover:text-[var(--foreground-strong)]">
          联系我们
        </Link>
      </p>
    </div>
  );
}
