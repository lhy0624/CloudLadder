"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createBrowserSupabase, isSupabaseConfigured } from "@/lib/supabase/browser";

type Props = {
  postId: string;
};

export function DeleteMyPostButton({ postId }: Props) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function onDelete() {
    if (!window.confirm("确定删除该帖？删除后无法恢复，相关评论也会被一并删除。")) return;
    setMsg(null);
    if (!isSupabaseConfigured()) {
      setMsg("未配置 Supabase。");
      return;
    }
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    setPending(true);
    const { error } = await supabase.from("posts").delete().eq("id", postId);
    setPending(false);
    if (error) {
      setMsg(error.message);
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => void onDelete()}
        className="rounded-md border border-red-500/40 bg-red-500/10 px-2 py-1 text-xs font-medium text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
      >
        {pending ? "删除中…" : "删除帖子"}
      </button>
      {msg ? <span className="text-xs text-red-400">{msg}</span> : null}
    </div>
  );
}
