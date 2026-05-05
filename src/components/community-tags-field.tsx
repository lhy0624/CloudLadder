"use client";

import { useCallback, useState } from "react";
import {
  COMMUNITY_TAG_MAX_COUNT,
  COMMUNITY_TAG_MAX_LENGTH,
  normalizeCommunityTagList,
  parseCommunityTagToken,
} from "@/lib/community-tags";

type Props = {
  tags: string[];
  onChange: (tags: string[]) => void;
  id?: string;
};

export function CommunityTagsField({ tags, onChange, id = "community-tags-input" }: Props) {
  const [draft, setDraft] = useState("");

  const addToken = useCallback(
    (token: string) => {
      const t = parseCommunityTagToken(token);
      if (!t) return;
      onChange(normalizeCommunityTagList([...tags, t]));
      setDraft("");
    },
    [tags, onChange],
  );

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === "," || e.key === "，") {
      e.preventDefault();
      if (draft.trim()) addToken(draft);
      return;
    }
    if (e.key === "Backspace" && !draft && tags.length > 0) {
      onChange(tags.slice(0, -1));
    }
  }

  function removeTag(label: string) {
    const k = label.toLowerCase();
    onChange(tags.filter((x) => x.toLowerCase() !== k));
  }

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium text-[var(--foreground-strong)]">
        社区标签
      </label>
      <p className="text-xs text-[var(--muted)]">
        仅用于社区列表与搜索，与题库题目标签无关。最多 {COMMUNITY_TAG_MAX_COUNT} 个，每个不超过 {COMMUNITY_TAG_MAX_LENGTH}{" "}
        字；回车、逗号或顿号添加。
      </p>
      <div className="flex min-h-[2.75rem] flex-wrap items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--background)] px-2 py-2 focus-within:ring-2 focus-within:ring-[var(--foreground)]/20">
        {tags.map((t) => (
          <span
            key={t.toLowerCase()}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--elevated)] px-2.5 py-0.5 text-xs text-[var(--foreground-strong)]"
          >
            #{t}
            <button
              type="button"
              className="rounded p-0.5 text-[var(--muted)] hover:text-[var(--foreground-strong)]"
              aria-label={`移除标签 ${t}`}
              onClick={() => removeTag(t)}
            >
              ×
            </button>
          </span>
        ))}
        <input
          id={id}
          type="text"
          value={draft}
          maxLength={COMMUNITY_TAG_MAX_LENGTH + 8}
          disabled={tags.length >= COMMUNITY_TAG_MAX_COUNT}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => {
            if (draft.trim()) addToken(draft);
          }}
          placeholder={tags.length >= COMMUNITY_TAG_MAX_COUNT ? "已达上限" : "输入标签后按回车"}
          className="min-w-[8rem] flex-1 bg-transparent px-1 py-1 text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--muted)] disabled:cursor-not-allowed"
        />
      </div>
    </div>
  );
}
