import Parser from "rss-parser";

// 최근 몇 시간 안의 기사만 가져올지
const recentHours = 24;
// 피드마다 가져올 최대 기사 수 (나중에 Claude 호출 비용을 고려한 상한)
const maxItemsPerFeed = 10;
// Claude에 넘길 본문 최대 길이 (글자 수). 3~4문장 요약에 충분한 정보를 주기 위한 값
const maxSummaryLength = 1500;

// 일부 사이트가 기본 User-Agent를 막으므로 브라우저와 비슷한 값을 쓴다
const parser = new Parser({
  timeout: 10000,
  headers: {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
    Accept: "application/rss+xml, application/atom+xml, application/xml;q=0.9, */*;q=0.8",
  },
});

// HTML 태그와 엔티티를 지우고 공백을 하나로 정리한다
function toPlainText(html) {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/\s+/g, " ")
    .trim();
}

// 길면 단어 경계에서 자르고 말줄임표를 붙인다
function truncate(text, maxLength) {
  if (text.length <= maxLength) return text;
  const cut = text.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > maxLength * 0.6 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

// RSS 항목에서 요약 텍스트를 뽑는다 (contentSnippet → summary → content 순)
function getSummary(item) {
  const raw = item.contentSnippet || item.summary || item.content || "";
  return truncate(toPlainText(raw), maxSummaryLength);
}

// 피드 하나를 파싱해 최근 24시간 안의 기사를 최신순으로 최대 10개 돌려준다
export async function fetchRecentArticles(feed) {
  const parsed = await parser.parseURL(feed.url);
  const since = Date.now() - recentHours * 60 * 60 * 1000;

  return parsed.items
    .map((item) => {
      const dateText = item.isoDate || item.pubDate;
      const publishedAt = dateText ? new Date(dateText) : null;
      return {
        source: feed.source,
        originalUrl: (item.link || "").trim(),
        originalTitle: toPlainText(item.title || ""),
        summary: getSummary(item),
        publishedAt: publishedAt && !Number.isNaN(publishedAt.getTime()) ? publishedAt : null,
      };
    })
    // 날짜가 없으면 최근 기사인지 알 수 없으므로 제외한다
    .filter((article) => article.originalUrl && article.originalTitle && article.publishedAt)
    .filter((article) => article.publishedAt.getTime() >= since)
    .sort((a, b) => b.publishedAt - a.publishedAt)
    .slice(0, maxItemsPerFeed);
}
