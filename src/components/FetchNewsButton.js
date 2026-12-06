"use client";

import { useState, useTransition } from "react";
import { fetchNews } from "@/app/dashboard/actions";

// 뉴스 가져오기 버튼과 결과 안내 (ui.md 4.2, 5.3)
export default function FetchNewsButton() {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState(null);

  function handleClick() {
    setResult(null);
    startTransition(async () => {
      const response = await fetchNews();
      setResult(response);
    });
  }

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
      >
        {isPending ? "가져오는 중..." : "뉴스 가져오기"}
      </button>

      {/* 성공 결과 안내 */}
      {result?.ok && (
        <p role="status" className="text-xs text-zinc-500">
          {result.insertedCount > 0
            ? `새 뉴스 ${result.insertedCount}건을 가져왔어요.`
            : "새로운 뉴스가 없어요. 잠시 후 다시 시도해 보세요."}
          {result.failedAnalysisCount > 0 &&
            ` (${result.failedAnalysisCount}건은 번역하지 못해 다음에 다시 시도해요.)`}
          {result.failedSources.length > 0 &&
            ` (${result.failedSources.join(", ")}는 가져오지 못했어요.)`}
        </p>
      )}

      {/* 오류 안내 */}
      {result && !result.ok && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {result.message}
        </p>
      )}
    </div>
  );
}
