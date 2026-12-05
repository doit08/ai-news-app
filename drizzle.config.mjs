import { defineConfig } from "drizzle-kit";

// Next.js가 아닌 drizzle-kit에서 실행되므로 .env.local을 직접 읽음
process.loadEnvFile(".env.local");

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.js",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
});
