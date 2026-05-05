import { Suspense } from "react";
import Link from "next/link";
import { RegisterForm } from "./register-form";

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md space-y-6 py-8">
      <div>
        <Link href="/" className="text-sm text-[var(--muted)] transition hover:text-[var(--foreground-strong)]">
          ← 返回首页
        </Link>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[var(--foreground-strong)]">注册</h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
          使用 Supabase Auth 注册；需在 <code className="rounded bg-[var(--elevated)] px-1">.env.local</code> 配置项目 URL 与
          Anon Key。
        </p>
      </div>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-8 shadow-xl shadow-black/40">
        <Suspense fallback={<div className="h-48 animate-pulse rounded-lg bg-[var(--elevated)]" aria-hidden />}>
          <RegisterForm />
        </Suspense>
      </div>
    </div>
  );
}
