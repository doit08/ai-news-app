import {
  pgTable,
  serial,
  text,
  integer,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

// 카테고리: 클로드가 자동 제안하거나 사용자가 직접 추가/수정/삭제
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  // 같은 이름이 중복으로 자동 추가되지 않도록 unique
  name: text("name").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// 저장한 뉴스: "저장하기" 버튼을 눌렀을 때만 저장됨
export const articles = pgTable(
  "articles",
  {
    id: serial("id").primaryKey(),
    // 중복 판단 기준인 원문 URL
    url: text("url").notNull().unique(),
    // 뉴스 출처 (예: TechCrunch, The Verge)
    source: text("source").notNull(),
    // 원문 제목
    originalTitle: text("original_title").notNull(),
    // RSS에서 가져온 원문 요약 (영어)
    originalSummary: text("original_summary"),
    // 한국어 제목 (번역 전에는 비어 있음)
    title: text("title"),
    // 한국어 번역/요약 (번역 전에는 비어 있음)
    summary: text("summary"),
    // 카테고리 삭제 시 뉴스는 남기고 카테고리만 비움
    categoryId: integer("category_id").references(() => categories.id, {
      onDelete: "set null",
    }),
    // RSS 발행일
    publishedAt: timestamp("published_at", { withTimezone: true }),
    // 노션에 저장한 시점 (저장 전에는 비어 있음)
    notionSavedAt: timestamp("notion_saved_at", { withTimezone: true }),
    // DB에 저장한 시점
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    // 카테고리 필터링용 인덱스
    index("articles_category_id_idx").on(table.categoryId),
  ]
);

// 가져온 적 있는 원문 URL 기록: 저장하지 않은 뉴스도 다시 표시하지 않기 위해 사용
export const fetchedUrls = pgTable("fetched_urls", {
  url: text("url").primaryKey(),
  fetchedAt: timestamp("fetched_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
