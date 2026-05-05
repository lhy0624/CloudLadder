import { createServerSupabase } from "@/lib/supabase/server";
import type { Author, Question, QuestionCategory, QuestionTag } from "./types";
import { mockQuestions } from "./mock-store";

type ProfileRow = { email: string | null; full_name: string | null };
type CategoryRow = { id: string; name: string; slug: string };

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

function mapProfileToAuthor(p: ProfileRow | null | undefined): Author {
  return { email: p?.email ?? "", name: p?.full_name ?? null };
}

function mapQuestionTags(tags: unknown): QuestionTag[] {
  if (!Array.isArray(tags)) return [];
  return tags as QuestionTag[];
}

function unwrapOne<T>(v: T | T[] | null | undefined): T | null {
  if (v == null) return null;
  return Array.isArray(v) ? (v[0] ?? null) : v;
}

/** 已发布题目列表；已配置 Supabase 时读 `questions` 表；否则回退 mock。 */
export async function getPublishedQuestions(): Promise<Question[]> {
  if (!isSupabaseConfigured()) {
    return [...mockQuestions].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  }

  try {
    const supabase = createServerSupabase();
    const { data, error } = await supabase
      .from("questions")
      .select(
        `
        id,
        stem_latex,
        solution_latex,
        updated_at,
        tags,
        category:question_categories(id, name, slug),
        author:profiles!questions_author_id_fkey(email, full_name),
        source_post:posts!questions_source_post_id_fkey(id, title)
      `,
      )
      .eq("status", "PUBLISHED")
      .order("updated_at", { ascending: false });

    if (error) {
      console.error("[getPublishedQuestions]", error.message);
      return [];
    }

    return (data ?? []).map((raw) => {
      const row = raw as {
        id: string;
        stem_latex: string;
        solution_latex: string | null;
        updated_at: string;
        tags: unknown;
        category: CategoryRow | CategoryRow[] | null;
        author: ProfileRow | ProfileRow[] | null;
        source_post: { id: string; title: string } | { id: string; title: string }[] | null;
      };
      const cat = unwrapOne(row.category);
      const auth = unwrapOne(row.author);
      const sp = unwrapOne(row.source_post);
      const category: QuestionCategory | null = cat
        ? { id: cat.id, name: cat.name, slug: cat.slug }
        : null;

      return {
        id: row.id,
        stemLatex: row.stem_latex,
        solutionLatex: row.solution_latex,
        updatedAt: row.updated_at,
        category,
        author: mapProfileToAuthor(auth),
        tags: mapQuestionTags(row.tags),
        sourcePost: sp ? { id: sp.id, title: sp.title } : null,
      };
    });
  } catch (e) {
    console.error("[getPublishedQuestions]", e);
    return [];
  }
}
