# UI 가이드 — AI 뉴스 수집기

AI 뉴스 수집기의 화면을 만들 때 따르는 UI 기준이다. 메인 화면은 뉴스를 카드로 보여 주는 대시보드(`/`)이고, 화면 목록과 기능 요구사항은 `PRD.md` 5장과 8장을 따른다.

디자인 방향은 **깔끔하고 읽기 편한 화면**이다.

- 밝은 회색 배경 위에 흰 카드를 올려 내용과 배경을 분리한다.
- 강조색은 인디고 하나만 쓰고, 나머지는 회색 계열로 맞춘다.
- 한국어 본문이 잘 읽히도록 글자 크기는 충분히 크게, 줄 간격은 넉넉하게 잡는다.
- 장식(그라데이션, 큰 그림자, 애니메이션)은 쓰지 않는다.

---

## 1. 스타일 작성 방식

스타일은 **일반 CSS와 CSS Modules**로 작성한다. Tailwind는 쓰지 않는다.

| 파일 | 역할 |
| --- | --- |
| `src/app/globals.css` | 디자인 토큰(CSS 변수), 기본 리셋, `body`·`a`·`button` 기본 스타일 |
| `src/components/*.module.css` | 컴포넌트별 스타일 (예: `NewsCard.module.css`) |
| `src/app/**/page.module.css` | 페이지 레이아웃 스타일 |

규칙:

- 색상, 간격, 모서리, 그림자는 값을 직접 쓰지 않고 2장의 CSS 변수를 쓴다.
- CSS Modules의 클래스 이름은 카멜 케이스로 짓는다(`styles.cardTitle`처럼 점 표기로 쓰기 위해).
- 상태(선택됨, 저장됨 등)는 별도 클래스로 만들어 붙인다. 예: `` className={`${styles.tab} ${isActive ? styles.tabActive : ""}`} ``
- `globals.css`에 남아 있는 create-next-app 기본 스타일(다크 모드 변수, `body`의 flex 등)은 이 가이드의 내용으로 바꾼다.
- 다크 모드는 `<html data-theme="dark">`일 때 `globals.css`의 색상 토큰만 바꾸는 방식이다. 컴포넌트에서 색을 직접 쓰지 말고 토큰을 쓴다.

---

## 2. 디자인 토큰 (`globals.css`)

```css
:root {
  /* 색상: 배경과 테두리 */
  --colorBg: #f8fafc;
  --colorSurface: #ffffff;
  --colorBorder: #e2e8f0;
  --colorBorderStrong: #cbd5e1;
  --colorMuted: #f1f5f9;

  /* 색상: 글자 */
  --colorText: #0f172a;
  --colorTextSub: #475569;
  --colorTextFaint: #64748b;

  /* 색상: 강조(인디고) */
  --colorPrimary: #4f46e5;
  --colorPrimaryHover: #4338ca;
  --colorPrimarySoft: #eef2ff;
  --colorPrimaryText: #4338ca;

  /* 색상: 상태 */
  --colorDanger: #dc2626;
  --colorDangerSoft: #fef2f2;
  --colorDangerBorder: #fecaca;
  --colorSuccess: #047857;
  --colorSuccessSoft: #ecfdf5;

  /* 간격 (4px 단위) */
  --space1: 4px;
  --space2: 8px;
  --space3: 12px;
  --space4: 16px;
  --space5: 20px;
  --space6: 24px;
  --space8: 32px;

  /* 모서리 */
  --radiusMd: 8px;   /* 버튼, 입력창 */
  --radiusLg: 12px;  /* 카드 */
  --radiusFull: 999px; /* 배지, 탭 */

  /* 그림자 */
  --shadowSm: 0 1px 2px rgba(15, 23, 42, 0.06);
  --shadowMd: 0 4px 12px rgba(15, 23, 42, 0.08);

  /* 글꼴 */
  --fontSans: var(--font-geist-sans), "Apple SD Gothic Neo", "Malgun Gothic", sans-serif;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  min-height: 100vh;
  background: var(--colorBg);
  color: var(--colorText);
  font-family: var(--fontSans);
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

a {
  color: inherit;
  text-decoration: none;
}

button {
  font: inherit;
  cursor: pointer;
}

/* 키보드 포커스 표시 */
a:focus-visible,
button:focus-visible,
input:focus-visible,
textarea:focus-visible {
  outline: 2px solid var(--colorPrimary);
  outline-offset: 2px;
}
```

### 2.1 글자 크기

| 요소 | 크기 / 굵기 / 줄 간격 |
| --- | --- |
| 앱 이름(헤더) | 18px / 700 |
| 페이지 제목 | 24px / 700 / `letter-spacing: -0.01em` |
| 카드 제목 | 18px / 700 / 1.45 / `letter-spacing: -0.01em` |
| 카드 출처, 날짜 | 13px / 출처 600, 날짜 400 |
| 카드 요약 | 15px / 400 / 1.7 |
| 카드 링크, 버튼 | 13px / 링크 600, 버튼 500 |
| 배지 | 12px / 500 |

- 한국어 문장이 단어 중간에서 끊기지 않도록 본문 영역에 `word-break: keep-all`을 준다.
- 카드 제목은 3줄, 요약은 5줄까지만 보여 준다(4.5의 `lineClamp` 참고).

---

## 3. 레이아웃

```
┌──────────────────────────────────────────────────────┐
│ AI 뉴스 수집기                  카테고리 관리   (프로필) │  ← 헤더
├──────────────────────────────────────────────────────┤
│ 오늘의 AI 뉴스                        [ 뉴스 가져오기 ] │  ← 페이지 제목 + 주요 버튼
│ [전체] [LLM/모델] [연구] … [미분류] [+ 카테고리 추가]   │  ← 카테고리 탭
│ ┌────────┐ ┌────────┐ ┌────────┐                      │
│ │  카드  │ │  카드  │ │  카드  │                      │  ← 뉴스 카드 그리드
│ └────────┘ └────────┘ └────────┘                      │
└──────────────────────────────────────────────────────┘
```

```css
/* page.module.css */
.container {
  max-width: 1152px;
  margin: 0 auto;
  padding: var(--space8) var(--space4);
  display: flex;
  flex-direction: column;
  gap: var(--space6);
}

@media (min-width: 640px) {
  .container {
    padding-left: var(--space6);
    padding-right: var(--space6);
  }
}
```

---

## 4. 컴포넌트

### 4.1 헤더 (`Header.module.css`)

화면 위에 고정하고, 앱 이름과 '카테고리 관리' 링크, Clerk의 `<UserButton />`을 둔다.

```jsx
<header className={styles.header}>
  <div className={styles.inner}>
    <Link href="/" className={styles.logo}>AI 뉴스 수집기</Link>
    <nav className={styles.nav}>
      <Link href="/categories" className={styles.navLink}>카테고리 관리</Link>
      <UserButton />
    </nav>
  </div>
</header>
```

```css
.header {
  position: sticky;
  top: 0;
  z-index: 10;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--colorBorder);
}

.inner {
  max-width: 1152px;
  height: 56px;
  margin: 0 auto;
  padding: 0 var(--space4);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  font-size: 18px;
  font-weight: 700;
}

.nav {
  display: flex;
  align-items: center;
  gap: var(--space4);
  font-size: 14px;
}

.navLink {
  color: var(--colorTextSub);
}

.navLink:hover {
  color: var(--colorText);
}
```

### 4.2 페이지 제목과 '뉴스 가져오기' 버튼

```jsx
<div className={styles.pageHead}>
  <div>
    <h1 className={styles.pageTitle}>오늘의 AI 뉴스</h1>
    <p className={styles.pageDesc}>해외 AI 뉴스를 한국어로 요약해 모았습니다.</p>
  </div>
  <button className={buttonStyles.primary} disabled={isFetching}>
    {isFetching ? "가져오는 중…" : "뉴스 가져오기"}
  </button>
</div>
```

```css
.pageHead {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space4);
}

.pageTitle {
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.pageDesc {
  margin-top: var(--space1);
  font-size: 14px;
  color: var(--colorTextFaint);
}
```

- 가져오는 동안에는 버튼을 `disabled`로 바꾸고 글자를 '가져오는 중…'으로 바꾼다.
- 끝나면 결과를 한 줄 알림으로 보여 준다. 예: '새 뉴스 7개를 가져왔습니다.'

### 4.3 카테고리 탭 (`CategoryTabs.module.css`)

뉴스 카드 목록 바로 위에 둔다. 순서는 **전체 → 등록된 카테고리 → 미분류 → '+ 카테고리 추가' 버튼**이다.

```jsx
<div className={styles.tabs}>
  {tabs.map((tab) => (
    <button
      key={tab.id}
      className={`${styles.tab} ${tab.id === activeId ? styles.tabActive : ""}`}
      aria-pressed={tab.id === activeId}
      onClick={() => onSelect(tab.id)}
    >
      {tab.name}
    </button>
  ))}
  {/* 맨 끝: 카테고리 추가 버튼 */}
  <Link href="/categories" className={styles.addTab}>+ 카테고리 추가</Link>
</div>
```

```css
.tabs {
  display: flex;
  gap: var(--space2);
  overflow-x: auto;
  scrollbar-width: none;
}

@media (min-width: 768px) {
  .tabs {
    flex-wrap: wrap;
    overflow-x: visible;
  }
}

.tab,
.addTab {
  flex-shrink: 0;
  padding: 6px var(--space4);
  border-radius: var(--radiusFull);
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
}

.tab {
  background: var(--colorSurface);
  border: 1px solid var(--colorBorder);
  color: var(--colorTextSub);
}

.tab:hover {
  border-color: var(--colorBorderStrong);
  color: var(--colorText);
}

/* 선택된 탭 */
.tabActive,
.tabActive:hover {
  background: var(--colorPrimary);
  border-color: var(--colorPrimary);
  color: #ffffff;
}

/* 카테고리 추가: 점선 테두리로 일반 탭과 구분 */
.addTab {
  border: 1px dashed var(--colorBorderStrong);
  color: var(--colorTextFaint);
}

.addTab:hover {
  border-color: var(--colorPrimary);
  color: var(--colorPrimary);
}
```

- 768px 이상에서는 탭이 넘치면 줄바꿈하고, 그보다 좁으면 스크롤 막대를 숨긴 채 가로로 스크롤한다.
- '+ 카테고리 추가'를 누르면 카테고리 관리 화면(`/categories`)으로 이동한다.
- 탭 이름 옆에 뉴스 개수를 붙일 때는 `margin-left: 4px; font-size: 12px; opacity: 0.7;`로 작게 쓴다. 예: `LLM/모델 12`

### 4.4 뉴스 카드 그리드

```css
.grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space5);
}

@media (min-width: 640px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
```

- 모바일 1열, 640px 이상 2열, 1024px 이상 3열.
- 최신 뉴스가 먼저 오도록 발행일 내림차순으로 정렬한다.

### 4.5 뉴스 카드 (`NewsCard.module.css`)

카드 구성(PRD 5.3): 카테고리, 한국어 제목, 출처와 발행일, 요약, 원문 링크, 'notion 저장' 버튼, 삭제(X) 버튼.

```jsx
<article className={styles.card}>
  <div className={styles.badges}>
    <span
      className={article.categoryName ? styles.categoryBadge : styles.uncategorizedBadge}
    >
      {article.categoryName ?? "미분류"}
    </span>
  </div>

  <NewsDeleteButton articleId={article.id} title={article.titleKo} />

  <h2 className={styles.title}>{article.titleKo}</h2>

  {/* 출처 정보: 매체 이름 + 발행일 */}
  <div className={styles.byline}>
    <span className={styles.source}>{article.source}</span>
    <time className={styles.date}>
      {formattedDate}
    </time>
  </div>

  <p className={styles.summary}>{article.summary}</p>

  {/* 아랫줄: 동작 버튼 (카드 맨 아래에 붙인다) */}
  <div className={styles.footer}>
    <div className={styles.actions}>
      {/* 클릭 영역이 카드 전체로 넓어진다 (NewsCard.module.css의 .link::after) */}
      <a
        href={article.originalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.link}
        aria-label={`원문 보기: ${article.titleKo} (새 탭)`}
      >
        원문 보기
        <span className={styles.linkIcon} aria-hidden="true">
          ↗
        </span>
      </a>
      <button className={styles.notionButton}>notion 저장</button>
    </div>
  </div>
</article>
```

```css
.card {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: var(--space6);
  background: var(--colorSurface);
  border: 1px solid var(--colorBorder);
  border-radius: var(--radiusLg);
  box-shadow: var(--shadowSm);
  transition: border-color 0.2s ease-out, box-shadow 0.2s ease-out;
}

/* 카테고리 배지: 카드에서 유일한 배지로 두어 먼저 눈에 띄게 한다 */
.badges {
  display: flex;
  /* 오른쪽 위 삭제 버튼과 겹치지 않게 비운다 */
  padding-right: var(--space6);
  font-size: 12px;
  font-weight: 500;
}

.categoryBadge,
.uncategorizedBadge {
  padding: 2px 10px;
  border-radius: var(--radiusFull);
}

.categoryBadge {
  background: var(--colorPrimarySoft);
  color: var(--colorPrimaryText);
}

.uncategorizedBadge {
  background: var(--colorMuted);
  color: var(--colorTextSub);
}

/* 삭제 버튼: 카드 오른쪽 위 모서리 (카드 전체를 덮는 원문 링크보다 위에 둔다) */
.deleteButton {
  position: absolute;
  top: var(--space5);
  right: var(--space4);
  z-index: 1;
  width: 28px;
  height: 28px;
  background: transparent;
  border: none;
  border-radius: var(--radiusMd);
  font-size: 14px;
  line-height: 1;
  color: var(--colorTextFaint);
  transition: background-color 0.2s ease-out, color 0.2s ease-out;
}

.deleteButton:hover {
  background: var(--colorDangerSoft);
  color: var(--colorDanger);
}

.deleteButton:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.deleteError {
  margin-top: var(--space2);
  font-size: 12px;
  color: var(--colorDanger);
}

/* 여러 줄 말줄임 공통 */
.title,
.summary {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: keep-all;
  overflow-wrap: anywhere;
}

.title {
  margin-top: var(--space3);
  font-size: 18px;
  font-weight: 700;
  line-height: 1.45;
  letter-spacing: -0.01em;
  transition: color 0.2s ease-out;
  -webkit-line-clamp: 3;
  line-clamp: 3;
}

/* 출처 정보: 매체 이름을 날짜보다 진하게 */
.byline {
  margin-top: var(--space2);
  display: flex;
  flex-wrap: wrap;
  column-gap: var(--space2);
  font-size: 13px;
}

.source {
  font-weight: 600;
  color: var(--colorText);
}

.date {
  color: var(--colorTextFaint);
  font-variant-numeric: tabular-nums;
}

.summary {
  margin-top: var(--space3);
  font-size: 15px;
  line-height: 1.7;
  color: var(--colorTextSub);
  -webkit-line-clamp: 5;
  line-clamp: 5;
}

/* 아랫줄을 카드 맨 아래에 붙인다 (padding-top은 요약과 구분선 사이 간격) */
.footer {
  margin-top: auto;
  padding-top: var(--space5);
}

.actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space3);
  padding-top: var(--space4);
  border-top: 1px solid var(--colorBorder);
}

.link {
  font-size: 13px;
  font-weight: 600;
  color: var(--colorPrimary);
}

/* 원문 링크의 클릭 영역을 카드 전체로 넓힌다 */
.link::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: var(--radiusLg);
}

.linkIcon {
  display: inline-block;
  margin-left: var(--space1);
  transition: transform 0.2s ease-out;
}

.notionButton {
  position: relative;
  z-index: 1;
  padding: 6px var(--space3);
  background: var(--colorSurface);
  border: 1px solid var(--colorBorderStrong);
  border-radius: var(--radiusMd);
  font-size: 13px;
  font-weight: 500;
  color: var(--colorTextSub);
  transition: background-color 0.2s ease-out, color 0.2s ease-out;
}

.notionButton:hover {
  background: var(--colorMuted);
  color: var(--colorText);
}

.notionButton:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

/* 저장 완료는 읽어야 하는 정보이므로 비활성 상태여도 흐리게 하지 않는다 */
.notionSaved,
.notionSaved:hover,
.notionSaved:disabled {
  background: var(--colorSuccessSoft);
  border-color: transparent;
  color: var(--colorSuccess);
  opacity: 1;
}

.notionFailed,
.notionFailed:hover {
  border-color: var(--colorDangerBorder);
  color: var(--colorDanger);
}

/* 카드 hover: 누르면 원문이 열린다는 것을 알린다.
   다른 동작을 하는 버튼 위에 있을 때는 반응하지 않는다 */
@media (hover: hover) {
  .card:hover:not(:has(button:hover)) {
    border-color: var(--colorPrimary);
    box-shadow: var(--shadowMd);
  }

  .card:hover:not(:has(button:hover)) .title {
    color: var(--colorPrimaryText);
  }

  .card:hover:not(:has(button:hover)) .linkIcon {
    transform: translate(2px, -2px);
  }
}

/* 움직임 줄이기 설정을 켠 사용자에게는 전환 효과를 쓰지 않는다 */
@media (prefers-reduced-motion: reduce) {
  .card,
  .title,
  .linkIcon,
  .deleteButton,
  .notionButton {
    transition: none;
  }

  .card:hover:not(:has(button:hover)) .linkIcon {
    transform: none;
  }
}
```

- 카테고리가 없으면(미분류) `uncategorizedBadge`를 쓰고 '미분류'라고 쓴다.
- 발행일은 `YYYY.MM.DD` 형식으로 보여 준다.
- 카드 전체를 누르면 원문이 새 탭으로 열린다. 원문 링크의 `::after`를 카드 크기로 넓혀 만들고, 삭제·notion 버튼은 `z-index: 1`로 그 위에 둔다.
- hover하면 테두리·제목 색과 화살표가 함께 바뀐다. 버튼 위에 있을 때는 카드가 반응하지 않는다.
- 'notion 저장' 버튼 상태:
  - 저장 중: `disabled`와 함께 '저장 중…'
  - 저장 완료: `notionSaved` 클래스를 더하고 '저장됨 ✓'
  - 실패: `notionFailed` 클래스를 더하고 '다시 시도'
- 삭제(X) 버튼은 카드 오른쪽 위에 두고, 누르면 확인을 받은 뒤 삭제한다. 처리하는 동안 `disabled`로 바꾸고, 실패하면 배지 아래에 `deleteError`로 이유를 보여 준다.

### 4.6 키워드 검색 (`SearchForm.module.css`)

카테고리 탭 위에 별도 줄로 둔다. 공통 `Form.module.css`의 `.input`과 `Button.module.css`의 `.primary`를 쓰고, 폼의 최대 폭은 480px로 한다. 검색하면 탭 아래에 `'키워드' 검색 결과 N개`를 14px 보조 글자색으로 보여 준다.

---

### 4.7 푸터 (`Footer.module.css`)

대시보드와 카테고리 관리 화면 맨 아래에 둔다. 'Copyright 2027 AI 뉴스 수집기.'와 'Powered by Claude.'를 화면 가운데에 나란히 보여 준다.

- 흰 배경(`--colorSurface`) + 위쪽 테두리 1px(`--colorBorder`), 글자 13px `--colorTextFaint`
- 안쪽 최대 너비와 좌우 여백은 헤더와 같다(1152px, `--space4`)
- 내용이 짧아도 화면 맨 아래에 붙도록 `body`를 세로 flex로 쌓고 푸터에 `margin-top: auto`를 준다. 이 때문에 페이지 `.container`에는 `width: 100%`가 필요하다.
- 640px 미만에서는 두 문장을 세로로 쌓는다(가운데 정렬 유지).

## 5. 상태 화면

| 상태 | 표시 방법 |
| --- | --- |
| 불러오는 중 | 뉴스 목록: 실제 카드 모양 스켈레톤 6개 (아래 `.skeletonCard`). 그 밖의 화면: 아래 `.skeleton` 막대 |
| 뉴스 없음 | 가운데 정렬 안내 문구 + '뉴스 가져오기' 버튼 |
| 선택한 카테고리에 뉴스 없음 | '이 카테고리에는 아직 뉴스가 없습니다.' |
| 검색 결과 없음 | '검색 결과가 없습니다. 다른 키워드로 검색해 보세요.' |
| 오류 | 아래 `.errorBox` |

```css
.skeleton {
  height: 192px;
  border-radius: var(--radiusLg);
  background: var(--colorBorder);
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  50% {
    opacity: 0.5;
  }
}

/* 뉴스 카드 스켈레톤: 카드(4.5)와 같은 틀에 회색 막대(.skeletonBar)를 넣는다.
   배지(72×22px) → 제목 2줄(18px, 둘째 줄 60%) → 출처(140×12px)
   → 요약 5줄(12px, 마지막 줄 60%) → 맨 아래 링크(80×12px)와 버튼(88×32px) 자리.
   막대는 pulse로 깜빡이고, prefers-reduced-motion이면 멈춘다. */
.skeletonCard {
  display: flex;
  flex-direction: column;
  min-height: 360px;
  padding: var(--space6);
  background: var(--colorSurface);
  border: 1px solid var(--colorBorder);
  border-radius: var(--radiusLg);
  box-shadow: var(--shadowSm);
}

.skeletonBar {
  border-radius: var(--radiusFull);
  background: var(--colorBorder);
  animation: pulse 1.5s ease-in-out infinite;
}

.empty {
  padding: 64px var(--space4);
  text-align: center;
  background: var(--colorSurface);
  border: 1px dashed var(--colorBorderStrong);
  border-radius: var(--radiusLg);
  color: var(--colorTextSub);
}

.errorBox {
  padding: var(--space4);
  background: var(--colorDangerSoft);
  border: 1px solid var(--colorDangerBorder);
  border-radius: var(--radiusMd);
  font-size: 14px;
  color: var(--colorDanger);
}
```

빈 상태 문구: '아직 수집한 뉴스가 없습니다.' / ''뉴스 가져오기'를 눌러 최신 AI 뉴스를 모아 보세요.'

---

## 6. 카테고리 관리 화면 (`/categories`)

메인 화면과 같은 헤더를 쓰고, 컨테이너 폭은 `max-width: 768px`로 좁힌다.

- 위쪽: 카테고리 추가 폼(이름, 설명 입력 + '추가' 버튼)
- 아래쪽: 카테고리 목록. 행마다 이름, 설명, '수정'·'삭제' 버튼
- 삭제 전에 '이 카테고리의 뉴스는 미분류로 옮겨집니다.'라고 확인을 받는다.

### 6.1 입력창과 버튼 (`Button.module.css`, `Form.module.css`)

여러 화면에서 쓰므로 공통 모듈로 만든다.

```css
/* Form.module.css */
.input {
  width: 100%;
  padding: var(--space2) var(--space3);
  background: var(--colorSurface);
  border: 1px solid var(--colorBorderStrong);
  border-radius: var(--radiusMd);
  font: inherit;
  font-size: 14px;
}

.input::placeholder {
  color: var(--colorTextFaint);
}

.input:focus {
  outline: none;
  border-color: var(--colorPrimary);
  box-shadow: 0 0 0 3px var(--colorPrimarySoft);
}
```

```css
/* Button.module.css */
.primary,
.secondary,
.danger {
  padding: var(--space2) var(--space4);
  border-radius: var(--radiusMd);
  font-size: 14px;
  font-weight: 600;
  border: 1px solid transparent;
}

/* 주요 버튼 */
.primary {
  background: var(--colorPrimary);
  color: #ffffff;
}

.primary:hover {
  background: var(--colorPrimaryHover);
}

/* 보조 버튼 */
.secondary {
  background: var(--colorSurface);
  border-color: var(--colorBorder);
  color: var(--colorText);
  font-weight: 500;
}

.secondary:hover {
  background: var(--colorBg);
}

/* 위험 버튼 (삭제) */
.danger {
  background: transparent;
  color: var(--colorDanger);
  font-weight: 500;
}

.danger:hover {
  background: var(--colorDangerSoft);
}

.primary:disabled,
.secondary:disabled,
.danger:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}
```

---

## 7. 접근성

- 클릭할 수 있는 요소는 `<button>` 또는 `<a>`(`Link`)를 쓴다(`div`에 onClick 금지).
- 키보드 포커스 표시는 `globals.css`의 `:focus-visible` 규칙을 지우지 않는다.
- 선택된 카테고리 탭에는 `aria-pressed="true"`를 단다.
- 새 탭으로 열리는 원문 링크에는 `rel="noopener noreferrer"`를 붙인다.
