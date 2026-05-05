import Link from "next/link";
import { PostUploadDemo } from "@/components/post-upload-demo";

export default function NewPostPage() {
  return (
    <div className="space-y-6">
      <Link href="/posts" className="text-sm text-[var(--link)] hover:text-[var(--foreground-strong)]">
        ← 返回社区
      </Link>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground-strong)]">发布新帖（演示）</h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
          <strong className="text-[var(--foreground)]">不需要数据库即可演示：</strong>
          提交后写入浏览器 <code className="rounded bg-[var(--elevated)] px-1">localStorage</code>
          ，仅本机可见。正式「入库」再接后端与 PostgreSQL 等即可。
        </p>
      </div>
      <PostUploadDemo />
    </div>
  );
}
