"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { fetchRecentArticles } from "@/lib/rssFetcher";
import { rssSources } from "@/lib/rssSources";
import {
  ensureCategories,
  getCategories,
  getExistingUrls,
  insertArticles,
} from "@/lib/articles";
import { analyzeArticles } from "@/lib/newsAnalyzer";

// 뉴스 가져오기: RSS 파싱 → 중복 제외 → 클로드로 번역/요약/분류 → articles 저장
export async function fetchNews() {
  // Server Action은 직접 호출될 수 있으므로 여기서도 로그인 확인
  const { userId } = await auth();
  if (!userId) {
    return { ok: false, message: "로그인이 필요해요." };
  }

  try {
    const { articleList, failedSources } = await fetchRecentArticles();

    // 모든 소스가 실패한 경우
    if (failedSources.length === rssSources.length) {
      return { ok: false, message: "뉴스를 가져오지 못했어요. 잠시 후 다시 시도해 주세요." };
    }

    // 이미 저장된 URL은 제외 (번역 비용을 아끼기 위해 분석 전에 걸러냄)
    const existingUrls = await getExistingUrls(articleList.map((a) => a.url));
    const newList = articleList.filter((a) => !existingUrls.has(a.url));
    if (newList.length === 0) {
      return { ok: true, insertedCount: 0, failedSources, failedAnalysisCount: 0 };
    }

    // 클로드로 한국어 번역/요약 + 카테고리 분류
    const categoryRows = await getCategories();
    const { analyzedList, failedCount } = await analyzeArticles(
      newList,
      categoryRows.map((row) => row.name)
    );

    // 전부 실패했다면 API 문제로 보고 오류 처리
    if (analyzedList.length === 0) {
      return { ok: false, message: "뉴스를 번역하지 못했어요. 잠시 후 다시 시도해 주세요." };
    }

    // 새 카테고리는 자동 추가하고, 분석된 기사만 저장 (실패한 기사는 다음에 다시 시도)
    const categoryIdMap = await ensureCategories(analyzedList.map((a) => a.categoryName));
    const analysisMap = new Map(analyzedList.map((a) => [a.url, a]));
    const insertList = newList
      .filter((article) => analysisMap.has(article.url))
      .map((article) => {
        const analysis = analysisMap.get(article.url);
        return {
          ...article,
          title: analysis.title,
          summary: analysis.summary,
          categoryId: categoryIdMap.get(analysis.categoryName) ?? null,
        };
      });

    const insertedCount = await insertArticles(insertList);
    revalidatePath("/dashboard");
    return { ok: true, insertedCount, failedSources, failedAnalysisCount: failedCount };
  } catch (error) {
    console.error("뉴스 가져오기 실패:", error);
    return { ok: false, message: "뉴스를 가져오지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
}
