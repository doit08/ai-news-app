ALTER TABLE "articles" ALTER COLUMN "title" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "articles" ALTER COLUMN "summary" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "original_summary" text;