import AuthGate from "@/components/AuthGate";
import RedirectToDashboard from "@/components/RedirectToDashboard";

// 첫 화면: 로그인 전에는 로그인 모달을 띄우고, 로그인하면 대시보드로 이동
// 다른 경로는 proxy가 로그인 전 사용자를 이곳으로 보내므로, 로그인 확인은 여기서 함
export default function Home() {
  return (
    <AuthGate>
      <RedirectToDashboard />
    </AuthGate>
  );
}
