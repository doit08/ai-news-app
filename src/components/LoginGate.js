"use client";

import { useEffect } from "react";
import { SignInButton, useClerk } from "@clerk/nextjs";
import styles from "./LoginGate.module.css";

// 로그인하지 않은 사용자에게 보여 주는 화면. 접속하면 로그인 모달을 바로 연다.
export default function LoginGate() {
  const clerk = useClerk();

  useEffect(() => {
    if (clerk.loaded) {
      clerk.openSignIn();
    }
  }, [clerk, clerk.loaded]);

  return (
    <main className={styles.gate}>
      <h1 className={styles.title}>AI 뉴스 수집기</h1>
      <p className={styles.description}>
        해외 AI 뉴스를 한국어로 요약해 보여 줍니다. 로그인한 뒤 이용할 수 있어요.
      </p>
      {/* 모달을 닫았을 때 다시 여는 버튼 */}
      <SignInButton mode="modal">
        <button type="button" className={styles.button}>
          로그인
        </button>
      </SignInButton>
    </main>
  );
}
