# AI 뉴스 수집기 UI 가이드

이 문서는 'AI 뉴스 수집기'의 화면 디자인 규칙을 정리한다. 모든 스타일은 **Tailwind CSS v4 유틸리티 클래스**로 작성하며, 별도 CSS 파일이나 인라인 스타일은 쓰지 않는다. 기능 요구사항은 `PRD.md`를 따른다.

## 1. 디자인 원칙

- **읽기 우선**: 이 앱의 핵심은 번역·요약된 글을 읽는 것이다. 장식보다 글자 크기, 줄 간격, 여백을 먼저 챙긴다.
- **차분한 무채색 + 강조색 하나**: 배경과 글자는 `zinc` 계열, 사용자가 눌러야 할 주요 동작에만 `blue` 계열을 쓴다.
- **일관성**: 같은 역할의 요소는 항상 같은 클래스 조합을 쓴다. 아래 "컴포넌트" 절의 클래스를 그대로 가져다 쓴다.
- **상태가 눈에 보이게**: 저장됨, 불러오는 중, 오류 같은 상태는 글자와 색으로 함께 표시한다(색만으로 구분하지 않는다).

## 2. 디자인 토큰

### 2.1 색상

| 역할 | 클래스 | 용도 |
|---|---|---|
| 페이지 배경 | `bg-zinc-50` | 전체 화면 배경 |
| 표면(카드, 헤더) | `bg-white` | 카드, 헤더, 모달 |
| 테두리 | `border-zinc-200` | 카드, 구분선, 보조 버튼 |
| 본문 글자 | `text-zinc-900` | 제목, 본문 |
| 보조 글자 | `text-zinc-600` | 요약 본문 |
| 흐린 글자 | `text-zinc-500` | 출처, 날짜, 안내 문구 |
| 강조(주요 동작) | `bg-blue-600` / `hover:bg-blue-700` / `text-blue-600` | 뉴스 가져오기, 저장하기, 원문보기 링크 |
| 완료 상태 | `bg-emerald-50` / `text-emerald-700` | 저장됨, Notion 저장됨 |
| 오류 | `bg-red-50` / `text-red-700` / `border-red-200` | 오류 메시지 |

### 2.2 글꼴과 글자 크기

- 기본 글꼴은 한글이 잘 보이는 시스템 글꼴을 우선한다. Geist는 한글 글리프가 없으므로 한글은 시스템 글꼴로 대체된다.
  - 권장 글꼴 순서: `Pretendard`(설치 시), `-apple-system`, `"Apple SD Gothic Neo"`, `"Malgun Gothic"`, `sans-serif`
- 본문 줄 간격은 `leading-relaxed`(1.625)를 기본으로 한다.

| 역할 | 클래스 |
|---|---|
| 앱 이름(헤더) | `text-lg font-semibold tracking-tight` |
| 페이지 제목 | `text-2xl font-bold tracking-tight` |
| 카드 제목 | `text-base font-semibold leading-snug` |
| 카드 요약 | `text-sm leading-relaxed text-zinc-600` |
| 메타 정보(출처·날짜) | `text-xs text-zinc-500` |
| 버튼 | `text-sm font-medium` |

### 2.3 간격과 모서리

- 간격은 4의 배수(`1`, `2`, `3`, `4`, `6`, `8`)만 사용한다.
- 모서리: 카드 `rounded-xl`, 버튼 `rounded-lg`, 카테고리 칩 `rounded-full`
- 그림자: 카드 기본 `shadow-sm`, 마우스를 올렸을 때 `hover:shadow-md`. 그 외에는 그림자를 쓰지 않는다.

## 3. 전체 레이아웃

```
┌──────────────────────────────────────────────────────────┐
│ AI 뉴스 수집기                                  (사용자) │  ← 헤더
├──────────────────────────────────────────────────────────┤
│  뉴스 대시보드                          [ 뉴스 가져오기 ] │  ← 페이지 제목 + 주요 동작
│                                                          │
│  (전체) (모델) (정책) (투자) (로봇) ... [ + 카테고리 ]    │  ← 카테고리 바
│                                                          │
│  ┌────────┐  ┌────────┐  ┌────────┐                      │
│  │ 카드   │  │ 카드   │  │ 카드   │                      │  ← 뉴스 카드 그리드
│  └────────┘  └────────┘  └────────┘                      │
└──────────────────────────────────────────────────────────┘
```

- `body`: `min-h-full bg-zinc-50 text-zinc-900 antialiased`
- 콘텐츠 영역: `mx-auto w-full max-w-6xl px-4 py-8 sm:px-6`
- 영역 사이 세로 간격: `space-y-6`

## 4. 컴포넌트

### 4.1 헤더

```html
<header class="sticky top-0 z-10 border-b border-zinc-200 bg-white/90 backdrop-blur">
  <div class="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
    <span class="text-lg font-semibold tracking-tight">AI 뉴스 수집기</span>
    <!-- Clerk UserButton -->
  </div>
</header>
```

- 화면을 스크롤해도 헤더는 위에 고정된다.
- 로그인하지 않은 상태에서는 Clerk 로그인 화면만 보이며 헤더의 사용자 버튼은 표시되지 않는다.

### 4.2 페이지 제목과 "뉴스 가져오기" 버튼

```html
<div class="flex flex-wrap items-center justify-between gap-4">
  <div>
    <h1 class="text-2xl font-bold tracking-tight">뉴스 대시보드</h1>
    <p class="mt-1 text-sm text-zinc-500">TechCrunch, The Verge의 AI 뉴스를 한국어로 요약해 보여줍니다.</p>
  </div>
  <!-- 4.5의 주요 버튼 클래스 사용 -->
  <button class="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
    뉴스 가져오기
  </button>
</div>
```

- 버튼은 4.5의 **주요 버튼** 스타일을 쓴다.
- 불러오는 동안 버튼 글자를 "가져오는 중..."으로 바꾸고 비활성화한다.

### 4.3 카테고리 바

뉴스 카드 목록 바로 위에 놓인다. 맨 앞은 항상 "전체", 그 뒤에 카테고리 목록, **맨 끝에 "카테고리 추가" 버튼**이 온다.

```html
<nav aria-label="카테고리" class="flex flex-wrap items-center gap-2">
  <!-- 선택된 칩 -->
  <button aria-pressed="true"
    class="rounded-full bg-zinc-900 px-3.5 py-1.5 text-sm font-medium text-white">
    전체
  </button>

  <!-- 선택되지 않은 칩 -->
  <button aria-pressed="false"
    class="rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-sm font-medium text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100">
    생성형 AI
  </button>

  <!-- 카테고리 추가 버튼: 항상 마지막 -->
  <button
    class="inline-flex items-center gap-1 rounded-full border border-dashed border-zinc-300 px-3.5 py-1.5 text-sm font-medium text-zinc-500 hover:border-blue-400 hover:text-blue-600">
    <span aria-hidden="true">+</span> 카테고리 추가
  </button>
</nav>
```

- 칩을 누르면 해당 카테고리 카드만 보인다. 한 번에 하나만 선택된다.
- 칩 이름 옆에 해당 카테고리의 뉴스 개수를 흐린 글자로 붙일 수 있다: `<span class="ml-1 text-xs text-zinc-400">12</span>` (선택된 칩에서는 `text-zinc-300`)
- 카테고리가 많아 여러 줄이 되면 그대로 줄바꿈한다(`flex-wrap`). 가로 스크롤은 쓰지 않는다.
- **카테고리 추가**: 버튼을 누르면 버튼 자리가 작은 입력창으로 바뀐다.
  ```html
  <form class="inline-flex items-center gap-1">
    <input placeholder="새 카테고리"
      class="w-32 rounded-full border border-blue-400 px-3.5 py-1.5 text-sm outline-none ring-2 ring-blue-100" />
    <button class="rounded-full bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700">추가</button>
    <button type="button" class="rounded-full px-2 py-1.5 text-sm text-zinc-500 hover:text-zinc-700">취소</button>
  </form>
  ```
  - Enter로 추가, Esc로 취소한다.
  - 빈 이름이나 이미 있는 이름은 추가하지 않고 입력창 아래에 `text-xs text-red-600`로 이유를 보여준다.
- **수정/삭제**: 칩에 마우스를 올리면(또는 길게 누르면) 칩 안 오른쪽에 작은 아이콘 버튼(수정, 삭제)이 나타난다. 삭제는 확인 대화상자를 거친다. 삭제 시 기존 뉴스를 어떻게 처리할지는 PRD 8장 미확정 사항이므로 정해지면 이 문서에 반영한다.

### 4.4 뉴스 카드

그리드: `grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3`

```html
<article class="flex flex-col rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:shadow-md">
  <!-- 메타 정보 -->
  <div class="flex items-center gap-2 text-xs text-zinc-500">
    <span class="rounded-full bg-blue-50 px-2 py-0.5 font-medium text-blue-700">생성형 AI</span>
    <span>TechCrunch</span>
    <span aria-hidden="true">·</span>
    <time datetime="2026-12-05">12월 5일</time>
  </div>

  <!-- 제목과 요약 -->
  <h2 class="mt-3 text-base font-semibold leading-snug text-zinc-900">한국어 제목</h2>
  <p class="mt-2 mb-5 line-clamp-4 text-sm leading-relaxed text-zinc-600">한국어 번역/요약 내용...</p>

  <!-- 하단 동작: 카드 높이가 달라도 항상 아래에 붙도록 mt-auto -->
  <div class="mt-auto flex items-center justify-between gap-2 border-t border-zinc-100 pt-4">
    <a href="..." target="_blank" rel="noopener noreferrer"
      class="text-sm font-medium text-blue-600 hover:underline">원문보기 ↗</a>
    <div class="flex gap-2">
      <!-- 4.5의 보조 버튼 클래스 사용 -->
      <button class="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50">저장하기</button>
      <button class="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50">Notion 저장</button>
    </div>
  </div>
</article>
```

- 카드 요소 순서는 **카테고리 → 출처·날짜 → 제목 → 요약 → 동작**으로 고정한다.
- 요약은 기본 4줄까지 보여준다(`line-clamp-4`). 전체를 보려면 원문보기로 이동한다.
- 원문보기는 항상 새 탭으로 연다.
- 카드 오른쪽 위에는 **삭제(X) 버튼**을 둔다. 누르면 확인 대화상자를 거쳐 삭제하고, 삭제한 뉴스는 다시 가져오지 않는다. Notion에 저장한 페이지는 남는다.
- 날짜는 "12월 5일"처럼 짧게 쓰고, 올해가 아니면 "2025년 12월 5일"로 쓴다.

### 4.5 버튼

| 종류 | 클래스 | 사용처 |
|---|---|---|
| 주요 버튼 | `inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60` | 뉴스 가져오기 (화면당 하나) |
| 보조 버튼 | `rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:cursor-not-allowed` | 저장하기, Notion 저장 |
| 완료 상태 | `rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700 cursor-default` + `disabled` | 저장됨, Notion 저장됨 |
| 텍스트 버튼 | `text-sm font-medium text-zinc-500 hover:text-zinc-800` | 취소 등 |

- 모든 버튼과 링크에 키보드 포커스 표시를 넣는다: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600`
- **저장하기와 Notion 저장은 서로 독립적이다.** 한쪽을 눌러도 다른 쪽 버튼 모양은 바뀌지 않는다.

| 버튼 | 처음 | 누르는 중 | 성공 | 실패 |
|---|---|---|---|---|
| 저장하기 | 보조 버튼 "저장하기" | 비활성 "저장 중..." | 완료 상태 "✓ 저장됨" | 원래대로 + 오류 알림 |
| Notion 저장 | 보조 버튼 "Notion 저장" | 비활성 "저장 중..." | 완료 상태 "✓ Notion 저장됨" | 원래대로 + 오류 알림 |

### 4.6 키워드 검색

카테고리 바와 같은 줄의 오른쪽 끝에 놓인다. `lg`(1024px) 미만에서는 카테고리 바 아래 줄에 오른쪽 정렬한다. 구성은 **검색 입력창 → "검색" 버튼(보조 버튼) → "초기화"(텍스트 버튼, 검색 중에만)** 순서다.

- "검색" 버튼이나 Enter로 검색한다. 입력하는 동안에는 검색하지 않는다.
- 한국어 제목·요약과 원문 제목에서 대소문자 구분 없이 찾는다.
- 검색어는 주소의 `q`에 담고, 선택한 카테고리와 함께 적용한다.
- 카테고리 칩의 개수는 검색 결과 기준으로 보여준다.
- 결과가 없을 때 문구: "'검색어' 검색 결과가 없어요"

## 5. 화면 상태

### 5.1 빈 상태

뉴스를 아직 가져오지 않았거나 선택한 카테고리에 뉴스가 없을 때 카드 그리드 자리에 보여준다.

```html
<div class="rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
  <p class="text-base font-medium text-zinc-900">아직 가져온 뉴스가 없어요</p>
  <p class="mt-1 text-sm text-zinc-500">오른쪽 위 '뉴스 가져오기' 버튼을 눌러 최신 AI 뉴스를 받아 보세요.</p>
</div>
```

- 카테고리 필터 결과가 없을 때 문구: "이 카테고리에는 아직 뉴스가 없어요"
- 새로 가져온 뉴스가 모두 중복이라 표시할 것이 없을 때 문구: "새로운 뉴스가 없어요. 잠시 후 다시 시도해 보세요."

### 5.2 불러오는 중

번역·요약에 시간이 걸리므로, 가져오는 동안 카드 자리에 스켈레톤 카드를 6개 보여준다.

```html
<div class="animate-pulse rounded-xl border border-zinc-200 bg-white p-5">
  <div class="h-4 w-24 rounded bg-zinc-200"></div>
  <div class="mt-4 h-5 w-3/4 rounded bg-zinc-200"></div>
  <div class="mt-3 space-y-2">
    <div class="h-3 rounded bg-zinc-100"></div>
    <div class="h-3 rounded bg-zinc-100"></div>
    <div class="h-3 w-2/3 rounded bg-zinc-100"></div>
  </div>
</div>
```

### 5.3 오류

```html
<div role="alert" class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
  뉴스를 가져오지 못했어요. 잠시 후 다시 시도해 주세요.
</div>
```

- 화면 전체 오류(뉴스 가져오기 실패)는 카테고리 바 위에 표시한다.
- 카드 하나의 오류(저장 실패)는 화면 오른쪽 아래에 3초간 떴다 사라지는 알림으로 표시한다: `fixed bottom-4 right-4 rounded-lg bg-zinc-900 px-4 py-3 text-sm text-white shadow-lg`

## 6. 반응형

| 화면 너비 | 카드 열 수 | 비고 |
|---|---|---|
| 기본(모바일) | 1열 | 페이지 제목과 "뉴스 가져오기" 버튼이 위아래로 쌓임 |
| `sm` (640px~) | 2열 | |
| `lg` (1024px~) | 3열 | 콘텐츠 최대 너비 `max-w-6xl` |

## 7. 문구 규칙

- 존댓말의 부드러운 해요체를 쓴다. ("가져오지 못했어요", "다시 시도해 주세요")
- 버튼 문구는 동사로 짧게 쓴다. PRD에 정해진 문구("뉴스 가져오기", "원문보기", "저장하기", "저장됨", "Notion 저장", "Notion 저장됨")는 그대로 쓴다.
- 영어 고유명사(TechCrunch, The Verge, Notion)는 번역하지 않는다.

## 8. 접근성 체크리스트

- [ ] 카테고리 칩에 `aria-pressed`로 선택 상태를 알린다.
- [ ] 아이콘만 있는 버튼(수정, 삭제)에는 `aria-label`을 단다.
- [ ] 상태 변화(저장됨, 오류)는 색과 글자를 함께 바꾼다.
- [ ] 모든 동작은 키보드(Tab, Enter, Esc)로 할 수 있다.
- [ ] 글자와 배경의 명도 대비는 4.5:1 이상을 유지한다(`text-zinc-500` 이상 진한 색 사용).
