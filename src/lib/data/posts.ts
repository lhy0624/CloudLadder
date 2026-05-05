import { normalizeCommunityTagList } from "@/lib/community-tags";
import { createServerSupabase } from "@/lib/supabase/server";
import type { Author, Comment, FavoritedPostEntry, PostDetail, PostSummary } from "./types";
import { mockPosts } from "./mock-store";

type ProfileRow = { email: string | null; full_name: string | null };

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

function mapProfileToAuthor(p: ProfileRow | null | undefined): Author {
  return { email: p?.email ?? "", name: p?.full_name ?? null };
}

function unwrapOne<T>(v: T | T[] | null | undefined): T | null {
  if (v == null) return null;
  return Array.isArray(v) ? (v[0] ?? null) : v;
}

/** 旧版 jsonb `tags`（PostTag 形状）仅作读兼容 */
function legacyCommunityTagNames(tagsJson: unknown): string[] {
  if (!Array.isArray(tagsJson)) return [];
  const names: string[] = [];
  for (const item of tagsJson) {
    if (item && typeof item === "object" && "tag" in item) {
      const name = (item as { tag?: { name?: string } }).tag?.name;
      if (typeof name === "string" && name.trim()) names.push(name.trim());
    }
  }
  return normalizeCommunityTagList(names);
}

function mapCommunityTags(row: {
  community_tags?: string[] | null;
  tags?: unknown;
}): string[] {
  const col = row.community_tags;
  if (Array.isArray(col) && col.length > 0) {
    return normalizeCommunityTagList(col.map(String));
  }
  return legacyCommunityTagNames(row.tags);
}

function rowToSummary(row: {
  id: string;
  type: string;
  title: string;
  body: string;
  tags?: unknown;
  community_tags?: string[] | null;
  created_at: string;
  favorite_count: number | null;
  comment_count: number | null;
  author: ProfileRow | ProfileRow[] | null;
}): PostSummary {
  return {
    id: row.id,
    type: row.type as PostSummary["type"],
    title: row.title,
    body: row.body,
    createdAt: row.created_at,
    author: mapProfileToAuthor(unwrapOne(row.author)),
    communityTags: mapCommunityTags(row),
    _count: {
      comments: row.comment_count ?? 0,
      favorites: row.favorite_count ?? 0,
    },
  };
}

type CommentRow = {
  id: string;
  body: string;
  created_at: string;
  author: ProfileRow | ProfileRow[] | null;
};

/**
 * 列表数据：已配置 Supabase 时读 `posts` 表；否则回退本地 mock。
 */
export async function getPosts(): Promise<PostSummary[]> {
  if (!isSupabaseConfigured()) {
    const list = [...mockPosts].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    return list.map(({ comments: _c, sourcedQuestion: _s, ...summary }) => summary);
  }

  try {
    const supabase = createServerSupabase();
    const { data, error } = await supabase.from("posts").select(postListSelect).order("created_at", { ascending: false });

    if (error) {
      console.error("[getPosts]", error.message);
      return [];
    }

    return (data ?? []).map((row) =>
      rowToSummary(row as Parameters<typeof rowToSummary>[0]),
    );
  } catch (e) {
    console.error("[getPosts]", e);
    return [];
  }
}

export type PostListFilters = {
  /** 关键词：标题、正文、作者、社区标签名（子串） */
  query?: string;
  /** 精确匹配某一社区标签（不区分大小写），来自 `?tag=` */
  communityTag?: string;
};

/** 按关键词与可选社区标签过滤帖子 */
export function filterPostSummaries(posts: PostSummary[], filters: PostListFilters): PostSummary[] {
  let list = posts;
  const tagNeedle = filters.communityTag?.trim().toLowerCase();
  if (tagNeedle) {
    list = list.filter((p) => p.communityTags.some((t) => t.toLowerCase() === tagNeedle));
  }

  const q = (filters.query ?? "").trim().toLowerCase();
  if (!q) return list;

  return list.filter((p) => {
    if (p.title.toLowerCase().includes(q)) return true;
    if (p.body.toLowerCase().includes(q)) return true;
    if (p.author.email.toLowerCase().includes(q)) return true;
    if (p.author.name?.toLowerCase().includes(q)) return true;
    if (p.communityTags.some((t) => t.toLowerCase().includes(q))) return true;
    return false;
  });
}

const postListSelect = `
        id, type, title, body, tags, community_tags, created_at, favorite_count, comment_count,
        author:profiles!posts_author_id_fkey(email, full_name)
      `;

/** 当前用户发布的帖子（需已登录；服务端用 Cookie 会话） */
export async function getMyPostSummaries(authorId: string): Promise<PostSummary[]> {
  if (!isSupabaseConfigured()) return [];

  try {
    const supabase = createServerSupabase();
    const { data, error } = await supabase
      .from("posts")
      .select(postListSelect)
      .eq("author_id", authorId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[getMyPostSummaries]", error.message);
      return [];
    }

    return (data ?? []).map((row) => rowToSummary(row as Parameters<typeof rowToSummary>[0]));
  } catch (e) {
    console.error("[getMyPostSummaries]", e);
    return [];
  }
}

/** 当前用户收藏的帖子（按收藏时间倒序） */
export async function getFavoritedPostEntries(userId: string): Promise<FavoritedPostEntry[]> {
  if (!isSupabaseConfigured()) return [];

  try {
    const supabase = createServerSupabase();
    const { data: favs, error: favErr } = await supabase
      .from("post_favorites")
      .select("post_id, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (favErr) {
      console.error("[getFavoritedPostEntries] favorites", favErr.message);
      return [];
    }
    if (!favs?.length) return [];

    const ids = favs.map((f) => f.post_id as string);
    const { data: posts, error: postErr } = await supabase
      .from("posts")
      .select(postListSelect)
      .in("id", ids);

    if (postErr || !posts?.length) {
      console.error("[getFavoritedPostEntries] posts", postErr?.message);
      return [];
    }

    const byId = new Map(
      posts.map((row) => [row.id as string, rowToSummary(row as Parameters<typeof rowToSummary>[0])]),
    );

    return favs
      .map((f) => {
        const post = byId.get(f.post_id as string);
        if (!post) return null;
        return { favoritedAt: f.created_at as string, post };
      })
      .filter((x): x is FavoritedPostEntry => x != null);
  } catch (e) {
    console.error("[getFavoritedPostEntries]", e);
    return [];
  }
}

export async function getPostById(id: string): Promise<PostDetail | null> {
  if (!isSupabaseConfigured()) {
    const found = mockPosts.find((p) => p.id === id);
    if (!found) return null;
    return {
      ...found,
      comments: [...found.comments].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      ),
    };
  }

  try {
    const supabase = createServerSupabase();
    const { data: row, error } = await supabase
      .from("posts")
      .select(
        `
        id, type, title, body, tags, community_tags, created_at, favorite_count, comment_count,
        author:profiles!posts_author_id_fkey(email, full_name),
        post_comments(
          id,
          body,
          created_at,
          author:profiles!post_comments_author_id_fkey(email, full_name)
        )
      `,
      )
      .eq("id", id)
      .maybeSingle();

    if (error) {
      console.error("[getPostById]", error.message);
      return null;
    }
    if (!row) return null;

    const rawComments = (row as { post_comments?: CommentRow[] | null }).post_comments ?? [];
    const comments: Comment[] = rawComments
      .map((c) => ({
        id: c.id,
        body: c.body,
        createdAt: c.created_at,
        author: mapProfileToAuthor(unwrapOne(c.author)),
      }))
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

    const summary = rowToSummary(row as Parameters<typeof rowToSummary>[0]);

    const { data: sourced } = await supabase
      .from("questions")
      .select("id, status")
      .eq("source_post_id", id)
      .maybeSingle();

    return {
      ...summary,
      comments,
      sourcedQuestion: sourced ? { id: sourced.id, status: sourced.status } : null,
    };
  } catch (e) {
    console.error("[getPostById]", e);
    return null;
  }
}
