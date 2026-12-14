"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./NewsCard.module.css";

// 버튼 상태별 글자 (ui.md 4장)
const labels = {
  idle: "notion 저장",
  saving: "저장 중…",
  saved: "저장됨 ✓",
  failed: "다시 시도",
};

// 'notion 저장' 버튼: 기사를 노션에 저장하고, 끝나면 '저장됨'으로 바뀐다
export default function NotionSaveButton({ articleId, isSaved }) {
  const router = useRouter();
  // 상태: idle | saving | saved | failed
  const [status, setStatus] = useState(isSaved ? "saved" : "idle");
  const [errorText, setErrorText] = useState("");

  async function handleClick() {
    setStatus("saving");
    setErrorText("");

    try {
      const response = await fetch("/api/notion/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error ?? "노션에 저장하지 못했습니다.");
      }

      setStatus("saved");
      // 탭을 바꿔 카드가 다시 그려져도 '저장됨'이 유지되도록 목록을 새로 받는다
      router.refresh();
    } catch (error) {
      setStatus("failed");
      setErrorText(error.message);
    }
  }

  const statusClass = status === "saved" ? styles.notionSaved : status === "failed" ? styles.notionFailed : "";

  return (
    <button
      type="button"
      className={`${styles.notionButton} ${statusClass}`}
      disabled={status === "saving" || status === "saved"}
      // 실패 이유는 마우스를 올리면 보이고, 화면 읽기 프로그램도 읽어 준다
      title={errorText || undefined}
      aria-label={errorText ? `${labels.failed}: ${errorText}` : undefined}
      onClick={handleClick}
    >
      {labels[status]}
    </button>
  );
}
