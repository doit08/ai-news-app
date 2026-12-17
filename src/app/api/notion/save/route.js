import { and, eq, isNull } from "drizzle-orm";
import { isNotionClientError } from "@notionhq/client";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";
import { uncategorizedName } from "@/lib/claude";
import { readJsonBody } from "@/lib/categoryInput";
import { createNewsPage, trashPage } from "@/lib/notion";

// 기사 하나를 노션 데이터베이스에 저장한다: { articleId }
export async function POST(request) {
  const body = await readJsonBody(request);
  const articleId = Number(body?.articleId);
  if (!Number.isInteger(articleId) || articleId <= 0) {
    return Response.json({ error: "저장할 뉴스를 찾을 수 없습니다." }, { status: 400 });
  }

  try {
    const [article] = await db
      .select({
        titleKo: articles.titleKo,
        summaryKo: articles.summaryKo,
        originalUrl: articles.originalUrl,
        publishedAt: articles.publishedAt,
        notionPageId: articles.notionPageId,
        categoryName: categories.name,
      })
      .from(articles)
      .leftJoin(categories, eq(articles.categoryId, categories.id))
      .where(and(eq(articles.id, articleId), isNull(articles.deletedAt)));

    if (!article) {
      return Response.json({ error: "저장할 뉴스를 찾을 수 없습니다." }, { status: 404 });
    }

    // 이미 저장한 기사는 노션을 다시 호출하지 않는다
    if (article.notionPageId) {
      return Response.json({ notionPageId: article.notionPageId });
    }

    const notionPageId = await createNewsPage({
      ...article,
      categoryName: article.categoryName ?? uncategorizedName,
    });

    // 아직 저장 기록이 없을 때만 기록한다 (동시에 두 번 눌린 경우 대비)
    const updated = await db
      .update(articles)
      .set({ notionPageId })
      .where(and(eq(articles.id, articleId), isNull(articles.notionPageId)))
      .returning({ notionPageId: articles.notionPageId });

    if (updated.length === 0) {
      // 다른 요청이 먼저 저장했으므로 방금 만든 페이지는 지우고 기존 기록을 돌려준다
      await trashPage(notionPageId).catch((error) => {
        console.error(`중복 노션 페이지를 지우지 못했습니다: ${notionPageId}`, error);
      });
      const [saved] = await db
        .select({ notionPageId: articles.notionPageId })
        .from(articles)
        .where(eq(articles.id, articleId));
      return Response.json({ notionPageId: saved?.notionPageId ?? null });
    }

    return Response.json({ notionPageId });
  } catch (error) {
    console.error(`노션에 저장하지 못했습니다: articleId=${articleId}`, error);
    const message = isNotionClientError(error)
      ? "노션에 저장하지 못했습니다. 노션 연결과 데이터베이스 속성을 확인해 주세요."
      : "노션에 저장하지 못했습니다. 잠시 뒤 다시 시도해 주세요.";
    return Response.json({ error: message }, { status: 502 });
  }
}
