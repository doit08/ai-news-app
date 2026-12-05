import AuthGate from "@/components/AuthGate";

// 메인 화면 (뉴스 카드 목록은 이후 단계에서 구현)
// 다른 경로는 proxy가 로그인 전 사용자를 이곳으로 보내므로, 로그인 확인은 여기서 함
export default function Home() {
  return (
    <AuthGate>
      <div className="flex flex-1 items-center justify-center p-6">
        <p className="text-zinc-600">로그인되었습니다. 뉴스 기능은 곧 추가됩니다.</p>
      </div>
    </AuthGate>
  );
}
