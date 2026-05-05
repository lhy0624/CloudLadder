"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createBrowserSupabase, isSupabaseConfigured } from "@/lib/supabase/browser";

type Props = {
  userId: string;
  accountEmail: string | undefined;
  initialNickname: string;
};

export function ProfileSettingsPanel({ userId, accountEmail, initialNickname }: Props) {
  const router = useRouter();
  const [nickname, setNickname] = useState(initialNickname);
  const [nickMsg, setNickMsg] = useState<string | null>(null);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [savingNick, setSavingNick] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    setNickname(initialNickname);
  }, [initialNickname]);

  async function saveNickname(e: React.FormEvent) {
    e.preventDefault();
    setNickMsg(null);
    if (!isSupabaseConfigured()) {
      setNickMsg("未配置 Supabase。");
      return;
    }
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    setSavingNick(true);
    const name = nickname.trim();
    const { error } = await supabase.from("profiles").update({ full_name: name || null }).eq("id", userId);
    setSavingNick(false);
    if (error) setNickMsg(error.message);
    else {
      setNickMsg("昵称已保存。");
      router.refresh();
    }
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg(null);
    if (pw.length < 6) {
      setPwMsg("新密码至少 6 位。");
      return;
    }
    if (pw !== pw2) {
      setPwMsg("两次输入的新密码不一致。");
      return;
    }
    const supabase = createBrowserSupabase();
    if (!supabase) {
      setPwMsg("未配置 Supabase。");
      return;
    }
    setSavingPw(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setSavingPw(false);
    if (error) setPwMsg(error.message);
    else {
      setPwMsg("密码已更新，请牢记新密码。");
      setPw("");
      setPw2("");
    }
  }

  const field =
    "w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:ring-2 focus:ring-[var(--accent)]/40";

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-lg shadow-black/40">
        <h2 className="text-lg font-semibold text-[var(--foreground-strong)]">资料与账号</h2>
        <div className="space-y-1 text-sm">
          <p className="text-[var(--muted)]">登录邮箱（用于登录的账号）</p>
          <p className="font-medium text-[var(--foreground-strong)]">{accountEmail ?? "—"}</p>
          <p className="text-xs text-[var(--muted)]">
            修改邮箱由 Supabase Auth 管理：若需更换，可在项目 Dashboard → Authentication 中操作，或后续接入「改绑邮箱」流程。
          </p>
        </div>
        <form onSubmit={(e) => void saveNickname(e)} className="space-y-3 border-t border-[var(--border)] pt-4">
          <div className="space-y-2">
            <label htmlFor="profile-nick" className="text-sm font-medium text-[var(--foreground-strong)]">
              昵称 / 显示名
            </label>
            <input
              id="profile-nick"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={80}
              className={field}
              placeholder="在社区、评论等处展示的名字"
              autoComplete="nickname"
            />
          </div>
          {nickMsg ? <p className="text-sm text-[var(--muted)]">{nickMsg}</p> : null}
          <button
            type="submit"
            disabled={savingNick}
            className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-500/20 transition hover:bg-[var(--accent-hover)] disabled:opacity-60"
          >
            {savingNick ? "保存中…" : "保存昵称"}
          </button>
        </form>
      </section>

      <section className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-lg shadow-black/40">
        <h2 className="text-lg font-semibold text-[var(--foreground-strong)]">密码</h2>
        <p className="text-sm text-[var(--muted)]">设置新密码后，下次登录请使用新密码。无需填写旧密码（你已登录）。</p>
        <form onSubmit={(e) => void savePassword(e)} className="space-y-3">
          <div className="space-y-2">
            <label htmlFor="profile-pw1" className="text-sm font-medium text-[var(--foreground-strong)]">
              新密码
            </label>
            <input
              id="profile-pw1"
              type="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              autoComplete="new-password"
              className={field}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="profile-pw2" className="text-sm font-medium text-[var(--foreground-strong)]">
              确认新密码
            </label>
            <input
              id="profile-pw2"
              type="password"
              value={pw2}
              onChange={(e) => setPw2(e.target.value)}
              autoComplete="new-password"
              className={field}
            />
          </div>
          {pwMsg ? <p className="text-sm text-[var(--muted)]">{pwMsg}</p> : null}
          <button
            type="submit"
            disabled={savingPw}
            className="rounded-lg border border-[var(--border)] bg-[var(--elevated)] px-4 py-2 text-sm font-semibold text-[var(--foreground-strong)] transition hover:bg-[var(--foreground)]/10 disabled:opacity-60"
          >
            {savingPw ? "更新中…" : "更新密码"}
          </button>
        </form>
      </section>
    </div>
  );
}
