// 초기 카테고리만 Neon DB에 넣는 시드 스크립트 (예제 기사는 넣지 않는다)
// 실행: node scripts/seed-categories.mjs
// 여러 번 실행해도 이미 있는 카테고리(name)는 건너뛴다.
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { categories } from "../src/db/schema.js";
import { sampleCategories } from "../src/db/seed-data.js";

// Next.js 밖에서 실행되므로 .env.local을 직접 읽는다
config({ path: ".env.local", quiet: true });

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL 환경 변수가 설정되지 않았습니다. .env.local을 확인하세요.");
}

const db = drizzle({ client: neon(process.env.DATABASE_URL) });

// 카테고리 넣기 (이름이 겹치면 건너뜀)
const insertedCategories = await db
  .insert(categories)
  .values(sampleCategories)
  .onConflictDoNothing({ target: categories.name })
  .returning({ id: categories.id });
console.log(`카테고리 ${insertedCategories.length}개 추가`);
