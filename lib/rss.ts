import Parser from "rss-parser";

// PRD F2 RSS 소스. name은 articles.source에 그대로 저장된다.
export const RSS_SOURCES = [
  { name: "TechCrunch", url: "https://techcrunch.com/category/artificial-intelligence/feed/" },
  { name: "The Verge", url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml" },
] as const;

export type SourceName = (typeof RSS_SOURCES)[number]["name"];

export type FeedItem = {
  source: SourceName;
  url: string;
  originalTitle: string;
  excerpt: string | null;
  publishedAt: Date;
};

const EXCERPT_MAX_LENGTH = 500;

const parser = new Parser({
  timeout: 10_000,
  headers: { "User-Agent": "AI-News-Collector/0.1 (RSS reader)" },
});

// 같은 기사가 추적 파라미터만 다른 URL로 중복 저장되지 않도록 정리한다.
export function normalizeUrl(raw: string): string | null {
  try {
    const url = new URL(raw.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    url.hash = "";
    for (const key of [...url.searchParams.keys()]) {
      if (key.toLowerCase().startsWith("utm_")) url.searchParams.delete(key);
    }
    return url.toString();
  } catch {
    return null;
  }
}

function toExcerpt(text: string | undefined): string | null {
  const plain = text?.replace(/\s+/g, " ").trim();
  if (!plain) return null;
  return plain.length > EXCERPT_MAX_LENGTH
    ? `${plain.slice(0, EXCERPT_MAX_LENGTH).trimEnd()}…`
    : plain;
}

function toFeedItem(source: SourceName, item: Parser.Item): FeedItem | null {
  const url = item.link ? normalizeUrl(item.link) : null;
  const originalTitle = item.title?.replace(/\s+/g, " ").trim();
  const publishedAt = new Date(item.isoDate ?? item.pubDate ?? "");
  if (!url || !originalTitle || Number.isNaN(publishedAt.getTime())) return null;

  return {
    source,
    url,
    originalTitle,
    excerpt: toExcerpt(item.contentSnippet ?? item.summary),
    publishedAt,
  };
}

async function fetchFeed(source: (typeof RSS_SOURCES)[number]): Promise<FeedItem[]> {
  const feed = await parser.parseURL(source.url);
  return feed.items.flatMap((item) => toFeedItem(source.name, item) ?? []);
}

// 한 소스가 실패해도 나머지 소스의 결과는 돌려준다.
export async function fetchAllFeeds(): Promise<{
  items: FeedItem[];
  failedSources: SourceName[];
}> {
  const results = await Promise.allSettled(RSS_SOURCES.map(fetchFeed));
  const items: FeedItem[] = [];
  const failedSources: SourceName[] = [];

  results.forEach((result, i) => {
    const source = RSS_SOURCES[i];
    if (result.status === "fulfilled") {
      items.push(...result.value);
    } else {
      failedSources.push(source.name);
      console.error(`[rss] ${source.name} 피드를 가져오지 못했어요:`, result.reason);
    }
  });

  return { items, failedSources };
}
