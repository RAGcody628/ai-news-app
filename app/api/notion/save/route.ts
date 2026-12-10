import { auth } from "@clerk/nextjs/server";
import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { articles } from "@/db/schema";
import { saveArticleToNotion } from "@/lib/notion-mcp";

export type NotionSaveResponse = { ok: true; notionPageId: string } | { ok: false; error: string };

const bodySchema = z.object({ articleId: z.number().int().positive() });

const fail = (error: string, status: number) =>
  Response.json({ ok: false, error } satisfies NotionSaveResponse, { status });

// '뉴스 저장': 기사를 Notion MCP 서버를 통해 Notion 데이터베이스에 저장한다.
export async function POST(request: Request) {
  const { isAuthenticated } = await auth();
  if (!isAuthenticated) return fail("로그인이 필요해요.", 401);

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("잘못된 요청이에요.", 400);

  const article = await db.query.articles.findFirst({
    where: eq(articles.id, parsed.data.articleId),
    with: { category: true },
  });
  if (!article) return fail("기사를 찾지 못했어요.", 404);

  // 이미 저장한 기사는 다시 만들지 않는다.
  if (article.notionPageId) {
    return Response.json({ ok: true, notionPageId: article.notionPageId } satisfies NotionSaveResponse);
  }

  let notionPageId: string;
  try {
    notionPageId = await saveArticleToNotion({
      titleKo: article.titleKo,
      originalTitle: article.originalTitle,
      summaryKo: article.summaryKo,
      excerpt: article.excerpt,
      source: article.source,
      categoryName: article.category?.name ?? null,
      publishedAt: article.publishedAt,
      url: article.url,
    });
  } catch (error) {
    console.error("[notion-save] Notion 저장 실패:", error);
    return fail("Notion에 저장하지 못했어요. 잠시 후 다시 시도해 주세요.", 502);
  }

  await db
    .update(articles)
    .set({ notionPageId })
    .where(and(eq(articles.id, article.id), isNull(articles.notionPageId)));

  return Response.json({ ok: true, notionPageId } satisfies NotionSaveResponse);
}
