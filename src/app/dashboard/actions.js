"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { fetchRecentArticles } from "@/lib/rssFetcher";
import { rssSources } from "@/lib/rssSources";
import {
  deleteArticle,
  ensureCategories,
  getArticleById,
  getCategories,
  getExistingUrls,
  insertArticles,
  markNotionSaved,
} from "@/lib/articles";
import { analyzeArticles } from "@/lib/newsAnalyzer";
import { saveArticleToNotion } from "@/lib/notion";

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

// 뉴스 저장: 노션 데이터베이스에 저장한 뒤 저장 시점을 기록
export async function saveNews(articleId) {
  const { userId } = await auth();
  if (!userId) {
    return { ok: false, message: "로그인이 필요해요." };
  }
  if (!Number.isInteger(articleId)) {
    return { ok: false, message: "저장할 뉴스를 찾지 못했어요." };
  }

  try {
    const article = await getArticleById(articleId);
    if (!article) {
      return { ok: false, message: "저장할 뉴스를 찾지 못했어요." };
    }

    if (!article.notionSavedAt) {
      await saveArticleToNotion(article);
      await markNotionSaved(articleId);
      revalidatePath("/dashboard");
    }
    return { ok: true };
  } catch (error) {
    console.error("노션 저장 실패:", error);
    // 데이터베이스를 통합(integration)에 연결하지 않았거나 ID가 틀린 경우
    const message =
      error.code === "object_not_found"
        ? "노션 데이터베이스를 찾지 못했어요. 연결 설정을 확인해 주세요."
        : "저장하지 못했어요. 잠시 후 다시 시도해 주세요.";
    return { ok: false, message };
  }
}

// 뉴스 삭제: DB에서만 지우고 노션에 저장한 페이지는 그대로 둠
export async function deleteNews(articleId) {
  const { userId } = await auth();
  if (!userId) {
    return { ok: false, message: "로그인이 필요해요." };
  }
  if (!Number.isInteger(articleId)) {
    return { ok: false, message: "삭제할 뉴스를 찾지 못했어요." };
  }

  try {
    await deleteArticle(articleId);
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (error) {
    console.error("뉴스 삭제 실패:", error);
    return { ok: false, message: "삭제하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
}
