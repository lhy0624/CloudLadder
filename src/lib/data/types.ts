/** 与页面展示对齐的领域类型；接 API 时让响应映射到这些形状即可 */

export type PostType = "DISCUSSION" | "QUESTION_SUBMISSION";

export interface Author {
  name: string | null;
  email: string;
}

export interface PostCounts {
  comments: number;
  favorites: number;
}

export interface PostSummary {
  id: string;
  type: PostType;
  title: string;
  body: string;
  createdAt: string;
  author: Author;
  /** 社区自由标签，与题库 {@link Question.tags} 无关，仅用于社区浏览与搜索 */
  communityTags: string[];
  _count: PostCounts;
}

export interface Comment {
  id: string;
  body: string;
  createdAt: string;
  author: Author;
}

export interface SourcedQuestion {
  id: string;
  status: string;
}

export interface PostDetail extends PostSummary {
  comments: Comment[];
  sourcedQuestion: SourcedQuestion | null;
}

/** 个人主页「收藏」列表项：带收藏时间 */
export type FavoritedPostEntry = { favoritedAt: string; post: PostSummary };

export interface QuestionCategory {
  id: string;
  name: string;
  slug: string;
}

export interface QuestionTag {
  tagId: string;
  tag: { name: string };
}

export interface SourcePostRef {
  id: string;
  title: string;
}

export interface Question {
  id: string;
  stemLatex: string;
  solutionLatex: string | null;
  updatedAt: string;
  category: QuestionCategory | null;
  author: Author;
  tags: QuestionTag[];
  sourcePost: SourcePostRef | null;
}
