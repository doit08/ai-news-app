import { Suspense } from "react";
import { connection } from "next/server";
import { asc, desc, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";
import Header from "@/components/Header";
import FetchButton from "@/components/FetchButton";
import CategoryFilter from "@/components/CategoryFilter";
import styles from "./page.module.css";

export const metadata = {
  title: "대시보드 | AI 뉴스 수집기",
};

// 삭제하지 않은 기사와 카테고리 이름을 함께 가져온다 (최신순, 발행일이 없으면 맨 뒤)
async function getArticles() {
  return db
    .select({
      id: articles.id,
      source: articles.source,
      originalUrl: articles.originalUrl,
      originalTitle: articles.originalTitle,
      titleKo: articles.titleKo,
      summaryKo: articles.summaryKo,
      publishedAt: articles.publishedAt,
      createdAt: articles.createdAt,
      categoryId: articles.categoryId,
      categoryName: categories.name,
      notionPageId: articles.notionPageId,
    })
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(isNull(articles.deletedAt))
    .orderBy(sql`${articles.publishedAt} desc nulls last`, desc(articles.createdAt));
}

// 탭에 보여 줄 카테고리 목록 (등록한 순서)
async function getCategories() {
  return db
    .select({ id: categories.id, name: categories.name })
    .from(categories)
    .orderBy(asc(categories.id));
}

// 카테고리 탭 + 뉴스 카드 목록: 요청마다 DB에서 새로 읽는다
async function NewsBoard() {
  await connection();

  let articleList;
  let categoryList;
  try {
    [articleList, categoryList] = await Promise.all([getArticles(), getCategories()]);
  } catch (error) {
    console.error("뉴스 목록을 불러오지 못했습니다.", error);
    return <div className={styles.errorBox}>뉴스 목록을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.</div>;
  }

  if (articleList.length === 0) {
    return (
      <div className={styles.empty}>
        <p>아직 수집한 뉴스가 없습니다.</p>
        <p>&apos;뉴스 가져오기&apos;를 눌러 최신 AI 뉴스를 모아 보세요.</p>
        <div className={styles.emptyAction}>
          <FetchButton />
        </div>
      </div>
    );
  }

  return <CategoryFilter articles={articleList} categories={categoryList} />;
}

// 불러오는 동안 보여 줄 카드 모양 스켈레톤 6개
function NewsBoardSkeleton() {
  return (
    <div className={styles.grid} aria-busy="true" aria-label="뉴스를 불러오는 중">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className={styles.skeleton} />
      ))}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <>
      {/* 헤더의 프로필 버튼이 로그인 상태를 읽으므로 Suspense 안에 둔다 */}
      <Suspense fallback={null}>
        <Header />
      </Suspense>
      <main className={styles.container}>
        <div className={styles.pageHead}>
          <div>
            <h1 className={styles.pageTitle}>오늘의 AI 뉴스</h1>
            <p className={styles.pageDesc}>해외 AI 뉴스를 한국어로 요약해 모았습니다.</p>
          </div>
          <FetchButton />
        </div>
        <Suspense fallback={<NewsBoardSkeleton />}>
          <NewsBoard />
        </Suspense>
      </main>
    </>
  );
}
