import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// 환경 변수가 없으면 쿼리 시점이 아니라 시작 시점에 바로 알린다
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL 환경 변수가 설정되지 않았습니다. .env.local을 확인하세요.");
}

// Neon HTTP 드라이버로 연결 (요청마다 HTTP로 쿼리를 보낸다)
const sql = neon(process.env.DATABASE_URL);

// 앱 전체에서 함께 쓰는 Drizzle 인스턴스
export const db = drizzle({ client: sql, schema });
