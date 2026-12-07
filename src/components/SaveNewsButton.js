"use client";

import { useEffect, useState, useTransition } from "react";
import { saveNews } from "@/app/dashboard/actions";

// 버튼 공통 클래스 (ui.md 4.5)
const buttonBase =
  "rounded-lg px-3 py-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";
const defaultClass = `${buttonBase} border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 disabled:cursor-not-allowed`;
const savedClass = `${buttonBase} cursor-default bg-emerald-50 text-emerald-700`;

// 뉴스 저장 버튼: 노션에 저장하고 끝나면 "저장됨"으로 바뀜
export default function SaveNewsButton({ articleId, initialSaved }) {
  const [isPending, startTransition] = useTransition();
  const [isSaved, setIsSaved] = useState(initialSaved);
  const [errorMessage, setErrorMessage] = useState(null);

  // 오류 알림은 3초 뒤에 사라짐 (ui.md 5.3)
  useEffect(() => {
    if (!errorMessage) return;
    const timerId = setTimeout(() => setErrorMessage(null), 3000);
    return () => clearTimeout(timerId);
  }, [errorMessage]);

  function handleClick() {
    setErrorMessage(null);
    startTransition(async () => {
      try {
        const response = await saveNews(articleId);
        if (response.ok) {
          setIsSaved(true);
        } else {
          setErrorMessage(response.message);
        }
      } catch {
        setErrorMessage("저장하지 못했어요. 잠시 후 다시 시도해 주세요.");
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={isSaved || isPending}
        className={isSaved ? savedClass : defaultClass}
      >
        {isSaved ? "✓ 저장됨" : isPending ? "저장 중..." : "뉴스 저장"}
      </button>

      {errorMessage && (
        <p
          role="alert"
          className="fixed bottom-4 right-4 z-20 rounded-lg bg-zinc-900 px-4 py-3 text-sm text-white shadow-lg"
        >
          {errorMessage}
        </p>
      )}
    </>
  );
}
