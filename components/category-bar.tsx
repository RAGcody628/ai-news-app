import { DashboardLink } from "@/components/dashboard-transition";
import type { Category } from "@/db/schema";
import { dashboardHref, type CategoryFilter } from "@/lib/dashboard";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950";

function chipClass(selected: boolean) {
  return selected
    ? `rounded-full border border-blue-600 bg-blue-600 px-3.5 py-1.5 text-sm font-medium text-white ${focusRing}`
    : `rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-sm font-medium text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 ${focusRing}`;
}

type Props = {
  categories: Category[];
  selected: CategoryFilter;
  showUncategorized: boolean;
  // 검색 중이면 카테고리를 바꿔도 검색어를 유지한다.
  keyword: string | null;
};

// ui.md 4.3 카테고리 바. 선택 상태는 ?category= 로 URL에 남긴다.
export function CategoryBar({ categories, selected, showUncategorized, keyword }: Props) {
  const chip = (key: string, category: CategoryFilter, label: string, isSelected: boolean) => (
    <DashboardLink
      key={key}
      href={dashboardHref({ category, keyword })}
      aria-current={isSelected ? "page" : undefined}
      className={chipClass(isSelected)}
    >
      {label}
    </DashboardLink>
  );

  return (
    <nav aria-label="카테고리" className="flex flex-wrap items-center gap-2">
      {chip("all", null, "전체", selected === null)}
      {categories.map((c) =>
        chip(String(c.id), c.id, c.name, selected === c.id),
      )}
      {(showUncategorized || selected === "none") &&
        chip("none", "none", "미분류", selected === "none")}
    </nav>
  );
}
