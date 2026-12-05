// 날짜를 "12월 5일" 형식으로, 올해가 아니면 "2025년 12월 5일" 형식으로 표시
function formatDate(date) {
  const options = { timeZone: "Asia/Seoul", month: "long", day: "numeric" };
  const currentYear = new Date().toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
  });
  const dateYear = date.toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
  });
  if (currentYear !== dateYear) options.year = "numeric";
  return date.toLocaleDateString("ko-KR", options);
}

// 버튼 공통 포커스 표시
const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";

// 뉴스 카드 하나 (ui.md 4.4)
export default function NewsCard({ article }) {
  const displayDate = article.publishedAt ?? article.createdAt;

  return (
    <article className="flex flex-col rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      {/* 메타 정보: 카테고리 → 출처·날짜 */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
        {article.categoryName && (
          <span className="rounded-full bg-blue-50 px-2 py-0.5 font-medium text-blue-700">
            {article.categoryName}
          </span>
        )}
        <span>{article.source}</span>
        <span aria-hidden="true">·</span>
        <time dateTime={displayDate.toISOString()}>{formatDate(displayDate)}</time>
      </div>

      {/* 제목과 요약 */}
      <h2 className="mt-3 text-base font-semibold leading-snug text-zinc-900">
        {article.title}
      </h2>
      <p className="mt-2 mb-5 line-clamp-4 text-sm leading-relaxed text-zinc-600">
        {article.summary}
      </p>

      {/* 하단 동작: 카드 높이가 달라도 항상 아래에 붙도록 mt-auto */}
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-zinc-100 pt-4">
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`rounded text-sm font-medium text-blue-600 hover:underline ${focusRing}`}
        >
          원문보기 ↗
        </a>
        <div className="flex gap-2">
          {/* DB에서 읽은 뉴스이므로 항상 저장된 상태 */}
          <button
            type="button"
            disabled
            className="cursor-default rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700"
          >
            ✓ 저장됨
          </button>
          {/* Notion 저장 기능은 아직 구현 전 */}
          <button
            type="button"
            disabled
            title="준비 중인 기능입니다"
            className="cursor-not-allowed rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 opacity-60"
          >
            Notion 저장
          </button>
        </div>
      </div>
    </article>
  );
}
