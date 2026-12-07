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

// 발행일 최신순. 카테고리가 지워진 기사는 category가 null('미분류')이다.
export function getArticles(filter: CategoryFilter) {
  return db.query.articles.findMany({
    with: { category: true },
    where:
      filter === "none"
        ? isNull(articles.categoryId)
        : filter !== null
          ? eq(articles.categoryId, filter)
          : undefined,
    orderBy: [desc(articles.publishedAt), desc(articles.id)],
  });
}

export type ArticleWithCategory = Awaited<ReturnType<typeof getArticles>>[number];

// '미분류' 칩은 미분류 기사가 있을 때만 보여 준다.
export async function hasUncategorizedArticles() {
  const rows = await db
    .select({ id: articles.id })
    .from(articles)
    .where(isNull(articles.categoryId))
    .limit(1);
  return rows.length > 0;
}
