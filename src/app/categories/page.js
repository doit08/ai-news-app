import { Suspense } from "react";
import { connection } from "next/server";
import { and, asc, count, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CategoryManager from "@/components/CategoryManager";
import styles from "./page.module.css";

export const metadata = {
  title: "카테고리 관리 | AI 뉴스 수집기",
};

// 카테고리 목록과 카테고리별 뉴스 수 (삭제한 뉴스 제외, 등록한 순서)
async function getCategoriesWithCount() {
  return db
    .select({
      id: categories.id,
      name: categories.name,
      description: categories.description,
      articleCount: count(articles.id),
    })
    .from(categories)
    .leftJoin(articles, and(eq(articles.categoryId, categories.id), isNull(articles.deletedAt)))
    .groupBy(categories.id)
    .orderBy(asc(categories.id));
}

// 요청마다 DB에서 새로 읽는다
async function CategoryBoard() {
  await connection();

  let categoryList;
  try {
    categoryList = await getCategoriesWithCount();
  } catch (error) {
    console.error("카테고리 목록을 불러오지 못했습니다.", error);
    return <div className={styles.errorBox}>카테고리 목록을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.</div>;
  }

  return <CategoryManager initialCategories={categoryList} />;
}

// 불러오는 동안 보여 줄 스켈레톤 (추가 폼 + 목록)
function CategoryBoardSkeleton() {
  return (
    <div className={styles.skeletonGroup} aria-busy="true" aria-label="카테고리를 불러오는 중">
      <div className={styles.skeleton} />
      <div className={`${styles.skeleton} ${styles.skeletonTall}`} />
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <>
      {/* 헤더의 프로필 버튼이 로그인 상태를 읽으므로 Suspense 안에 둔다 */}
      <Suspense fallback={null}>
        <Header />
      </Suspense>
      <main className={styles.container}>
        <div>
          <h1 className={styles.pageTitle}>카테고리 관리</h1>
          <p className={styles.pageDesc}>
            새로 추가하거나 수정한 카테고리는 다음에 가져오는 뉴스부터 적용됩니다.
          </p>
        </div>
        <Suspense fallback={<CategoryBoardSkeleton />}>
          <CategoryBoard />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
