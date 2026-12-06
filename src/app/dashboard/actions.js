"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { fetchRecentArticles } from "@/lib/rssFetcher";
import { rssSources } from "@/lib/rssSources";
import { insertArticles } from "@/lib/articles";

// 뉴스 가져오기: RSS 파싱 → 중복 제외 → articles 저장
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

    const insertedCount = await insertArticles(articleList);
    revalidatePath("/dashboard");
    return { ok: true, insertedCount, failedSources };
  } catch (error) {
    console.error("뉴스 가져오기 실패:", error);
    return { ok: false, message: "뉴스를 가져오지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
}
