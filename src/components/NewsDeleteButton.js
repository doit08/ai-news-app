"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import styles from "./NewsCard.module.css";

// 카드 오른쪽 위의 X 버튼: 확인을 받고 뉴스를 삭제한다
export default function NewsDeleteButton({ articleId, title }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  // 삭제한 뒤 목록을 새로 받는 동안 true
  const [isRefreshing, startTransition] = useTransition();
  const [errorText, setErrorText] = useState("");

  async function handleClick() {
    const isConfirmed = window.confirm(`'${title}' 뉴스를 삭제할까요?\n모든 사용자의 목록에서 사라집니다.`);
    if (!isConfirmed) return;

    setIsDeleting(true);
    setErrorText("");

    try {
      const response = await fetch(`/api/news/${articleId}`, { method: "DELETE" });
      const data = await response.json().catch(() => ({}));

      // 404는 다른 사용자가 먼저 삭제한 경우이므로 목록만 새로 받는다
      if (!response.ok && response.status !== 404) {
        throw new Error(data.error ?? "뉴스를 삭제하지 못했습니다.");
      }

      // 목록을 새로 받아 카드를 없애고 탭의 뉴스 개수도 맞춘다
      startTransition(() => router.refresh());
    } catch (error) {
      setErrorText(error.message);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className={styles.deleteButton}
        disabled={isDeleting || isRefreshing}
        title="삭제"
        aria-label={`'${title}' 뉴스 삭제`}
        onClick={handleClick}
      >
        ✕
      </button>
      {errorText && (
        <p role="alert" className={styles.deleteError}>
          {errorText}
        </p>
      )}
    </>
  );
}
