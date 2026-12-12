import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import styles from "./Header.module.css";

// 모든 화면 위에 고정되는 헤더: 앱 이름, 카테고리 관리 링크, 프로필 버튼
export default function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.logo}>
          AI 뉴스 수집기
        </Link>
        <nav className={styles.nav}>
          <Link href="/categories" className={styles.navLink}>
            카테고리 관리
          </Link>
          <UserButton />
        </nav>
      </div>
    </header>
  );
}
