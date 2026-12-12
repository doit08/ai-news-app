import { db } from "@/db";
import { articles } from "@/db/schema";
import { feeds } from "@/lib/feeds";
import { fetchRecentArticles } from "@/lib/rss";

// 두 RSS 피드에서 최근 기사를 가져와 DB에 없는 것만 저장한다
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
    return Response.json({ addedCount: 0, failedSources });
  }

  // 아직 Claude 번역이 없으므로 한국어 칸에 원문 제목과 요약을 임시로 넣는다
  const rows = uniqueArticles.map((article) => ({
    source: article.source,
    originalUrl: article.originalUrl,
    originalTitle: article.originalTitle,
    titleKo: article.originalTitle,
    summaryKo: article.summary,
    publishedAt: article.publishedAt,
  }));

  try {
    // 이미 있는 URL은 건너뛰고, 실제로 추가된 행만 돌려받는다
    const inserted = await db
      .insert(articles)
      .values(rows)
      .onConflictDoNothing({ target: articles.originalUrl })
      .returning({ id: articles.id });

    return Response.json({ addedCount: inserted.length, failedSources });
  } catch (error) {
    console.error("기사를 저장하지 못했습니다.", error);
    return Response.json({ error: "기사를 저장하지 못했습니다." }, { status: 500 });
  }
}
