import type { PostDetail, Question } from "./types";

const t0 = "2026-05-01T10:00:00.000Z";
const t1 = "2026-05-01T11:30:00.000Z";
const t2 = "2026-05-02T09:00:00.000Z";

/** 前端开发用静态数据；接入后端后由 `posts.ts` / `questions.ts` 改为请求 API */
export const mockPosts: PostDetail[] = [
  {
    id: "post_welcome",
    type: "DISCUSSION",
    title: "欢迎使用 Cloud Ladder",
    body: "当前为**纯前端模式**：列表与详情来自本地 mock。后端就绪后，把 `src/lib/data/posts.ts` 中的 `getPosts` / `getPostById` 改为请求你的 API 即可。",
    createdAt: t0,
    author: { name: "演示用户", email: "user@example.com" },
    communityTags: ["讨论", "公告"],
    _count: { comments: 1, favorites: 3 },
    comments: [
      {
        id: "c1",
        body: "帖子式讨论：刷新页面即可看到新回复（无需 WebSocket）。",
        createdAt: t1,
        author: { name: "管理员", email: "admin@example.com" },
      },
    ],
    sourcedQuestion: null,
  },
  {
    id: "post_submit_sample",
    type: "QUESTION_SUBMISSION",
    title: "【投稿】一道极限题（附件略）",
    body: "题干在附件 Word 里，这里只写思路草稿……正式入库后由管理员改成 LaTeX。",
    createdAt: t2,
    author: { name: "演示用户", email: "user@example.com" },
    communityTags: ["带题投稿", "高数"],
    _count: { comments: 0, favorites: 9 },
    comments: [],
    sourcedQuestion: { id: "q_sample", status: "PUBLISHED" },
  },
];

export const mockQuestions: Question[] = [
  {
    id: "q_sample",
    stemLatex: String.raw`计算 \(\displaystyle \int_0^1 x^2\,dx\)。`,
    solutionLatex: String.raw`\[\int_0^1 x^2\,dx=\frac{1}{3}.\]`,
    updatedAt: "2026-05-02T12:00:00.000Z",
    category: { id: "cat_calc", name: "高等数学", slug: "calculus" },
    author: { name: "管理员", email: "admin@example.com" },
    tags: [{ tagId: "tag_bank", tag: { name: "题库样例" } }],
    sourcePost: { id: "post_submit_sample", title: "【投稿】一道极限题（附件略）" },
  },
];
