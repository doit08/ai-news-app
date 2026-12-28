import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";

// 로그인 없이 열 수 있는 경로 (첫 화면에서 로그인 모달을 띄운다)
const isPublicRoute = createRouteMatcher(["/"]);
const isApiRoute = createRouteMatcher(["/api(.*)", "/trpc(.*)"]);

export default clerkMiddleware(async (auth, request) => {
  const { userId } = await auth();

  if (isPublicRoute(request)) {
    // 로그인한 사용자가 첫 화면에 오면 뉴스 목록으로 보낸다
    if (userId) return NextResponse.redirect(new URL("/dashboard", request.url));
    return;
  }

  if (userId) {
    // 조회(GET)를 제외한 API 요청(뉴스 가져오기, 삭제, 노션 저장 등)은 관리자만 허용한다
    const isReadMethod = ["GET", "HEAD", "OPTIONS"].includes(request.method);
    if (isApiRoute(request) && !isReadMethod && !(await isAdmin(userId))) {
      return NextResponse.json({ error: "관리자만 사용할 수 있습니다." }, { status: 403 });
    }
    return;
  }

  // 로그인하지 않은 API 요청은 401로 막는다
  if (isApiRoute(request)) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  // 로그인하지 않은 페이지 요청은 로그인 모달이 있는 첫 화면으로 보낸다
  return NextResponse.redirect(new URL("/", request.url));
});

export const config = {
  matcher: [
    // Next.js 내부 파일과 정적 파일은 건너뛴다
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // API 라우트는 항상 실행한다
    "/(api|trpc)(.*)",
  ],
};
