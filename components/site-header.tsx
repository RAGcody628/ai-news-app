import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/theme-toggle";

// ui.md 4.1 헤더. 오른쪽 영역(사용자 버튼 등)은 children으로 받고,
// 다크/라이트 모드 전환 버튼은 항상 오른쪽 위 끝에 둔다.
export function SiteHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/90">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/dashboard"
          className="rounded text-lg font-bold tracking-tight text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:text-zinc-100 dark:focus-visible:ring-offset-zinc-950"
        >
          AI 뉴스 수집기
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          {children}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
