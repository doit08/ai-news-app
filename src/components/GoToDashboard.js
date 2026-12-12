"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// 첫 화면의 로그인 모달에서 로그인을 마치면 뉴스 목록으로 이동한다
export default function GoToDashboard() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard");
  }, [router]);

  return null;
}
