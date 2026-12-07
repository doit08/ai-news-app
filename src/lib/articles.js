import "server-only";
import { asc, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";

// 저장된 뉴스를 최신 순으로 가져옴 (발행일이 없으면 저장일 기준)
export async function getArticles() {
  return db
    .select({
      id: articles.id,
      url: articles.url,
      source: articles.source,
      originalTitle: articles.originalTitle,
      originalSummary: articles.originalSummary,
      title: articles.title,
      summary: articles.summary,
      publishedAt: articles.publishedAt,
      createdAt: articles.createdAt,
      categoryId: articles.categoryId,
      categoryName: categories.name,
      notionSavedAt: articles.notionSavedAt,
    })
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .orderBy(
      desc(sql`coalesce(${articles.publishedAt}, ${articles.createdAt})`),
      desc(articles.id)
    );
}

// 뉴스 하나를 카테고리 이름과 함께 가져옴 (없으면 undefined)
export async function getArticleById(id) {
  const rows = await db
    .select({
      url: articles.url,
      originalTitle: articles.originalTitle,
      originalSummary: articles.originalSummary,
      title: articles.title,
      summary: articles.summary,
      publishedAt: articles.publishedAt,
      createdAt: articles.createdAt,
      categoryName: categories.name,
      notionSavedAt: articles.notionSavedAt,
    })
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(eq(articles.id, id));
  return rows[0];
}

// 노션에 저장한 시점을 기록
export async function markNotionSaved(id) {
  await db.update(articles).set({ notionSavedAt: new Date() }).where(eq(articles.id, id));
}

// 카테고리 목록을 만든 순서대로 가져옴
export async function getCategories() {
  return db
    .select({ id: categories.id, name: categories.name })
    .from(categories)
    .orderBy(asc(categories.createdAt), asc(categories.id));
}

// 가져온 뉴스를 저장. 이미 있는 URL은 건너뛰고 새로 저장된 건수를 반환
export async function insertArticles(articleList) {
  if (articleList.length === 0) return 0;

  const insertedRows = await db
    .insert(articles)
    .values(articleList)
    .onConflictDoNothing({ target: articles.url })
    .returning({ id: articles.id });
  return insertedRows.length;
}

// 이미 저장된 URL만 골라 Set으로 반환 (중복 기사에 API를 쓰지 않기 위함)
export async function getExistingUrls(urlList) {
  if (urlList.length === 0) return new Set();
  const rows = await db
    .select({ url: articles.url })
    .from(articles)
    .where(inArray(articles.url, urlList));
  return new Set(rows.map((row) => row.url));
}

// 카테고리 이름 목록을 받아 없는 것은 추가하고, 이름 → id 맵을 반환
export async function ensureCategories(nameList) {
  const uniqueNames = [...new Set(nameList)];
  if (uniqueNames.length === 0) return new Map();

  await db
    .insert(categories)
    .values(uniqueNames.map((name) => ({ name })))
    .onConflictDoNothing({ target: categories.name });

  const rows = await db
    .select({ id: categories.id, name: categories.name })
    .from(categories)
    .where(inArray(categories.name, uniqueNames));
  return new Map(rows.map((row) => [row.name, row.id]));
}
