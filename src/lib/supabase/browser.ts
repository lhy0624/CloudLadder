import { type SupabaseClient } from "@supabase/supabase-js";
import { createBrowserClient } from "@supabase/ssr";

function envUrl(): string | undefined {
  return process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || undefined;
}

function envAnonKey(): string | undefined {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || undefined;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(envUrl() && envAnonKey());
}

/** 未配置时给用户看的说明（区分本地与线上常见原因） */
export function supabaseEnvMissingMessage(): string {
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    const isLocal = host === "localhost" || host === "127.0.0.1";
    if (!isLocal) {
      return "当前页面读不到 Supabase 配置。请在 Vercel → 你的项目 → Settings → Environment Variables 中添加 **NEXT_PUBLIC_SUPABASE_URL** 与 **NEXT_PUBLIC_SUPABASE_ANON_KEY**（名称完全一致），并勾选 **Production**；若你打开的是 `*.vercel.app` 的预览链接，还要勾选 **Preview**。保存后务必在 Deployments 里 **Redeploy** 一次（必要时选 Redeploy without cache）。.env.local 不会上传到线上。";
    }
  }
  return "未配置 Supabase：请在项目根目录 **.env.local** 中填写 NEXT_PUBLIC_SUPABASE_URL 与 NEXT_PUBLIC_SUPABASE_ANON_KEY，保存后**重启** npm run dev。";
}

/** 浏览器端 Supabase；未配置环境变量时返回 null */
export function createBrowserSupabase(): SupabaseClient | null {
  const url = envUrl();
  const key = envAnonKey();
  if (!url || !key) return null;
  return createBrowserClient(url, key);
}
