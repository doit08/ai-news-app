import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { articles } from "@/db/schema";

// id 컬럼(serial)에 들어갈 수 있는 가장 큰 값
const MAX_ARTICLE_ID = 2147483647;

const notFoundResponse = () => Response.json({ error: "뉴스를 찾을 수 없습니다." }, { status: 404 });

// 뉴스 삭제: 행은 남기고 삭제 시각만 기록해 다음 수집 때 다시 들어오지 않게 한다
// 노션에 저장한 페이지는 그대로 둔다
export async function DELETE(request, { params }) {
  const { id } = await params;
  const articleId = Number(id);
  if (!Number.isInteger(articleId) || articleId <= 0 || articleId > MAX_ARTICLE_ID) return notFoundResponse();

  try {
    const [deleted] = await db
      .update(articles)
      .set({ deletedAt: new Date() })
      .where(and(eq(articles.id, articleId), isNull(articles.deletedAt)))
      .returning({ id: articles.id });

    if (!deleted) return notFoundResponse();
    return Response.json({ deletedId: deleted.id });
  } catch (error) {
    console.error(`뉴스를 삭제하지 못했습니다: articleId=${articleId}`, error);
    return Response.json({ error: "뉴스를 삭제하지 못했습니다." }, { status: 500 });
  }
}
