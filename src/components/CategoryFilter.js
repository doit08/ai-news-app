"use client";

import { useState } from "react";
import Link from "next/link";
import NewsCard from "./NewsCard";
import styles from "./CategoryFilter.module.css";

// 탭 id: 전체와 미분류는 카테고리 id와 겹치지 않게 문자열로 둔다
const allTabId = "all";
const uncategorizedTabId = "uncategorized";

// 카테고리 탭 + 선택한 탭의 뉴스 카드 그리드
export default function CategoryFilter({ articles, categories }) {
  const [activeId, setActiveId] = useState(allTabId);

  // 탭마다 뉴스 개수를 센다
  const countByCategoryId = new Map();
  for (const article of articles) {
    const key = article.categoryId ?? uncategorizedTabId;
    countByCategoryId.set(key, (countByCategoryId.get(key) ?? 0) + 1);
  }

  // 순서: 전체 → 등록된 카테고리 → 미분류
  const tabs = [
    { id: allTabId, name: "전체", count: articles.length },
    ...categories.map((category) => ({
      id: category.id,
      name: category.name,
      count: countByCategoryId.get(category.id) ?? 0,
    })),
    { id: uncategorizedTabId, name: "미분류", count: countByCategoryId.get(uncategorizedTabId) ?? 0 },
  ];

  const visibleArticles = articles.filter((article) => {
    if (activeId === allTabId) return true;
    if (activeId === uncategorizedTabId) return article.categoryId === null;
    return article.categoryId === activeId;
  });

  return (
    <>
      <div className={styles.tabs}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`${styles.tab} ${tab.id === activeId ? styles.tabActive : ""}`}
            aria-pressed={tab.id === activeId}
            onClick={() => setActiveId(tab.id)}
          >
            {tab.name}
            <span className={styles.tabCount}>{tab.count}</span>
          </button>
        ))}
        {/* 맨 끝: 카테고리 관리 화면으로 가는 추가 버튼 */}
        <Link href="/categories" className={styles.addTab}>
          + 카테고리 추가
        </Link>
      </div>

      {visibleArticles.length === 0 ? (
        <div className={styles.empty}>이 카테고리에는 아직 뉴스가 없습니다.</div>
      ) : (
        <div className={styles.grid}>
          {visibleArticles.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </>
  );
}
