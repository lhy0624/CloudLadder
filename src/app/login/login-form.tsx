"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { safeInternalNext } from "@/lib/safe-next";
import { createBrowserSupabase, isSupabaseConfigured } from "@/lib/supabase/browser";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const trimmed = email.trim();
    if (!trimmed) {
      setError("请输入邮箱。");
      return;
    }
    if (!password) {
      setError("请输入密码。");
      return;
    }

    setPending(true);
    try {
      if (!isSupabaseConfigured()) {
        setPending(false);
        setError("未配置 Supabase：请在 .env.local 中填写 NEXT_PUBLIC_SUPABASE_URL 与 NEXT_PUBLIC_SUPABASE_ANON_KEY。");
        return;
      }
      const supabase = createBrowserSupabase()!;
      const { error: signError } = await supabase.auth.signInWithPassword({
        email: trimmed,
        password,
      });
      setPending(false);
      if (signError) {
        setError(signError.message);
        return;
      }
      const next = safeInternalNext(searchParams.get("next"));
      router.push(next);
      router.refresh();
    } catch (err) {
      setPending(false);
      setError(err instanceof Error ? err.message : "登录失败");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="email" className="block text-sm font-medium text-[var(--foreground-strong)]">
          邮箱
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-[var(--foreground)] outline-none ring-offset-2 ring-offset-[var(--card)] focus:ring-2 focus:ring-[var(--accent)]/50"
          placeholder="you@example.com"
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="password" className="block text-sm font-medium text-[var(--foreground-strong)]">
          密码
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-[var(--foreground)] outline-none ring-offset-2 ring-offset-[var(--card)] focus:ring-2 focus:ring-[var(--accent)]/50"
          placeholder="••••••••"
        />
      </div>
      {error && (
        <p className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300" role="alert">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-[var(--accent)] py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "登录中…" : "登录"}
      </button>
      <p className="text-center text-xs text-[var(--muted)]">使用 Supabase Auth：请在控制台创建用户或先注册账号。</p>
      <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-sm">
        <Link href="/" className="text-[var(--link)] underline hover:text-[var(--foreground-strong)]">
          返回首页
        </Link>
        <span className="text-[var(--border)]">|</span>
        <Link href="/register" className="text-[var(--accent-green)] underline hover:text-[var(--accent-green-hover)]">
          注册账号
        </Link>
      </p>
    </form>
  );
}
