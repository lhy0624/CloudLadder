import Link from "next/link";

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-lg space-y-8 py-4">
      <div>
        <Link href="/" className="text-sm text-[var(--muted)] transition hover:text-[var(--foreground-strong)]">
          ← 返回首页
        </Link>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[var(--foreground-strong)]">联系我们</h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
          如有合作、反馈或题目相关咨询，欢迎通过下列方式联系（演示占位，接入后端后可接工单或邮件服务）。
        </p>
      </div>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-lg shadow-black/40">
        <dl className="space-y-4 text-sm">
          <div>
            <dt className="font-medium text-[var(--foreground-strong)]">邮箱</dt>
            <dd className="mt-1 text-[var(--muted)]">
              <a href="mailto:hello@example.com" className="text-[var(--foreground)] underline hover:text-[var(--foreground-strong)]">
                hello@example.com
              </a>
              <span className="mt-1 block text-xs text-[var(--muted)]">请替换为你的真实邮箱。</span>
            </dd>
          </div>
          <div>
            <dt className="font-medium text-[var(--foreground-strong)]">其它</dt>
            <dd className="mt-1 text-[var(--muted)]">GitHub / 微信群等链接可在此补充。</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
