import { DashboardLink, DashboardSearchForm } from "@/components/dashboard-transition";
import { dashboardHref, MAX_KEYWORD_LENGTH, type CategoryFilter } from "@/lib/dashboard";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950";

type Props = {
  category: CategoryFilter;
  keyword: string | null;
};

// 뉴스 카드 목록 위의 키워드 검색. '검색' 버튼이나 Enter로 제출하면 ?q= 로 이동한다.
// 선택한 카테고리는 유지하고, 새 검색은 1페이지부터 보여 준다.
export function KeywordSearch({ category, keyword }: Props) {
  return (
    <DashboardSearchForm action="/dashboard" role="search" className="flex w-full items-center gap-2 sm:w-auto">
      {category !== null && <input type="hidden" name="category" value={String(category)} />}
      <label htmlFor="keyword-search" className="sr-only">
        키워드 검색
      </label>
      <input
        // 주소의 검색어가 바뀌면(칩·지우기 링크 이동 등) 입력 칸도 그 값으로 다시 맞춘다.
        key={keyword ?? ""}
        id="keyword-search"
        type="search"
        name="q"
        defaultValue={keyword ?? ""}
        maxLength={MAX_KEYWORD_LENGTH}
        placeholder="키워드로 뉴스 검색"
        className="min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-3.5 py-1.5 text-sm placeholder:text-zinc-500 focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 sm:w-56 sm:flex-none"
      />
      <button
        type="submit"
        className={`inline-flex shrink-0 items-center gap-2 rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700 ${focusRing}`}
      >
        검색
      </button>
      {keyword !== null && (
        <DashboardLink
          aria-label="검색 지우기"
          href={dashboardHref({ category, keyword: null })}
          className={`inline-flex shrink-0 items-center rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 ${focusRing}`}
        >
          지우기
        </DashboardLink>
      )}
    </DashboardSearchForm>
  );
}
