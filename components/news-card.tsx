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

// ui.md 4.5 뉴스 카드
export function NewsCard({ article }: { article: ArticleWithCategory }) {
  const category = article.category;

  return (
    <article className="flex h-full flex-col rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      {/* 배지는 왼쪽, 삭제(X) 버튼은 오른쪽 위 */}
      <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
        <span
          className={
            category
              ? "w-fit rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700"
              : "w-fit rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600"
          }
        >
          {category?.name ?? "미분류"}
        </span>
        <DeleteArticleButton
          articleId={article.id}
          title={article.titleKo ?? article.originalTitle}
        />
      </div>
      <h2
        title={article.originalTitle}
        className="mt-3 line-clamp-2 break-keep text-base font-semibold leading-snug text-zinc-900"
      >
        {/* 번역 전(titleKo/summaryKo가 null)에는 원문 제목과 RSS 발췌를 보여 준다. */}
        {article.titleKo ?? article.originalTitle}
      </h2>
      {(article.summaryKo ?? article.excerpt) && (
        <p className="mt-2 line-clamp-4 break-keep text-sm leading-relaxed text-zinc-600">
          {article.summaryKo ?? article.excerpt}
        </p>
      )}
      <p className="mt-auto pt-4 text-xs text-zinc-500">
        {article.source} ·{" "}
        <time dateTime={article.publishedAt.toISOString()}>
          {formatDate(article.publishedAt)}
        </time>
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-between border-t border-zinc-100 pt-4">
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded text-sm font-medium text-blue-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
        >
          원문 보기 ↗
        </a>
        <NotionSaveButton articleId={article.id} saved={article.notionPageId !== null} />
      </div>
    </article>
  );
}

// ui.md 5. 로딩 스켈레톤
export function NewsCardSkeleton() {
  return (
    <div className="h-56 animate-pulse rounded-xl border border-zinc-200 bg-white p-5">
      <div className="h-5 w-16 rounded-full bg-zinc-100" />
      <div className="mt-3 h-5 w-4/5 rounded bg-zinc-100" />
      <div className="mt-3 space-y-2">
        <div className="h-3.5 rounded bg-zinc-100" />
        <div className="h-3.5 rounded bg-zinc-100" />
        <div className="h-3.5 w-2/3 rounded bg-zinc-100" />
      </div>
    </div>
  );
}
