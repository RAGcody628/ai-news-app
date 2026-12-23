import { DashboardLink } from "@/components/dashboard-transition";
import { dashboardHref, type ArticleFilter } from "@/lib/dashboard";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950";
const base = "inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-3 text-sm font-medium";
const idle = `${base} border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 ${focusRing}`;
const current = `${base} border border-blue-600 bg-blue-600 text-white ${focusRing}`;
const disabled = `${base} cursor-not-allowed border border-zinc-200 bg-white text-zinc-700 opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300`;

const SIBLINGS = 2; // 현재 페이지 앞뒤로 보여 줄 페이지 수

// 첫 페이지, 마지막 페이지, 현재 ±2 페이지를 보여 준다.
// 번호가 이어지지 않는 자리에만 '…'를 넣는다. 예: 1 … 48 49 50 51 52 … 100
export function pageItems(page: number, totalPages: number): (number | "gap")[] {
  const start = Math.max(1, page - SIBLINGS);
  const end = Math.min(totalPages, page + SIBLINGS);

  const items: (number | "gap")[] = [];
  if (start > 1) {
    items.push(1);
    if (start > 2) items.push("gap");
  }
  for (let p = start; p <= end; p++) items.push(p);
  if (end < totalPages) {
    if (end < totalPages - 1) items.push("gap");
    items.push(totalPages);
  }
  return items;
}

type Props = {
  filter: ArticleFilter;
  page: number;
  totalPages: number;
};

// 뉴스 카드 그리드 아래의 페이지 이동. 카테고리 필터와 검색어는 유지한다.
export function Pagination({ filter, page, totalPages }: Props) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="페이지" className="flex flex-wrap items-center justify-center gap-2">
      <PageLink href={dashboardHref(filter, 1)} disabled={page === 1}>
        처음
      </PageLink>
      <PageLink href={dashboardHref(filter, page - 1)} disabled={page === 1}>
        이전
      </PageLink>

      {pageItems(page, totalPages).map((item, i) =>
        item === "gap" ? (
          <span key={`gap-${i}`} aria-hidden className="px-1 text-sm text-zinc-500 dark:text-zinc-400">
            …
          </span>
        ) : (
          <DashboardLink
            key={item}
            href={dashboardHref(filter, item)}
            aria-label={`${item}페이지`}
            aria-current={item === page ? "page" : undefined}
            className={item === page ? current : idle}
          >
            {item}
          </DashboardLink>
        ),
      )}

      <PageLink href={dashboardHref(filter, page + 1)} disabled={page === totalPages}>
        다음
      </PageLink>
      <PageLink href={dashboardHref(filter, totalPages)} disabled={page === totalPages}>
        끝
      </PageLink>
    </nav>
  );
}

// 처음·이전·다음·끝. 이동할 수 없으면 링크 대신 비활성 표시만 한다.
function PageLink({
  href,
  disabled: isDisabled,
  children,
}: {
  href: string;
  disabled: boolean;
  children: React.ReactNode;
}) {
  if (isDisabled) {
    return (
      <span aria-disabled className={disabled}>
        {children}
      </span>
    );
  }
  return (
    <DashboardLink href={href} className={idle}>
      {children}
    </DashboardLink>
  );
}
