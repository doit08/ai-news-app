"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import buttonStyles from "./Button.module.css";
import styles from "./FetchButton.module.css";

// '뉴스 가져오기' 버튼: RSS 수집 API를 호출하고 결과를 한 줄 알림으로 보여 준다
export default function FetchButton() {
  const router = useRouter();
  const [isFetching, setIsFetching] = useState(false);
  // 결과 알림: { type: "success" | "error", text }
  const [notice, setNotice] = useState(null);

  async function handleClick() {
    setIsFetching(true);
    setNotice(null);

    try {
      const response = await fetch("/api/news/fetch", { method: "POST" });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error ?? "뉴스를 가져오지 못했습니다.");
      }

      const addedCount = data.addedCount ?? 0;
      const failedCount = data.failedCount ?? 0;
      const addedText = addedCount > 0 ? `새 뉴스 ${addedCount}개를 가져왔습니다.` : "새로 추가된 뉴스가 없습니다.";
      // 처리에 실패한 기사는 다음에 다시 시도된다는 점을 함께 알린다
      const failedText = failedCount > 0 ? ` (${failedCount}개는 처리하지 못해 다음에 다시 시도합니다.)` : "";
      setNotice({ type: "success", text: addedText + failedText });
      // 서버 컴포넌트를 다시 그려 새 뉴스를 목록에 반영한다
      router.refresh();
    } catch (error) {
      setNotice({ type: "error", text: error.message });
    } finally {
      setIsFetching(false);
    }
  }

  return (
    <div className={styles.wrapper}>
      <button
        type="button"
        className={buttonStyles.primary}
        disabled={isFetching}
        onClick={handleClick}
      >
        {isFetching ? "가져오는 중…" : "뉴스 가져오기"}
      </button>
      {/* 화면 읽기 프로그램이 결과를 읽어 주도록 role="status"를 단다 */}
      <p
        role="status"
        className={`${styles.notice} ${notice?.type === "error" ? styles.noticeError : ""}`}
      >
        {notice?.text}
      </p>
    </div>
  );
}
