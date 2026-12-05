import { Geist, Geist_Mono } from "next/font/google";
import { ClerkProvider, UserButton } from "@clerk/nextjs";
import { koKR } from "@clerk/localizations";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "AI 뉴스 수집기",
  description: "해외 AI 뉴스를 한국어로 번역·요약해 보여주는 개인용 앱",
};

export default function RootLayout({ children }) {
  return (
    // 로그인 화면을 한국어로 표시
    <ClerkProvider localization={koKR}>
      <html
        lang="ko"
        className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      >
        <body className="flex min-h-full flex-col bg-zinc-50 text-zinc-900">
          {/* 레이아웃은 항상 children을 렌더링해야 함 (로그인 확인은 페이지와 proxy에서 처리) */}
          <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/90 backdrop-blur">
            <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
              <span className="text-lg font-semibold tracking-tight">AI 뉴스 수집기</span>
              {/* 로그인하지 않은 상태에서는 아무것도 표시되지 않음 */}
              <UserButton />
            </div>
          </header>
          <main className="flex flex-1 flex-col">{children}</main>
        </body>
      </html>
    </ClerkProvider>
  );
}
