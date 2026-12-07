import Link from "next/link";
import type { Category } from "@/db/schema";
import type { CategoryFilter } from "@/lib/dashboard";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2";

function chipClass(selected: boolean) {
  return selected
    ? `rounded-full border border-blue-600 bg-blue-600 px-3.5 py-1.5 text-sm font-medium text-white ${focusRing}`
    : `rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-sm font-medium text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 ${focusRing}`;
}

type Props = {
  categories: Category[];
  selected: CategoryFilter;
  showUncategorized: boolean;
};

// ui.md 4.3 카테고리 바. 선택 상태는 ?category= 로 URL에 남긴다.
export function CategoryBar({ categories, selected, showUncategorized }: Props) {
  const chip = (key: string, href: string, label: string, isSelected: boolean) => (
    <Link
      key={key}
      href={href}
      aria-current={isSelected ? "page" : undefined}
      className={chipClass(isSelected)}
    >
      {label}
    </Link>
  );

  return (
    <nav aria-label="카테고리" className="flex flex-wrap items-center gap-2">
      {chip("all", "/dashboard", "전체", selected === null)}
      {categories.map((c) =>
        chip(String(c.id), `/dashboard?category=${c.id}`, c.name, selected === c.id),
      )}
      {(showUncategorized || selected === "none") &&
        chip("none", "/dashboard?category=none", "미분류", selected === "none")}
    </nav>
  );
}
