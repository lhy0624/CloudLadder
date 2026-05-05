/** 发帖与帖子展示用的社区标签规则（与题库标签无关） */

export const COMMUNITY_TAG_MAX_COUNT = 8;
export const COMMUNITY_TAG_MAX_LENGTH = 32;

export function parseCommunityTagToken(raw: string): string | null {
  const t = raw.trim();
  if (!t || t.length > COMMUNITY_TAG_MAX_LENGTH) return null;
  return t;
}

/** 去重（不区分大小写），保留首次出现的写法，总数上限 COMMUNITY_TAG_MAX_COUNT */
export function normalizeCommunityTagList(raw: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const r of raw) {
    const t = parseCommunityTagToken(r);
    if (!t) continue;
    const k = t.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(t);
    if (out.length >= COMMUNITY_TAG_MAX_COUNT) break;
  }
  return out;
}
