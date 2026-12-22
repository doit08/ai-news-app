import styles from "./Footer.module.css";

// 모든 화면 아래쪽에 붙는 푸터
export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p className={styles.copyright}>Copyright 2027 AI 뉴스 수집기.</p>
        <p className={styles.powered}>Powered by Claude.</p>
      </div>
    </footer>
  );
}
