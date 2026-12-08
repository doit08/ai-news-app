"use client";

import { useEffect, useState, useTransition } from "react";
import { deleteNews } from "@/app/dashboard/actions";

// 뉴스 삭제 버튼: 확인을 받은 뒤 삭제하면 카드가 목록에서 사라짐
export default function DeleteNewsButton({ articleId, title }) {
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState(null);

  // 오류 알림은 3초 뒤에 사라짐 (ui.md 5.3)
  useEffect(() => {
    if (!errorMessage) return;
    const timerId = setTimeout(() => setErrorMessage(null), 3000);
    return () => clearTimeout(timerId);
  }, [errorMessage]);

  function handleClick() {
    // 되돌릴 수 없으므로 한 번 더 확인
    if (!window.confirm("이 뉴스를 삭제할까요?")) return;

    setErrorMessage(null);
    startTransition(async () => {
      try {
        const response = await deleteNews(articleId);
        if (!response.ok) setErrorMessage(response.message);
      } catch {
        setErrorMessage("삭제하지 못했어요. 잠시 후 다시 시도해 주세요.");
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        aria-label={`뉴스 삭제: ${title}`}
        title="삭제"
        className="-mt-1 -mr-1 shrink-0 rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M4 4l8 8M12 4l-8 8" />
        </svg>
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
