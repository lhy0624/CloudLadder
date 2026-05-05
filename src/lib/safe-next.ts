/** 登录成功后的跳转路径，避免开放重定向 */

export function safeInternalNext(next: string | null): string {
  if (!next || typeof next !== "string") return "/";
  const t = next.trim();
  if (!t.startsWith("/") || t.startsWith("//")) return "/";
  if (t.includes("://") || t.includes("\\")) return "/";
  return t;
}
