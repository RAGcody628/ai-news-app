import { asc, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";

// 카테고리 필터 값: 전체(null), 미분류("none"), 특정 카테고리 id
export type CategoryFilter = number | "none" | null;

export function parseCategoryFilter(value: string | string[] | undefined): CategoryFilter {
  if (typeof value !== "string") return null;
  if (value === "none") return "none";
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function getCategories() {
  return db.select().from(categories).orderBy(asc(categories.id));
}

// 대시보드 한 페이지에 보여 줄 뉴스 카드 수
export const PAGE_SIZE = 9;

// ?page= 값. 없거나 잘못된 값이면 1페이지.
export function parsePage(value: string | string[] | undefined): number {
  const page = typeof value === "string" ? Number(value) : NaN;
  return Number.isInteger(page) && page > 0 ? page : 1;
}

// 카테고리 필터와 페이지를 유지하는 대시보드 주소. 1페이지는 page를 생략한다.
export function dashboardHref(filter: CategoryFilter, page = 1) {
  const params = new URLSearchParams();
  if (filter !== null) params.set("category", String(filter));
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/dashboard?${query}` : "/dashboard";
}

function categoryWhere(filter: CategoryFilter) {
  if (filter === "none") return isNull(articles.categoryId);
  if (filter !== null) return eq(articles.categoryId, filter);
  return undefined;
}

// 발행일 최신순. 카테고리가 지워진 기사는 category가 null('미분류')이다.
function findArticles(filter: CategoryFilter, page: number) {
  return db.query.articles.findMany({
    with: { category: true },
    where: categoryWhere(filter),
    orderBy: [desc(articles.publishedAt), desc(articles.id)],
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  });
}

export type ArticleWithCategory = Awaited<ReturnType<typeof findArticles>>[number];

// 요청한 페이지의 기사와 전체 페이지 수.
// 범위를 넘는 페이지(예: 기사가 줄어든 뒤의 오래된 링크)는 마지막 페이지로 맞춘다.
export async function getArticlesPage(filter: CategoryFilter, requestedPage: number) {
  const [items, total] = await Promise.all([
    findArticles(filter, requestedPage),
    db.$count(articles, categoryWhere(filter)),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (requestedPage <= totalPages) {
    return { articles: items, page: requestedPage, totalPages };
  }
  return {
    articles: await findArticles(filter, totalPages),
    page: totalPages,
    totalPages,
  };
}

// '미분류' 칩은 미분류 기사가 있을 때만 보여 준다.
export async function hasUncategorizedArticles() {
  const rows = await db
    .select({ id: articles.id })
    .from(articles)
    .where(isNull(articles.categoryId))
    .limit(1);
  return rows.length > 0;
}
