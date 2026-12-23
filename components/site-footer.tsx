// 모든 화면 아래쪽 푸터. 헤더(site-header)와 같은 폭·테두리 규칙을 쓴다.
// 연도는 고정값이다. new Date()를 쓰면 cacheComponents에서 정적 렌더링이 깨진다.
export function SiteFooter() {
  return (
    <footer className="border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mx-auto max-w-6xl px-4 py-6 text-xs text-zinc-500 sm:px-6 dark:text-zinc-400">
        <p>Copyright 2026 AI 뉴스 수집기. Powered by Claude.</p>
      </div>
    </footer>
  );
}
