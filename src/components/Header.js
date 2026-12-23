import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import NavLinks from "./NavLinks";
import ThemeToggle from "./ThemeToggle";
import styles from "./Header.module.css";

// 모든 화면 위에 고정되는 헤더: 앱 이름, 메뉴(뉴스 목록·카테고리 관리), 다크 모드 버튼, 프로필 버튼
export default function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        {/* 앱 이름을 누르면 뉴스 목록으로 돌아간다 */}
        <Link href="/dashboard" className={styles.logo}>
          AI 뉴스 수집기
        </Link>
        <nav className={styles.nav}>
          <NavLinks />
          <ThemeToggle />
          <UserButton />
        </nav>
      </div>
    </header>
  );
}
