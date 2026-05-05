import Link from "next/link";
import { getPublishedQuestions } from "@/lib/data/questions";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("zh-CN", { dateStyle: "medium", timeStyle: "short" });
}

export default async function QuestionsPage() {
  const questions = await getPublishedQuestions();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground-strong)]">题库</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          本页仅登录用户可访问。题干与解析为 LaTeX 源码；数据为 mock，接 API 后由数据层替换。
        </p>
      </div>
      <ul className="space-y-4">
        {questions.length === 0 ? (
          <li className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-8 text-center text-sm text-[var(--muted)] shadow-lg shadow-black/40">
            暂无已发布题目。
          </li>
        ) : (
          questions.map((q) => (
            <li key={q.id} className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-lg shadow-black/40">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
                {q.category && <span>分类：{q.category.name}</span>}
                <span>·</span>
                <span>{q.author.name ?? q.author.email}</span>
                <span>·</span>
                <span>{formatDate(q.updatedAt)}</span>
              </div>
              <pre className="latex-src mt-3 overflow-x-auto whitespace-pre-wrap break-words font-mono text-sm">
                {q.stemLatex}
              </pre>
              {q.solutionLatex && (
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm font-medium text-[var(--muted)]">解析（LaTeX 源码）</summary>
                  <pre className="latex-src mt-2 overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs">
                    {q.solutionLatex}
                  </pre>
                </details>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                {q.tags.map((qt) => (
                  <span key={qt.tagId} className="rounded bg-[var(--border)] px-2 py-0.5 text-xs">
                    {qt.tag.name}
                  </span>
                ))}
              </div>
              {q.sourcePost && (
                <p className="mt-3 text-xs text-[var(--muted)]">
                  来源社区帖：{" "}
                  <Link href={`/posts/${q.sourcePost.id}`} className="text-[var(--link)] underline hover:text-[var(--foreground-strong)]">
                    {q.sourcePost.title}
                  </Link>
                </p>
              )}
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
