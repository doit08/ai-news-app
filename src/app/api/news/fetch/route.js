import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";
import { processArticle } from "@/lib/claude";
import { feeds } from "@/lib/feeds";
import { fetchRecentArticles } from "@/lib/rss";

// Claude에 동시에 보내는 최대 요청 수
const claudeConcurrency = 5;

// 작업 목록을 묶음 단위로 나눠 실행하고, 각 결과를 allSettled 형태로 돌려준다
async function runInChunks(items, chunkSize, task) {
  const results = [];
  for (let start = 0; start < items.length; start += chunkSize) {
    const chunk = items.slice(start, start + chunkSize);
    results.push(...(await Promise.allSettled(chunk.map(task))));
  }
  return results;
}

// RSS 피드에서 최근 기사를 가져와, DB에 없는 기사만 Claude로 번역·요약·분류해 저장한다
export async function POST() {
  // 한 피드가 실패해도 다른 피드는 저장하도록 allSettled를 쓴다
  const results = await Promise.allSettled(feeds.map((feed) => fetchRecentArticles(feed)));

  const failedSources = [];
  const collected = [];
  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      collected.push(...result.value);
    } else {
      console.error(`${feeds[index].name} 피드를 가져오지 못했습니다.`, result.reason);
      failedSources.push(feeds[index].source);
    }
  });

  if (failedSources.length === feeds.length) {
    return Response.json({ error: "RSS 피드를 가져오지 못했습니다. 잠시 뒤 다시 시도해 주세요." }, { status: 502 });
  }

  // 같은 URL이 여러 번 나오면 하나만 남긴다
  const uniqueArticles = [...new Map(collected.map((article) => [article.originalUrl, article])).values()];

  if (uniqueArticles.length === 0) {
    return Response.json({ addedCount: 0, failedCount: 0, failedSources });
  }

  try {
    // Claude 호출 전에 DB에 이미 있는 URL을 빼서 불필요한 호출을 막는다
    // 삭제한 기사도 행이 남아 있으므로 여기서 함께 걸러진다
    const existingRows = await db
      .select({ originalUrl: articles.originalUrl })
      .from(articles)
      .where(inArray(articles.originalUrl, uniqueArticles.map((article) => article.originalUrl)));
    const existingUrls = new Set(existingRows.map((row) => row.originalUrl));
    const newArticles = uniqueArticles.filter((article) => !existingUrls.has(article.originalUrl));

    if (newArticles.length === 0) {
      return Response.json({ addedCount: 0, failedCount: 0, failedSources });
    }

    // 분류 기준이 되는 현재 카테고리 목록
    const categoryList = await db
      .select({ id: categories.id, name: categories.name, description: categories.description })
      .from(categories);
    const categoryIdByName = new Map(categoryList.map((category) => [category.name, category.id]));

    const processed = await runInChunks(newArticles, claudeConcurrency, (article) =>
      processArticle(article, categoryList)
    );

    // 실패한 기사는 저장하지 않아 다음 수집 때 다시 시도되게 한다
    const rows = [];
    let failedCount = 0;
    processed.forEach((result, index) => {
      const article = newArticles[index];
      if (result.status === "rejected") {
        console.error(`Claude로 기사를 처리하지 못했습니다: ${article.originalUrl}`, result.reason);
        failedCount += 1;
        return;
      }
      rows.push({
        source: article.source,
        originalUrl: article.originalUrl,
        originalTitle: article.originalTitle,
        titleKo: result.value.titleKo,
        summaryKo: result.value.summaryKo,
        categoryId: categoryIdByName.get(result.value.categoryName) ?? null,
        publishedAt: article.publishedAt,
      });
    });

    if (rows.length === 0) {
      return Response.json(
        { error: "Claude로 기사를 처리하지 못했습니다. 잠시 뒤 다시 시도해 주세요.", failedCount },
        { status: 502 }
      );
    }

    // 처리하는 동안 다른 요청이 같은 URL을 넣었을 수 있으므로 충돌은 건너뛴다
    const inserted = await db
      .insert(articles)
      .values(rows)
      .onConflictDoNothing({ target: articles.originalUrl })
      .returning({ id: articles.id });

    return Response.json({ addedCount: inserted.length, failedCount, failedSources });
  } catch (error) {
    console.error("기사를 저장하지 못했습니다.", error);
    return Response.json({ error: "기사를 저장하지 못했습니다." }, { status: 500 });
  }
}
