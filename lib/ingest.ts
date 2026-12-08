import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { articles } from "@/db/schema";
import { fetchAllFeeds, type SourceName } from "@/lib/rss";

const WINDOW_MS = 24 * 60 * 60 * 1000;

export type IngestResult = {
  added: number;
  failedSources: SourceName[];
};

// RSS 수집 → 지난 24시간 기사만 → 이미 있는 URL 제외 → 저장.
// 번역·분류(titleKo, summaryKo, categoryId)는 Claude 단계에서 채우므로 지금은 비워 둔다.
export async function ingestNews(now = new Date()): Promise<IngestResult> {
  const { items, failedSources } = await fetchAllFeeds();

  const since = now.getTime() - WINDOW_MS;
  const byUrl = new Map(
    items
      .filter((item) => item.publishedAt.getTime() >= since)
      .map((item) => [item.url, item]),
  );
  if (byUrl.size === 0) return { added: 0, failedSources };

  const existing = await db
    .select({ url: articles.url })
    .from(articles)
    .where(inArray(articles.url, [...byUrl.keys()]));
  for (const { url } of existing) byUrl.delete(url);
  if (byUrl.size === 0) return { added: 0, failedSources };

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

  return { added: inserted.length, failedSources };
}
