import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "登录 · Cloud Ladder",
  description: "登录 Cloud Ladder",
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
