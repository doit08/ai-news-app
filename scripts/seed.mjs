// 예제 데이터를 Neon DB에 넣는 시드 스크립트
// 실행: node scripts/seed.mjs
// 여러 번 실행해도 이미 있는 카테고리(name)와 기사(originalUrl)는 건너뛴다.
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { categories, articles } from "../src/db/schema.js";
import { sampleCategories, sampleArticles } from "../src/db/seed-data.js";

// Next.js 밖에서 실행되므로 .env.local을 직접 읽는다
config({ path: ".env.local", quiet: true });

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL 환경 변수가 설정되지 않았습니다. .env.local을 확인하세요.");
}

const db = drizzle({ client: neon(process.env.DATABASE_URL) });

// 1. 카테고리 넣기 (이름이 겹치면 건너뜀)
const insertedCategories = await db
  .insert(categories)
  .values(sampleCategories)
  .onConflictDoNothing({ target: categories.name })
  .returning({ id: categories.id });
console.log(`카테고리 ${insertedCategories.length}개 추가`);

// 2. 카테고리 이름 → id 매핑 (이번에 넣지 않은 기존 카테고리도 포함)
const allCategories = await db.select({ id: categories.id, name: categories.name }).from(categories);
const categoryIdByName = new Map(allCategories.map((category) => [category.name, category.id]));

// 3. 기사 넣기 (categoryName을 categoryId로 바꾸고, 같은 URL이면 건너뜀)
const articleRows = sampleArticles.map(({ categoryName, publishedAt, ...rest }) => ({
  ...rest,
  categoryId: categoryName ? (categoryIdByName.get(categoryName) ?? null) : null,
  publishedAt: publishedAt ? new Date(publishedAt) : null,
}));

const insertedArticles = await db
  .insert(articles)
  .values(articleRows)
  .onConflictDoNothing({ target: articles.originalUrl })
  .returning({ id: articles.id });
console.log(`기사 ${insertedArticles.length}개 추가`);
