import { and, asc, desc, eq, ilike, isNull, or } from "drizzle-orm";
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

// 검색어 최대 길이
export const MAX_KEYWORD_LENGTH = 100;

// ?q= 값. 앞뒤 공백을 지우고, 비어 있으면 검색하지 않는다(null).
export function parseKeyword(value: string | string[] | undefined): string | null {
  if (typeof value !== "string") return null;
  const keyword = value.trim().slice(0, MAX_KEYWORD_LENGTH);
  return keyword === "" ? null : keyword;
}

// 대시보드 목록 조건: 카테고리 필터 + 키워드 검색
export type ArticleFilter = {
  category: CategoryFilter;
  keyword: string | null;
};

// 카테고리 필터, 검색어, 페이지를 유지하는 대시보드 주소. 1페이지는 page를 생략한다.
export function dashboardHref({ category, keyword }: ArticleFilter, page = 1) {
  const params = new URLSearchParams();
  if (category !== null) params.set("category", String(category));
  if (keyword !== null) params.set("q", keyword);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/dashboard?${query}` : "/dashboard";
}

function categoryWhere(filter: CategoryFilter) {
  if (filter === "none") return isNull(articles.categoryId);
  if (filter !== null) return eq(articles.categoryId, filter);
  return undefined;
}

// LIKE 패턴에서 특수 문자(\, %, _)를 글자 그대로 찾도록 이스케이프한다.
function escapeLike(value: string) {
  return value.replace(/[\\%_]/g, (c) => `\\${c}`);
}

// 한국어 제목·요약과 원문 제목·발췌에서 대소문자 구분 없이 찾는다.
function keywordWhere(keyword: string | null) {
  if (keyword === null) return undefined;
  const pattern = `%${escapeLike(keyword)}%`;
  return or(
    ilike(articles.titleKo, pattern),
    ilike(articles.summaryKo, pattern),
    ilike(articles.originalTitle, pattern),
    ilike(articles.excerpt, pattern),
  );
}

function articleWhere(filter: ArticleFilter) {
  return and(categoryWhere(filter.category), keywordWhere(filter.keyword));
}

// 발행일 최신순. 카테고리가 지워진 기사는 category가 null('미분류')이다.
function findArticles(filter: ArticleFilter, page: number) {
  return db.query.articles.findMany({
    with: { category: true },
    where: articleWhere(filter),
    orderBy: [desc(articles.publishedAt), desc(articles.id)],
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  });
}

export type ArticleWithCategory = Awaited<ReturnType<typeof findArticles>>[number];

// 요청한 페이지의 기사, 전체 페이지 수, 조건에 맞는 기사 수.
// 범위를 넘는 페이지(예: 기사가 줄어든 뒤의 오래된 링크)는 마지막 페이지로 맞춘다.
export async function getArticlesPage(filter: ArticleFilter, requestedPage: number) {
  const [items, total] = await Promise.all([
    findArticles(filter, requestedPage),
    db.$count(articles, articleWhere(filter)),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (requestedPage <= totalPages) {
    return { articles: items, page: requestedPage, totalPages, total };
  }
  return {
    articles: await findArticles(filter, totalPages),
    page: totalPages,
    totalPages,
    total,
  };
}

// 대시보드 제목 옆 배지에 보여 줄, 지금까지 수집한 전체 기사 수(필터·검색과 무관)
export function getTotalArticleCount() {
  return db.$count(articles);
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
