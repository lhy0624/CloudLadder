import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ProfileFavoritedCard, ProfilePostCard } from "@/components/profile-post-cards";
import { ProfileSettingsPanel } from "@/components/profile-settings-panel";
import { getFavoritedPostEntries, getMyPostSummaries } from "@/lib/data/posts";
import { createServerSupabase } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "个人主页 · Cloud Ladder",
};

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-8 text-center text-sm text-[var(--muted)]">
        未配置 Supabase 环境变量，个人主页不可用。
      </div>
    );
  }

  const supabase = createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent("/profile")}`);
  }

  let { data: profile } = await supabase.from("profiles").select("full_name, email").eq("id", user.id).maybeSingle();
  if (!profile) {
    const { data: ensured } = await supabase
      .from("profiles")
      .upsert({ id: user.id, email: user.email ?? null }, { onConflict: "id" })
      .select("full_name, email")
      .single();
    profile = ensured;
  }

  const [myPosts, favorited] = await Promise.all([
    getMyPostSummaries(user.id),
    getFavoritedPostEntries(user.id),
  ]);

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground-strong)]">个人主页</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">管理资料、密码，查看你发布的帖子与收藏。</p>
      </div>

      <ProfileSettingsPanel
        userId={user.id}
        accountEmail={user.email ?? profile?.email ?? undefined}
        initialNickname={profile?.full_name ?? ""}
      />

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-[var(--foreground-strong)]">我发布的帖子</h2>
        {myPosts.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--elevated)] px-4 py-8 text-center text-sm text-[var(--muted)]">
            还没有帖子。去{" "}
            <Link href="/posts/new" className="text-[var(--link)] underline hover:text-[var(--foreground-strong)]">
              发布新帖
            </Link>
          </p>
        ) : (
          <ul className="space-y-3">
            {myPosts.map((post) => (
              <ProfilePostCard key={post.id} post={post} showDelete />
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-[var(--foreground-strong)]">我收藏的帖子</h2>
        {favorited.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--elevated)] px-4 py-8 text-center text-sm text-[var(--muted)]">
            暂无收藏。在社区帖子旁点击「收藏」即可加入此处。
          </p>
        ) : (
          <ul className="space-y-3">
            {favorited.map((entry) => (
              <ProfileFavoritedCard key={`${entry.post.id}-${entry.favoritedAt}`} entry={entry} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
