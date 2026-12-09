import { auth } from "@clerk/nextjs/server";
import { ingestNews } from "@/lib/ingest";
import { RSS_SOURCES } from "@/lib/rss";

export type FetchNewsResponse =
  | {
      ok: true;
      added: number;
      translated: number;
      failedTranslations: number;
      failedSources: string[];
    }
  | { ok: false; error: string };

// '뉴스 가져오기': 지난 24시간의 RSS 기사를 저장하고 Claude로 번역·요약·분류한다.
export async function POST() {
  const { isAuthenticated } = await auth();
  if (!isAuthenticated) {
    return Response.json(
      { ok: false, error: "로그인이 필요해요." } satisfies FetchNewsResponse,
      { status: 401 },
    );
  }

  try {
    const { added, translated, failedTranslations, failedSources } = await ingestNews();
    if (failedSources.length === RSS_SOURCES.length) {
      return Response.json(
        { ok: false, error: "뉴스 소스를 모두 가져오지 못했어요. 잠시 후 다시 시도해 주세요." } satisfies FetchNewsResponse,
        { status: 502 },
      );
    }
    return Response.json({
      ok: true,
      added,
      translated,
      failedTranslations,
      failedSources,
    } satisfies FetchNewsResponse);
  } catch (error) {
    console.error("[fetch-news] 뉴스 수집 실패:", error);
    return Response.json(
      { ok: false, error: "뉴스를 저장하지 못했어요. 잠시 후 다시 시도해 주세요." } satisfies FetchNewsResponse,
      { status: 500 },
    );
  }
}
