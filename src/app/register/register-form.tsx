"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createBrowserSupabase, isSupabaseConfigured, supabaseEnvMissingMessage } from "@/lib/supabase/browser";

export function RegisterForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    const trimmed = email.trim();
    if (!trimmed || !password) {
      setError("请填写邮箱和密码。");
      return;
    }
    if (password.length < 6) {
      setError("密码至少 6 位（Supabase 默认策略）。");
      return;
    }

    setPending(true);
    try {
      if (!isSupabaseConfigured()) {
        setPending(false);
        setError(supabaseEnvMissingMessage());
        return;
      }
      const supabase = createBrowserSupabase()!;
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: trimmed,
        password,
      });
      setPending(false);
      if (signUpError) {
        setError(signUpError.message);
        return;
      }
      if (data.session) {
        router.push("/");
        router.refresh();
        return;
      }
      setInfo("注册成功，请前往登录。");
    } catch (err) {
      setPending(false);
      setError(err instanceof Error ? err.message : "注册失败");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="reg-email" className="block text-sm font-medium text-[var(--foreground-strong)]">
          邮箱
        </label>
        <input
          id="reg-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-[var(--foreground)] outline-none focus:ring-2 focus:ring-[var(--accent)]/50"
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="reg-password" className="block text-sm font-medium text-[var(--foreground-strong)]">
          密码
        </label>
        <input
          id="reg-password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-[var(--foreground)] outline-none focus:ring-2 focus:ring-[var(--accent)]/50"
        />
      </div>
      {error && (
        <p className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-300" role="alert">
          {error}
        </p>
      )}
      {info && <p className="rounded-md bg-[var(--elevated)] px-3 py-2 text-sm text-[var(--muted)]">{info}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-[var(--foreground-strong)] py-3 text-sm font-semibold text-[var(--background)] transition hover:bg-[#e4e4e4] disabled:opacity-60"
      >
        {pending ? "提交中…" : "注册"}
      </button>
      <p className="text-center text-sm">
        <Link href="/login" className="text-[var(--link)] underline hover:text-[var(--foreground-strong)]">
          已有账号？去登录
        </Link>
      </p>
    </form>
  );
}
