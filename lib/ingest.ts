import { desc, eq, inArray, isNull } from "drizzle-orm";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";
import { analyzeArticle } from "@/lib/claude";
import { fetchAllFeeds, type SourceName } from "@/lib/rss";

const WINDOW_MS = 24 * 60 * 60 * 1000;
// 한 번 누를 때 번역할 최대 기사 수. 요청이 너무 오래 걸리지 않게 제한한다.
const TRANSLATE_BATCH_LIMIT = 30;
// Claude 동시 호출 수.
const TRANSLATE_CONCURRENCY = 4;
const FALLBACK_CATEGORY = "기타";

export type IngestResult = {
  added: number;
  translated: number;
  failedTranslations: number;
  failedSources: SourceName[];
};

// RSS 수집 → 지난 24시간 기사만 → 이미 있는 URL 제외 → 원문을 먼저 저장 → 번역·분류.
// 원문을 먼저 저장하므로 Claude 호출이 실패해도 기사는 남고, 다음 실행 때 다시 번역한다.
export async function ingestNews(now = new Date()): Promise<IngestResult> {
  const { items, failedSources } = await fetchAllFeeds();
  const added = await insertNewItems(items, now);
  const { translated, failed } = await translatePending();
  return { added, translated, failedTranslations: failed, failedSources };
}

async function insertNewItems(
  items: Awaited<ReturnType<typeof fetchAllFeeds>>["items"],
  now: Date,
): Promise<number> {
  const since = now.getTime() - WINDOW_MS;
  const byUrl = new Map(
    items
      .filter((item) => item.publishedAt.getTime() >= since)
      .map((item) => [item.url, item]),
  );
  if (byUrl.size === 0) return 0;

  const existing = await db
    .select({ url: articles.url })
    .from(articles)
    .where(inArray(articles.url, [...byUrl.keys()]));
  for (const { url } of existing) byUrl.delete(url);
  if (byUrl.size === 0) return 0;

  // 동시에 두 번 눌러도 unique 오류 없이 한 번만 저장되도록 충돌은 건너뛴다.
  const inserted = await db
    .insert(articles)
    .values(
      [...byUrl.values()].map((item) => ({
        source: item.source,
        url: item.url,
        originalTitle: item.originalTitle,
        excerpt: item.excerpt,
        publishedAt: item.publishedAt,
      })),
    )
    .onConflictDoNothing({ target: articles.url })
    .returning({ id: articles.id });

  return inserted.length;
}

// 아직 번역되지 않은(titleKo가 null인) 기사를 최신순으로 번역·분류한다.
async function translatePending(): Promise<{ translated: number; failed: number }> {
  const pending = await db
    .select({
      id: articles.id,
      source: articles.source,
      originalTitle: articles.originalTitle,
      excerpt: articles.excerpt,
    })
    .from(articles)
    .where(isNull(articles.titleKo))
    .orderBy(desc(articles.publishedAt))
    .limit(TRANSLATE_BATCH_LIMIT);
  if (pending.length === 0) return { translated: 0, failed: 0 };

  // 카테고리는 호출 시점의 DB 내용을 쓴다(관리 화면에서 바뀔 수 있음).
  const categoryRows = await db
    .select({ id: categories.id, name: categories.name, description: categories.description })
    .from(categories);
  const idByName = new Map(categoryRows.map((c) => [c.name, c.id]));

  let translated = 0;
  await runWithConcurrency(pending, TRANSLATE_CONCURRENCY, async (article) => {
    const result = await analyzeArticle(article, categoryRows);
    if (!result) return;

    // 고른 카테고리가 그새 지워졌으면 '기타', 그것도 없으면 미분류(null).
    const categoryId =
      idByName.get(result.categoryName) ?? idByName.get(FALLBACK_CATEGORY) ?? null;

    await db
      .update(articles)
      .set({ titleKo: result.titleKo, summaryKo: result.summaryKo, categoryId })
      .where(eq(articles.id, article.id));
    translated++;
  });

  return { translated, failed: pending.length - translated };
}

// items를 최대 limit개씩 동시에 처리한다. 한 항목이 실패해도 나머지는 계속한다.
async function runWithConcurrency<T>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<void>,
): Promise<void> {
  let next = 0;
  async function lane() {
    while (next < items.length) {
      const item = items[next++];
      try {
        await worker(item);
      } catch (error) {
        console.error("[ingest] 기사 번역 결과를 저장하지 못했어요:", error);
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, lane));
}
