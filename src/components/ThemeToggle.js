"use client";

import styles from "./ThemeToggle.module.css";

// 다크/라이트 모드 전환 버튼: 누를 때마다 전환하고 선택을 localStorage에 저장한다
// 현재 테마는 <html data-theme>가 기준이고, 아이콘은 CSS가 테마에 맞게 보여 준다
export default function ThemeToggle() {
  function handleToggle() {
    const root = document.documentElement;
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = nextTheme;
    try {
      localStorage.setItem("theme", nextTheme);
    } catch {
      // 저장이 막힌 환경에서는 이번 방문에만 적용한다
    }
  }

  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={handleToggle}
      aria-label="다크/라이트 모드 전환"
      title="다크/라이트 모드 전환"
    >
      <span className={styles.iconMoon}>🌙</span>
      <span className={styles.iconSun}>☀️</span>
    </button>
  );
}
