import { Suspense } from "react";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md flex-col justify-center py-8">
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-8 shadow-xl shadow-black/40">
        <h1 className="text-center text-xl font-semibold tracking-tight text-[var(--foreground-strong)]">登录 Cloud Ladder</h1>
        <p className="mt-2 text-center text-sm text-[var(--muted)]">使用邮箱与密码进入（演示模式）</p>
        <div className="mt-8">
          <Suspense fallback={<div className="h-48 animate-pulse rounded-lg bg-[var(--border)]/30" aria-hidden />}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
