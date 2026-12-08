// 키워드가 한국어 제목·요약이나 원문 제목에 들어 있는 뉴스만 반환 (대소문자 구분 없음)
export function filterByKeyword(articleList, query) {
  if (!query) return articleList;

  const keyword = query.toLowerCase();
  return articleList.filter((article) =>
    [article.title, article.summary, article.originalTitle].some((text) =>
      text?.toLowerCase().includes(keyword)
    )
  );
}

// 카테고리와 검색어를 담은 대시보드 주소
export function buildDashboardHref({ categoryId = null, query = "" }) {
  const params = new URLSearchParams();
  if (categoryId !== null) params.set("category", categoryId);
  if (query) params.set("q", query);

  const queryString = params.toString();
  return queryString ? `/dashboard?${queryString}` : "/dashboard";
}
