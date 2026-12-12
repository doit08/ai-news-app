"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Header.module.css";

// 헤더 메뉴: 지금 보고 있는 화면의 링크를 굵게 표시한다
const links = [
  { href: "/dashboard", label: "뉴스 목록" },
  { href: "/categories", label: "카테고리 관리" },
];

export default function NavLinks() {
  const pathname = usePathname();

  return links.map((link) => {
    const isActive = pathname === link.href;
    return (
      <Link
        key={link.href}
        href={link.href}
        className={`${styles.navLink} ${isActive ? styles.navLinkActive : ""}`}
        aria-current={isActive ? "page" : undefined}
      >
        {link.label}
      </Link>
    );
  });
}
