"use client";

import { useState } from "react";
import buttonStyles from "./Button.module.css";
import formStyles from "./Form.module.css";
import styles from "./CategoryManager.module.css";

// 이름·설명 최대 길이 (API의 검사 기준과 같게 맞춘다)
const maxNameLength = 30;
const maxDescriptionLength = 200;

// API를 호출하고, 실패하면 서버가 보낸 안내 문구로 오류를 던진다
async function requestJson(url, options, fallbackMessage) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json" },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? fallbackMessage);
  return data;
}

// 카테고리 관리: 위쪽 추가 폼 + 아래쪽 목록(수정·삭제)
export default function CategoryManager({ initialCategories }) {
  const [categoryList, setCategoryList] = useState(initialCategories);
  // 결과 알림: { type: "success" | "error", text }
  const [notice, setNotice] = useState(null);

  // 추가 폼 상태
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  // 수정 중인 행 상태 (한 번에 한 행만 수정한다)
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  // 저장·삭제 요청이 진행 중인 행의 id
  const [busyId, setBusyId] = useState(null);

  async function handleAdd(event) {
    event.preventDefault();
    setIsAdding(true);
    setNotice(null);
    try {
      const data = await requestJson(
        "/api/categories",
        { method: "POST", body: JSON.stringify({ name: newName, description: newDescription }) },
        "카테고리를 추가하지 못했습니다."
      );
      setCategoryList((list) => [...list, { ...data.category, articleCount: 0 }]);
      setNewName("");
      setNewDescription("");
      setNotice({ type: "success", text: `'${data.category.name}' 카테고리를 추가했습니다.` });
    } catch (error) {
      setNotice({ type: "error", text: error.message });
    } finally {
      setIsAdding(false);
    }
  }

  function startEdit(category) {
    setEditingId(category.id);
    setEditName(category.name);
    setEditDescription(category.description ?? "");
    setNotice(null);
  }

  function cancelEdit() {
    setEditingId(null);
  }

  async function handleSave(event, categoryId) {
    event.preventDefault();
    setBusyId(categoryId);
    setNotice(null);
    try {
      const data = await requestJson(
        `/api/categories/${categoryId}`,
        { method: "PATCH", body: JSON.stringify({ name: editName, description: editDescription }) },
        "카테고리를 수정하지 못했습니다."
      );
      setCategoryList((list) =>
        list.map((category) => (category.id === categoryId ? { ...category, ...data.category } : category))
      );
      setEditingId(null);
      setNotice({ type: "success", text: `'${data.category.name}' 카테고리를 수정했습니다.` });
    } catch (error) {
      setNotice({ type: "error", text: error.message });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(category) {
    const countText = category.articleCount > 0 ? ` 뉴스 ${category.articleCount}개` : "";
    const isConfirmed = window.confirm(
      `'${category.name}' 카테고리를 삭제할까요?\n이 카테고리의${countText} 뉴스는 미분류로 옮겨집니다.`
    );
    if (!isConfirmed) return;

    setBusyId(category.id);
    setNotice(null);
    try {
      await requestJson(`/api/categories/${category.id}`, { method: "DELETE" }, "카테고리를 삭제하지 못했습니다.");
      setCategoryList((list) => list.filter((item) => item.id !== category.id));
      if (editingId === category.id) setEditingId(null);
      setNotice({ type: "success", text: `'${category.name}' 카테고리를 삭제했습니다.` });
    } catch (error) {
      setNotice({ type: "error", text: error.message });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className={styles.wrapper}>
      {/* 카테고리 추가 폼 */}
      <form className={styles.card} onSubmit={handleAdd}>
        <h2 className={styles.sectionTitle}>카테고리 추가</h2>
        <div className={styles.fields}>
          <div>
            <label htmlFor="newName" className={formStyles.label}>
              이름
            </label>
            <input
              id="newName"
              className={formStyles.input}
              value={newName}
              maxLength={maxNameLength}
              placeholder="예: 로보틱스"
              required
              onChange={(event) => setNewName(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="newDescription" className={formStyles.label}>
              설명 (Claude가 분류할 때 참고합니다)
            </label>
            <input
              id="newDescription"
              className={formStyles.input}
              value={newDescription}
              maxLength={maxDescriptionLength}
              placeholder="예: 로봇, 자율주행, 하드웨어와 결합한 AI"
              onChange={(event) => setNewDescription(event.target.value)}
            />
          </div>
        </div>
        <div className={styles.formActions}>
          <button type="submit" className={buttonStyles.primary} disabled={isAdding || !newName.trim()}>
            {isAdding ? "추가하는 중…" : "추가"}
          </button>
        </div>
      </form>

      {/* 화면 읽기 프로그램이 결과를 읽어 주도록 role="status"를 단다 */}
      <p role="status" className={`${styles.notice} ${notice?.type === "error" ? styles.noticeError : ""}`}>
        {notice?.text}
      </p>

      {/* 카테고리 목록 */}
      <section className={styles.card}>
        <h2 className={styles.sectionTitle}>
          카테고리 목록 <span className={styles.count}>{categoryList.length}</span>
        </h2>

        {categoryList.length === 0 ? (
          <p className={styles.empty}>등록된 카테고리가 없습니다. 위에서 카테고리를 추가해 주세요.</p>
        ) : (
          <ul className={styles.list}>
            {categoryList.map((category) => {
              const isBusy = busyId === category.id;

              if (editingId === category.id) {
                return (
                  <li key={category.id} className={styles.row}>
                    <form className={styles.editForm} onSubmit={(event) => handleSave(event, category.id)}>
                      <label htmlFor={`editName${category.id}`} className={formStyles.label}>
                        이름
                      </label>
                      <input
                        id={`editName${category.id}`}
                        className={formStyles.input}
                        value={editName}
                        maxLength={maxNameLength}
                        required
                        autoFocus
                        onChange={(event) => setEditName(event.target.value)}
                      />
                      <label htmlFor={`editDescription${category.id}`} className={formStyles.label}>
                        설명
                      </label>
                      <input
                        id={`editDescription${category.id}`}
                        className={formStyles.input}
                        value={editDescription}
                        maxLength={maxDescriptionLength}
                        onChange={(event) => setEditDescription(event.target.value)}
                      />
                      <div className={styles.rowActions}>
                        <button type="button" className={buttonStyles.secondary} disabled={isBusy} onClick={cancelEdit}>
                          취소
                        </button>
                        <button type="submit" className={buttonStyles.primary} disabled={isBusy || !editName.trim()}>
                          {isBusy ? "저장하는 중…" : "저장"}
                        </button>
                      </div>
                    </form>
                  </li>
                );
              }

              return (
                <li key={category.id} className={styles.row}>
                  <div className={styles.rowText}>
                    <p className={styles.name}>
                      {category.name}
                      <span className={styles.articleCount}>뉴스 {category.articleCount}개</span>
                    </p>
                    <p className={styles.description}>{category.description || "설명 없음"}</p>
                  </div>
                  <div className={styles.rowActions}>
                    <button
                      type="button"
                      className={buttonStyles.secondary}
                      disabled={isBusy}
                      onClick={() => startEdit(category)}
                    >
                      수정
                    </button>
                    <button
                      type="button"
                      className={buttonStyles.danger}
                      disabled={isBusy}
                      onClick={() => handleDelete(category)}
                    >
                      {isBusy ? "삭제하는 중…" : "삭제"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
