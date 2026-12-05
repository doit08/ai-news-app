import "server-only";
import { asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";

// 저장된 뉴스를 최신 순으로 가져옴 (발행일이 없으면 저장일 기준)
export async function getArticles() {
  return db
    .select({
      id: articles.id,
      url: articles.url,
      source: articles.source,
      title: articles.title,
      summary: articles.summary,
      publishedAt: articles.publishedAt,
      createdAt: articles.createdAt,
      categoryId: articles.categoryId,
      categoryName: categories.name,
    })
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .orderBy(
      desc(sql`coalesce(${articles.publishedAt}, ${articles.createdAt})`),
      desc(articles.id)
    );
}

// 카테고리 목록을 만든 순서대로 가져옴
export async function getCategories() {
  return db
    .select({ id: categories.id, name: categories.name })
    .from(categories)
    .orderBy(asc(categories.createdAt), asc(categories.id));
}
