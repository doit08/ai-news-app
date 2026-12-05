"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// 로그인한 사용자를 대시보드로 보내는 컴포넌트
export default function RedirectToDashboard() {
  const router = useRouter();

  useEffect(() => {
    // 뒤로가기 시 첫 화면으로 돌아오지 않도록 replace 사용
    router.replace("/dashboard");
  }, [router]);

  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <p className="text-sm text-zinc-500">대시보드로 이동하는 중...</p>
    </div>
  );
}
