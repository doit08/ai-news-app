import { Suspense } from "react";
import { Show, UserButton } from "@clerk/nextjs";
import LoginGate from "@/components/LoginGate";
import styles from "./page.module.css";

export default function Home() {
  return (
    // 로그인 상태는 요청마다 달라서 Suspense 안에서 읽는다 (cacheComponents 사용 중)
    <Suspense fallback={null}>
      {/* 로그인하지 않았으면 로그인 모달을 띄운다 */}
      <Show when="signed-out">
        <LoginGate />
      </Show>

      {/* 로그인했으면 앱 화면을 보여 준다 */}
      <Show when="signed-in">
        <header className={styles.header}>
          <h1 className={styles.logo}>AI 뉴스 수집기</h1>
          <UserButton />
        </header>
        <main className={styles.main}>
          <p>뉴스 목록은 다음 단계에서 만듭니다.</p>
        </main>
      </Show>
    </Suspense>
  );
}
