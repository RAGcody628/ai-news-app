import { auth } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { articles } from "@/db/schema";

export type DeleteArticleResponse = { ok: true } | { ok: false; error: string };

const idSchema = z.coerce.number().int().positive();

const fail = (error: string, status: number) =>
  Response.json({ ok: false, error } satisfies DeleteArticleResponse, { status });

// 뉴스 카드의 X 버튼: 기사를 DB에서 지운다.
export async function DELETE(_request: Request, ctx: RouteContext<"/api/articles/[id]">) {
  const { isAuthenticated } = await auth();
  if (!isAuthenticated) return fail("로그인이 필요해요.", 401);

  const parsed = idSchema.safeParse((await ctx.params).id);
  if (!parsed.success) return fail("잘못된 요청이에요.", 400);

  let deleted: { id: number }[];
  try {
    deleted = await db
      .delete(articles)
      .where(eq(articles.id, parsed.data))
      .returning({ id: articles.id });
  } catch (error) {
    console.error("[delete-article] 기사 삭제 실패:", error);
    return fail("뉴스를 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.", 500);
  }
  if (deleted.length === 0) return fail("기사를 찾지 못했어요.", 404);

  return Response.json({ ok: true } satisfies DeleteArticleResponse);
}
