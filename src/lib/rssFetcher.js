import "server-only";
import Parser from "rss-parser";
import { rssSources } from "@/lib/rssSources";

// 피드 하나가 느려도 전체가 멈추지 않도록 10초 제한
// User-Agent가 없으면 일부 사이트가 403으로 막으므로 함께 보냄
const parser = new Parser({
  timeout: 10000,
  headers: {
    "User-Agent": "Mozilla/5.0 (compatible; AINewsCollector/1.0)",
    Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml",
  },
});

// 가져올 기간: 지금부터 24시간 전까지
const fetchWindowMs = 24 * 60 * 60 * 1000;

// 원문 요약 최대 길이
const maxSummaryLength = 500;

// 중복 판단용으로 URL의 쿼리 문자열과 # 조각을 제거
function normalizeUrl(link) {
  try {
    const url = new URL(link);
    url.search = "";
    url.hash = "";
    return url.toString();
  } catch {
    return null;
  }
}

// 요약이 너무 길면 자르고, 비어 있으면 null
function cleanSummary(text) {
  const trimmed = (text ?? "").replace(/\s+/g, " ").trim();
  if (!trimmed) return null;
  return trimmed.length > maxSummaryLength
    ? `${trimmed.slice(0, maxSummaryLength)}…`
    : trimmed;
}

// 소스 하나를 파싱해 최근 24시간 이내 글만 articles 형태로 반환
async function fetchSource(source, now) {
  const feed = await parser.parseURL(source.feedUrl);
  const result = [];

  for (const item of feed.items) {
    const url = item.link ? normalizeUrl(item.link) : null;
    const publishedAt = item.isoDate ? new Date(item.isoDate) : null;

    // URL이나 발행일이 없거나 올바르지 않으면 제외
    if (!url || !item.title || !publishedAt || Number.isNaN(publishedAt.getTime())) {
      continue;
    }
    // 24시간보다 오래된 글 제외
    if (now - publishedAt.getTime() > fetchWindowMs) continue;

    result.push({
      url,
      source: source.name,
      originalTitle: item.title.trim(),
      originalSummary: cleanSummary(item.contentSnippet),
      publishedAt,
    });
  }
  return result;
}

// 모든 소스를 병렬로 가져옴. 일부 소스가 실패해도 나머지 결과는 유지
export async function fetchRecentArticles() {
  const now = Date.now();
  const settled = await Promise.allSettled(
    rssSources.map((source) => fetchSource(source, now))
  );

  const articleList = [];
  const failedSources = [];
  settled.forEach((outcome, index) => {
    if (outcome.status === "fulfilled") {
      articleList.push(...outcome.value);
    } else {
      failedSources.push(rssSources[index].name);
    }
  });

  // 소스 간 같은 URL이 겹쳐도 한 번만 insert되도록 제거
  const uniqueList = [...new Map(articleList.map((a) => [a.url, a])).values()];
  return { articleList: uniqueList, failedSources };
}
