import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// 로그인 없이 열 수 있는 경로 (첫 화면에서 로그인 모달을 띄움)
const isPublicRoute = createRouteMatcher(["/"]);
const isApiRoute = createRouteMatcher(["/api(.*)", "/trpc(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (isPublicRoute(req)) return;

  const { userId } = await auth();
  if (userId) return;

  // 로그인하지 않은 API 요청은 401로 거절
  if (isApiRoute(req)) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  // 로그인하지 않은 화면 요청은 첫 화면으로 보내 로그인 모달을 띄움
  return NextResponse.redirect(new URL("/", req.url));
});

export const config = {
  matcher: [
    // Next.js 내부 파일과 정적 파일은 제외
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // API 경로는 항상 실행
    "/(api|trpc)(.*)",
  ],
};
