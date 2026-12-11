import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// drizzle-kit은 Next.js 밖에서 실행되므로 .env.local을 직접 읽는다
config({ path: ".env.local" });

export default defineConfig({
  // 테이블 정의 파일 위치
  schema: "./src/db/schema.js",
  // 마이그레이션 파일 출력 폴더 (push만 쓰면 비어 있음)
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
});
