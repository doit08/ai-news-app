import { integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

// 카테고리: 모든 사용자가 함께 쓰는 뉴스 분류 목록
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  // 카테고리 이름 (중복 불가)
  name: text("name").notNull().unique(),
  // Claude 분류 프롬프트에 넣는 힌트
  description: text("description"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  // 수정할 때마다 현재 시각으로 갱신
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

// 기사: RSS에서 가져와 한국어로 번역·요약한 뉴스
export const articles = pgTable("articles", {
  id: serial("id").primaryKey(),
  // 출처: 'techcrunch' 또는 'theverge'
  source: text("source").notNull(),
  // 원문 URL (중복 수집 방지 기준)
  originalUrl: text("original_url").notNull().unique(),
  originalTitle: text("original_title").notNull(),
  titleKo: text("title_ko").notNull(),
  summaryKo: text("summary_ko").notNull(),
  // null이면 미분류, 카테고리를 삭제하면 null로 바뀐다
  categoryId: integer("category_id").references(() => categories.id, {
    onDelete: "set null",
  }),
  // RSS에 날짜가 없을 수 있어 nullable
  publishedAt: timestamp("published_at", { withTimezone: true }),
  // null이면 아직 노션에 저장하지 않은 기사
  notionPageId: text("notion_page_id"),
  // null이 아니면 삭제한 기사 (행을 남겨 두어 같은 URL이 다시 수집되지 않게 한다)
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
