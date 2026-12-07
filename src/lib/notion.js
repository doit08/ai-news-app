import "server-only";

// 노션 REST API 설정
const notionBaseUrl = "https://api.notion.com/v1";
const notionVersion = "2025-09-03";

// 노션 텍스트 속성 한 조각의 최대 길이
const maxTextLength = 2000;

// 노션 API 공통 호출. 실패하면 상태 코드와 코드를 담은 예외를 던짐
async function notionRequest(path, { method = "GET", body } = {}) {
  const response = await fetch(`${notionBaseUrl}/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.NOTION_API_KEY}`,
      "Notion-Version": notionVersion,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(10000),
  });
  const data = await response.json();

  if (!response.ok) {
    const error = new Error(`노션 API 오류 (${response.status}): ${data.message}`);
    error.code = data.code;
    throw error;
  }
  return data;
}

// 문자열을 노션 rich_text 형식으로 변환
function toRichText(text) {
  return [{ text: { content: (text ?? "").slice(0, maxTextLength) } }];
}

// 카테고리 이름을 노션 select 형식으로 변환 (선택지 이름에는 쉼표를 쓸 수 없고 100자까지)
function toSelect(name) {
  return name ? { name: name.replaceAll(",", "·").slice(0, 100) } : null;
}

// 뉴스 하나를 노션 데이터베이스에 저장. 같은 원문 URL이 이미 있으면 만들지 않음
// 데이터베이스 속성: 제목(title), 출처(url), 요약(text), 카테고리(select), 날짜(date)
export async function saveArticleToNotion(article) {
  const database = await notionRequest(`databases/${process.env.NOTION_DATABASE_ID}`);
  const dataSourceId = database.data_sources[0].id;

  const existing = await notionRequest(`data_sources/${dataSourceId}/query`, {
    method: "POST",
    body: { filter: { property: "출처", url: { equals: article.url } }, page_size: 1 },
  });
  if (existing.results.length > 0) return;

  const publishedDate = article.publishedAt ?? article.createdAt;

  await notionRequest("pages", {
    method: "POST",
    body: {
      parent: { type: "data_source_id", data_source_id: dataSourceId },
      properties: {
        제목: { title: toRichText(article.title ?? article.originalTitle) },
        출처: { url: article.url },
        요약: { rich_text: toRichText(article.summary ?? article.originalSummary) },
        카테고리: { select: toSelect(article.categoryName) },
        날짜: { date: { start: publishedDate.toISOString() } },
      },
    },
  });
}
