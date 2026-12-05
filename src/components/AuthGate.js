"use client";

import { useEffect } from "react";
import { Show, SignInButton, useAuth, useClerk } from "@clerk/nextjs";

// 로그인한 사용자에게만 children을 보여주고, 아니면 로그인 모달을 띄우는 컴포넌트
export default function AuthGate({ children }) {
  return (
    <Show when="signed-in" fallback={<SignInScreen />}>
      {children}
    </Show>
  );
}

// 로그인 전 화면: 접속하자마자 로그인 모달을 자동으로 열어 줌
function SignInScreen() {
  const { isLoaded, isSignedIn } = useAuth();
  const clerk = useClerk();

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      clerk.openSignIn();
    }
  }, [isLoaded, isSignedIn, clerk]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 bg-zinc-50 px-6 text-center">
      <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">
        AI 뉴스 수집기
      </h1>
      <p className="text-zinc-600">로그인 후 이용할 수 있습니다.</p>
      <SignInButton mode="modal">
        <button className="rounded-full bg-zinc-900 px-6 py-3 font-medium text-white transition-colors hover:bg-zinc-700">
          로그인
        </button>
      </SignInButton>
    </div>
  );
}
