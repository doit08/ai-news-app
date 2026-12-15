"use client";

import { useState } from "react";
import buttonStyles from "./Button.module.css";
import formStyles from "./Form.module.css";
import styles from "./SearchForm.module.css";

// 검색어 최대 길이
const maxKeywordLength = 100;

// 키워드 검색 폼: '검색' 버튼을 누르거나 Enter 키를 누르면 onSearch를 호출한다
export default function SearchForm({ onSearch }) {
  const [inputValue, setInputValue] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    onSearch(inputValue.trim());
  }

  return (
    <form role="search" className={styles.form} onSubmit={handleSubmit}>
      <input
        type="search"
        className={formStyles.input}
        value={inputValue}
        maxLength={maxKeywordLength}
        placeholder="키워드로 뉴스 검색"
        aria-label="뉴스 검색어"
        onChange={(event) => setInputValue(event.target.value)}
      />
      <button type="submit" className={`${buttonStyles.primary} ${styles.submitButton}`}>
        검색
      </button>
    </form>
  );
}
