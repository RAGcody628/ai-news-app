import { DeleteArticleButton } from "@/components/delete-article-button";
import { NotionSaveButton } from "@/components/notion-save-button";
import type { ArticleWithCategory } from "@/lib/dashboard";

const dateFormat = new Intl.DateTimeFormat("ko-KR", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "Asia/Seoul",
});

// "2026. 12. 07." → "2026.12.07"
function formatDate(date: Date) {
  const parts = dateFormat.formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value;
  return `${get("year")}.${get("month")}.${get("day")}`;
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950";

// ui.md 4.5 뉴스 카드
// 읽는 순서: 분류(배지) → 제목 → 요약 → 출처·날짜 → 행동(원문 보기, Notion 저장)
export function NewsCard({ article }: { article: ArticleWithCategory }) {
  const category = article.category;
  // 번역 전(titleKo/summaryKo가 null)에는 원문 제목과 RSS 발췌를 보여 준다.
  const title = article.titleKo ?? article.originalTitle;
  const summary = article.summaryKo ?? article.excerpt;

  return (
    <article className="group flex h-full flex-col rounded-xl border border-zinc-200 bg-white p-5 transition-[border-color,box-shadow] duration-200 ease-out hover:border-zinc-300 hover:shadow-[0_8px_24px_-12px_rgb(24_24_27/0.18)] focus-within:border-zinc-300 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700 dark:hover:shadow-[0_8px_24px_-12px_rgb(0_0_0/0.6)] dark:focus-within:border-zinc-700">
      {/* 배지는 왼쪽, 삭제(X) 버튼은 오른쪽 위 */}
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <span
          className={
            category
              ? "w-fit rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"
              : "w-fit rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
          }
        >
          {category?.name ?? "미분류"}
        </span>
        <DeleteArticleButton articleId={article.id} title={title} />
      </div>

      <h2 className="mt-4 break-keep text-[1.0625rem] font-semibold leading-[1.45] tracking-[-0.01em] text-zinc-900 dark:text-zinc-100">
        {/* 제목을 눌러도 원문이 열린다. 툴팁으로 영어 원제를 보여 준다. */}
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          title={article.originalTitle}
          className={`line-clamp-2 rounded-sm decoration-blue-600/40 decoration-2 underline-offset-4 transition-colors hover:text-blue-700 hover:underline dark:decoration-blue-400/50 dark:hover:text-blue-300 ${focusRing}`}
        >
          {title}
        </a>
      </h2>
      {summary && (
        <p className="mt-2.5 line-clamp-4 break-keep text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          {summary}
        </p>
      )}

      {/* 출처는 왼쪽, 발행일은 오른쪽 끝에 맞춰 카드끼리 날짜 위치가 같게 한다. */}
      <div className="mt-auto flex items-baseline justify-between gap-3 pt-5 text-xs">
        <span className="truncate font-medium text-zinc-700 dark:text-zinc-300">{article.source}</span>
        <time
          dateTime={article.publishedAt.toISOString()}
          className="shrink-0 tabular-nums text-zinc-500 dark:text-zinc-400"
        >
          {formatDate(article.publishedAt)}
        </time>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`group/link inline-flex items-center gap-1 rounded text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 ${focusRing}`}
        >
          원문 보기
          <span
            aria-hidden
            className="transition-transform duration-200 ease-out group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 motion-reduce:transition-none"
          >
            ↗
          </span>
        </a>
        <NotionSaveButton articleId={article.id} saved={article.notionPageId !== null} />
      </div>
    </article>
  );
}

// ui.md 5. 로딩 스켈레톤 — 실제 카드와 같은 배치
export function NewsCardSkeleton() {
  return (
    <div className="flex h-72 animate-pulse flex-col rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="h-5 w-16 rounded-full bg-zinc-100 dark:bg-zinc-800" />
      <div className="mt-4 h-5 w-4/5 rounded bg-zinc-100 dark:bg-zinc-800" />
      <div className="mt-3 space-y-2.5">
        <div className="h-3.5 rounded bg-zinc-100 dark:bg-zinc-800" />
        <div className="h-3.5 rounded bg-zinc-100 dark:bg-zinc-800" />
        <div className="h-3.5 w-2/3 rounded bg-zinc-100 dark:bg-zinc-800" />
      </div>
      <div className="mt-auto flex justify-between">
        <div className="h-3 w-20 rounded bg-zinc-100 dark:bg-zinc-800" />
        <div className="h-3 w-16 rounded bg-zinc-100 dark:bg-zinc-800" />
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-4 dark:border-zinc-800">
        <div className="h-4 w-16 rounded bg-zinc-100 dark:bg-zinc-800" />
        <div className="h-8 w-24 rounded-lg bg-zinc-100 dark:bg-zinc-800" />
      </div>
    </div>
  );
}
