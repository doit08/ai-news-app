import NewsDeleteButton from "./NewsDeleteButton";
import NotionSaveButton from "./NotionSaveButton";
import styles from "./NewsCard.module.css";

// DB의 출처 값을 화면에 보여 줄 이름으로 바꾼다
const sourceNames = {
  techcrunch: "TechCrunch",
  theverge: "The Verge",
};

// 날짜를 한국 시간 기준 YYYY.MM.DD 형식으로 바꾼다
function formatDate(date) {
  const parts = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const getPart = (type) => parts.find((part) => part.type === type).value;
  return `${getPart("year")}.${getPart("month")}.${getPart("day")}`;
}

// 뉴스 카드 한 장: 카테고리, 한국어 제목, 출처와 발행일, 요약, 원문 링크, 노션 저장 버튼, 삭제 버튼
export default function NewsCard({ article }) {
  // 발행일이 없는 기사는 수집한 날짜를 대신 보여 준다
  const displayDate = article.publishedAt ?? article.createdAt;

  return (
    <article className={styles.card}>
      <div className={styles.badges}>
        <span
          className={article.categoryName ? styles.categoryBadge : styles.uncategorizedBadge}
        >
          {article.categoryName ?? "미분류"}
        </span>
      </div>

      <NewsDeleteButton articleId={article.id} title={article.titleKo} />

      <h2 className={styles.title}>{article.titleKo}</h2>

      {/* 출처 정보: 매체 이름 + 발행일 */}
      <div className={styles.byline}>
        <span className={styles.source}>{sourceNames[article.source] ?? article.source}</span>
        <time className={styles.date} dateTime={displayDate.toISOString()}>
          {formatDate(displayDate)}
        </time>
      </div>

      <p className={styles.summary}>{article.summaryKo}</p>

      {/* 아랫줄: 동작 버튼 (카드 맨 아래에 붙인다) */}
      <div className={styles.footer}>
        <div className={styles.actions}>
          {/* 클릭 영역이 카드 전체로 넓어진다 (NewsCard.module.css의 .link::after) */}
          <a
            href={article.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.link}
            aria-label={`원문 보기: ${article.titleKo} (새 탭)`}
          >
            원문 보기
            <span className={styles.linkIcon} aria-hidden="true">
              ↗
            </span>
          </a>
          <NotionSaveButton articleId={article.id} isSaved={Boolean(article.notionPageId)} />
        </div>
      </div>
    </article>
  );
}
