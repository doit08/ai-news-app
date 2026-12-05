import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// Neon HTTP 드라이버로 DB 연결
const sql = neon(process.env.DATABASE_URL);

export const db = drizzle(sql, { schema });
