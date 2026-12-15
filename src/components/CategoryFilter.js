"use client";

import { useState } from "react";
import Link from "next/link";
import NewsCard from "./NewsCard";
import SearchForm from "./SearchForm";
import styles from "./CategoryFilter.module.css";

// 탭 id: 전체와 미분류는 카테고리 id와 겹치지 않게 문자열로 둔다
const allTabId = "all";
const uncategorizedTabId = "uncategorized";

// 제목(한국어·원문)과 요약에 검색어의 모든 단어가 들어 있는지 확인한다 (대소문자 무시)
function matchesKeyword(article, keyword) {
  const searchText = `${article.titleKo} ${article.originalTitle} ${article.summaryKo}`.toLowerCase();
  const words = keyword.toLowerCase().split(/\s+/).filter(Boolean);
  return words.every((word) => searchText.includes(word));
}

// 키워드 검색 + 카테고리 탭 + 조건에 맞는 뉴스 카드 그리드
export default function CategoryFilter({ articles, categories }) {
  const [activeId, setActiveId] = useState(allTabId);
  // 마지막으로 검색한 키워드 (빈 문자열이면 검색하지 않은 상태)
  const [keyword, setKeyword] = useState("");

  const searchedArticles = articles.filter((article) => matchesKeyword(article, keyword));

  // 탭마다 검색 결과에 맞는 뉴스 개수를 센다
  const countByCategoryId = new Map();
  for (const article of searchedArticles) {
    const key = article.categoryId ?? uncategorizedTabId;
    countByCategoryId.set(key, (countByCategoryId.get(key) ?? 0) + 1);
  }

  // 순서: 전체 → 등록된 카테고리 → 미분류
  const tabs = [
    { id: allTabId, name: "전체", count: searchedArticles.length },
    ...categories.map((category) => ({
      id: category.id,
      name: category.name,
      count: countByCategoryId.get(category.id) ?? 0,
    })),
    { id: uncategorizedTabId, name: "미분류", count: countByCategoryId.get(uncategorizedTabId) ?? 0 },
  ];

  const visibleArticles = searchedArticles.filter((article) => {
    if (activeId === allTabId) return true;
    if (activeId === uncategorizedTabId) return article.categoryId === null;
    return article.categoryId === activeId;
  });

  return (
    <>
      <SearchForm onSearch={setKeyword} />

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

      {/* 화면 읽기 프로그램이 검색 결과를 읽어 주도록 role="status"를 단다 */}
      <p role="status" className={styles.searchResult}>
        {keyword && `'${keyword}' 검색 결과 ${visibleArticles.length}개`}
      </p>

      {visibleArticles.length === 0 ? (
        <div className={styles.empty}>
          {keyword ? "검색 결과가 없습니다. 다른 키워드로 검색해 보세요." : "이 카테고리에는 아직 뉴스가 없습니다."}
        </div>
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
