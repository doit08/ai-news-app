import { Suspense } from "react";
import { Show } from "@clerk/nextjs";
import LoginGate from "@/components/LoginGate";
import GoToDashboard from "@/components/GoToDashboard";

// 첫 화면: 로그인 전에는 로그인 모달, 로그인하면 뉴스 목록(/dashboard)으로 보낸다
// (이미 로그인한 상태로 들어오면 proxy.js가 먼저 /dashboard로 보낸다)
export default function Home() {
  return (
    // 로그인 상태는 요청마다 달라서 Suspense 안에서 읽는다 (cacheComponents 사용 중)
    <Suspense fallback={null}>
      <Show when="signed-out">
        <LoginGate />
      </Show>
      <Show when="signed-in">
        <GoToDashboard />
      </Show>
    </Suspense>
  );
}
