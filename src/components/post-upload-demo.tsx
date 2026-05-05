"use client";

import { useCallback, useEffect, useState } from "react";
import { CommunityTagsField } from "@/components/community-tags-field";
import { normalizeCommunityTagList } from "@/lib/community-tags";
import { createBrowserSupabase, isSupabaseConfigured } from "@/lib/supabase/browser";

type MyPostRow = {
  id: string;
  title: string;
  body: string;
  stem_latex: string | null;
  community_tags: string[] | null;
  created_at: string;
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("zh-CN", { dateStyle: "medium", timeStyle: "short" });
}

export function PostUploadDemo() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [stemLatex, setStemLatex] = useState("");
  const [communityTags, setCommunityTags] = useState<string[]>([]);
  const [list, setList] = useState<MyPostRow[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const supabase = createBrowserSupabase();

  const refresh = useCallback(async () => {
    if (!supabase) {
      setList([]);
      return;
    }
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setList([]);
      return;
    }
    const { data, error } = await supabase
      .from("posts")
      .select("id, title, body, stem_latex, community_tags, created_at")
      .eq("author_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) {
      console.error("[PostUploadDemo] list", error.message);
      setList([]);
      return;
    }
    setList((data ?? []) as MyPostRow[]);
  }, [supabase]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const t = title.trim();
    const b = body.trim();
    if (!t) {
      setMsg("请填写标题。");
      return;
    }
    if (!b) {
      setMsg("请填写正文（可写题意、思路或附件说明）。");
      return;
    }
    if (!isSupabaseConfigured() || !supabase) {
      setMsg("未配置 NEXT_PUBLIC_SUPABASE_URL / ANON_KEY，无法保存到云端。");
      return;
    }
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setMsg("请先登录后再投稿。");
      return;
    }
    const latex = stemLatex.trim();
    const type = latex ? "QUESTION_SUBMISSION" : "DISCUSSION";
    const tags = normalizeCommunityTagList(communityTags);

    const { error: profileErr } = await supabase.from("profiles").upsert(
      { id: user.id, email: user.email ?? null },
      { onConflict: "id" },
    );
    if (profileErr) {
      setMsg(`无法同步用户资料：${profileErr.message}`);
      return;
    }

    const { error } = await supabase.from("posts").insert({
      type,
      title: t,
      body: b,
      stem_latex: latex || null,
      tags: [],
      community_tags: tags,
      author_id: user.id,
    });
    if (error) {
      setMsg(error.message);
      return;
    }
    setTitle("");
    setBody("");
    setStemLatex("");
    setCommunityTags([]);
    await refresh();
    setMsg("已保存到 Supabase。");
  }

  async function onRemove(id: string) {
    if (!supabase) return;
    await supabase.from("posts").delete().eq("id", id);
    await refresh();
  }

  return (
    <div className="space-y-10">
      <form
        onSubmit={(e) => void onSubmit(e)}
        className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-lg shadow-black/40"
      >
        <div className="space-y-2">
          <label htmlFor="demo-title" className="text-sm font-medium text-[var(--foreground-strong)]">
            标题
          </label>
          <input
            id="demo-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:ring-2 focus:ring-[var(--foreground)]/20"
            placeholder="例如：【投稿】一道二重积分"
          />
        </div>
        <CommunityTagsField tags={communityTags} onChange={setCommunityTags} id="post-community-tags" />
        <div className="space-y-2">
          <label htmlFor="demo-body" className="text-sm font-medium text-[var(--foreground-strong)]">
            正文
          </label>
          <textarea
            id="demo-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={5}
            className="w-full resize-y rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:ring-2 focus:ring-[var(--foreground)]/20"
            placeholder="题意、已知条件、你的解答或附件说明等"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="demo-latex" className="text-sm font-medium text-[var(--foreground-strong)]">
            题干 LaTeX（可选）
          </label>
          <textarea
            id="demo-latex"
            value={stemLatex}
            onChange={(e) => setStemLatex(e.target.value)}
            rows={3}
            className="latex-src w-full resize-y rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 font-mono text-sm outline-none focus:ring-2 focus:ring-[var(--foreground)]/20"
            placeholder={String.raw`例如：\int_0^1 x^2\,dx`}
          />
          <p className="text-xs text-[var(--muted)]">填写 LaTeX 时帖子类型为「带题投稿」；演示阶段不做 KaTeX 渲染，仅保存原文。</p>
        </div>
        {msg && (
          <p className="rounded-lg border border-[var(--border)] bg-[var(--elevated)] px-3 py-2 text-sm text-[var(--muted)]">
            {msg}
          </p>
        )}
        <button
          type="submit"
          className="rounded-xl bg-[var(--foreground-strong)] px-6 py-2.5 text-sm font-semibold text-[var(--background)] shadow-lg shadow-black/40 transition hover:bg-[#e4e4e4]"
        >
          保存投稿
        </button>
      </form>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-[var(--foreground-strong)]">我的投稿</h2>
        {!isSupabaseConfigured() ? (
          <p className="text-sm text-[var(--muted)]">配置 Supabase 环境变量并登录后，此处会列出你在云端保存的帖子。</p>
        ) : !supabase ? (
          <p className="text-sm text-[var(--muted)]">无法初始化客户端。</p>
        ) : list.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">暂无记录。提交上方表单或确认已登录。</p>
        ) : (
          <ul className="space-y-3">
            {list.map((p) => (
              <li
                key={p.id}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-md shadow-black/35"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="font-medium text-[var(--foreground-strong)]">{p.title}</h3>
                  <span className="text-xs text-[var(--muted)]">{formatDate(p.created_at)}</span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm text-[var(--muted)]">{p.body}</p>
                {(p.community_tags?.length ?? 0) > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(p.community_tags ?? []).map((name) => (
                      <span
                        key={name.toLowerCase()}
                        className="rounded-full border border-[var(--border)] bg-[var(--elevated)] px-2 py-0.5 text-xs text-[var(--muted)]"
                      >
                        #{name}
                      </span>
                    ))}
                  </div>
                ) : null}
                {p.stem_latex ? (
                  <pre className="latex-src mt-3 overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 font-mono text-xs">
                    {p.stem_latex}
                  </pre>
                ) : null}
                <button
                  type="button"
                  onClick={() => void onRemove(p.id)}
                  className="mt-3 text-xs text-[var(--muted)] underline hover:text-[var(--foreground-strong)]"
                >
                  删除本条
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
