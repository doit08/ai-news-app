# PRD: AI 뉴스 수집기

## 1. 개요
해외 AI 뉴스를 필요할 때 RSS로 모으고, Claude API로 한국어 번역·요약과 카테고리 분류를 한 뒤 카드 형태로 보여주는 웹앱이다. 로그인한 사용자만 쓸 수 있고, 카테고리별로 뉴스를 골라 보거나 원하는 뉴스를 노션에 저장할 수 있다.

## 2. 목표
- 해외 AI 뉴스를 한국어 요약으로 빠르게 훑어본다.
- 뉴스를 카테고리별로 자동 분류해 관심 분야만 골라 본다.
- 중요한 뉴스는 버튼 한 번으로 노션에 기록한다.

## 3. 뉴스 소스 (RSS)
| 출처 | 피드 URL |
|---|---|
| TechCrunch AI | https://techcrunch.com/category/artificial-intelligence/feed/ |
| The Verge AI | https://www.theverge.com/rss/ai-artificial-intelligence/index.xml |

## 4. 기술 스택
| 영역 | 기술 |
|---|---|
| 프레임워크 | Next.js (App Router), JavaScript, CSS |
| 로그인 | Clerk (`@clerk/nextjs`) |
| 데이터베이스 | Neon Postgres + Drizzle ORM (`drizzle-orm`, `@neondatabase/serverless`, `drizzle-kit`) |
| 번역/요약/분류 | Claude API (`@anthropic-ai/sdk`, 모델 `claude-sonnet-5-5`) |
| RSS 파싱 | `rss-parser` |
| 노션 저장 | 노션 공식 JS SDK (`@notionhq/client`) |

### 노션 연동 방식
- Claude API를 거치지 않고, 앱 서버가 `@notionhq/client`로 노션 API를 직접 호출한다.
- 인증은 노션 Internal Integration 토큰(`NOTION_TOKEN`)을 쓴다. OAuth는 쓰지 않는다(사용자별 노션 연결 없음).
- 최신 노션 API(`2025-09-03` 이후)는 데이터베이스 아래에 데이터 소스가 있고, 페이지는 데이터 소스를 부모로 만든다. 환경 변수에는 데이터베이스 ID(`NOTION_DATABASE_ID`)만 두고, 서버가 이 ID로 데이터베이스를 조회해 데이터 소스 ID를 얻는다.
- 토큰은 서버에서만 쓰고 브라우저로 보내지 않는다.

## 5. 기능 요구사항

### 5.1 로그인
- 앱을 실행하면 먼저 로그인해야 한다. 로그인하지 않은 사용자는 로그인 페이지로 리다이렉트한다.
- Clerk 미들웨어로 모든 페이지와 API를 보호한다.

### 5.2 뉴스 가져오기
- 메인 화면의 '뉴스 가져오기' 버튼을 누르면 두 RSS 피드에서 기사를 가져온다.
- 피드마다 최근 기사 최대 10개를 대상으로 한다.
- DB에 이미 있는 기사(원문 URL 기준)는 건너뛰고, Claude도 호출하지 않는다.
- 새 기사는 Claude가 다음을 생성한다.
  - 한국어 제목
  - 한국어 요약 (3~4문장)
  - 카테고리 (현재 등록된 카테고리 중 하나)
- Claude 응답은 JSON 형식으로 강제하고, 목록에 없는 카테고리가 오면 '미분류'로 처리한다.
- 가져오는 동안 로딩 상태를 보여주고, 끝나면 새로 추가된 기사 수를 알려준다.

### 5.3 뉴스 카드 목록
- 최신순으로 카드 그리드에 표시한다.
- 카드 구성: 카테고리, 한국어 제목, 출처와 발행일, 요약, 원문 링크, 'notion 저장' 버튼, 삭제(X) 버튼
- 카드 오른쪽 위의 X 버튼을 누르면 확인을 받은 뒤 뉴스를 삭제하고 목록에서 없앤다. 노션에 저장한 페이지는 지우지 않는다.
- 삭제한 뉴스는 DB 행을 남기고 `deletedAt`만 기록해, 다음 수집 때 다시 들어오지 않게 한다.

### 5.4 카테고리 필터
- 상단 탭에서 '전체', 각 카테고리, '미분류'를 골라 해당 뉴스만 본다.

### 5.4.1 키워드 검색
- 뉴스 카드 목록 위의 검색창에 키워드를 입력하고 '검색' 버튼이나 Enter 키를 누르면 해당 뉴스만 본다.
- 한국어 제목, 원문 제목, 요약에서 찾고 대소문자는 구분하지 않는다. 단어가 여러 개면 모두 들어 있는 뉴스만 보여준다.
- 카테고리 탭과 함께 적용하고, 탭의 뉴스 개수도 검색 결과 기준으로 바꾼다.
- 빈 검색어로 검색하면 전체 뉴스를 다시 보여준다.

### 5.5 카테고리 관리
- 별도 화면(`/categories`)에서 카테고리를 추가, 수정(이름·설명), 삭제할 수 있다.
- 설명은 Claude가 분류할 때 힌트로 쓴다.
- 카테고리를 삭제하면 그 카테고리의 뉴스는 '미분류'로 옮긴다.
- 새로 추가하거나 수정한 카테고리는 이후에 가져오는 뉴스부터 적용한다.
- 초기 카테고리: LLM/모델, 투자·비즈니스, 정책·규제, 연구, 제품·서비스, 기타

### 5.6 노션 저장
- 카드의 'notion 저장' 버튼을 누르면 지정한 노션 데이터베이스에 페이지를 만든다.
- 페이지 속성 (노션 데이터베이스에 같은 이름과 타입으로 만들어 둔다)

  | 속성 이름 | 타입 | 값 |
  |---|---|---|
  | 제목 | 제목(Title) | 한국어 제목 |
  | 요약 | 텍스트(Text) | 한국어 요약 |
  | 카테고리 | 선택(Select) | 카테고리 이름, 없으면 '미분류' |
  | 출처 | URL | 원문 링크 |
  | 발행일 | 날짜(Date) | 발행일 |

- 페이지 본문은 비워 둔다.
- 저장에 성공하면 노션 페이지 ID를 DB에 기록하고, 버튼을 '저장됨'으로 바꿔 중복 저장을 막는다.
- 실패하면 오류 메시지를 보여준다.

## 6. 데이터 모델

### categories
| 컬럼 | 타입 | 설명 |
|---|---|---|
| id | serial PK | |
| name | text, unique | 카테고리 이름 |
| description | text | 분류 힌트 |
| createdAt / updatedAt | timestamp | |

### articles
| 컬럼 | 타입 | 설명 |
|---|---|---|
| id | serial PK | |
| source | text | `techcrunch` 또는 `theverge` |
| originalUrl | text, unique | 중복 판별 기준 |
| originalTitle | text | 원문 제목 |
| titleKo | text | 한국어 제목 |
| summaryKo | text | 한국어 요약 |
| categoryId | FK → categories, nullable | null이면 미분류 (삭제 시 set null) |
| publishedAt | timestamp | 발행일 |
| notionPageId | text, nullable | null이면 노션에 저장 안 됨 |
| deletedAt | timestamp, nullable | null이 아니면 삭제한 뉴스 (재수집 방지용으로 행은 남김) |
| createdAt | timestamp | |

뉴스와 카테고리는 로그인한 모든 사용자가 함께 쓴다. 로그인은 접근 제어 용도다.

## 7. API
| 메서드 | 경로 | 설명 |
|---|---|---|
| POST | `/api/news/fetch` | RSS 수집 → Claude 처리 → 저장 |
| GET | `/api/news?categoryId=` | 뉴스 목록 (필터) |
| DELETE | `/api/news/[id]` | 뉴스 삭제 |
| GET / POST | `/api/categories` | 카테고리 목록 / 추가 |
| PATCH / DELETE | `/api/categories/[id]` | 카테고리 수정 / 삭제 |
| POST | `/api/notion/save` | `{ articleId }` 노션 저장 |

## 8. 화면
- `/sign-in`, `/sign-up`: Clerk 로그인/회원가입
- `/`: 뉴스 가져오기 버튼 + 카테고리 탭 + 뉴스 카드 그리드
- `/categories`: 카테고리 관리

## 9. 폴더 구조 (예정)
```
src/
  app/
    layout.js
    page.js
    categories/page.js
    sign-in/[[...sign-in]]/page.js
    sign-up/[[...sign-up]]/page.js
    api/
      news/route.js
      news/fetch/route.js
      categories/route.js
      categories/[id]/route.js
      notion/save/route.js
  components/
    NewsCard.js
    CategoryFilter.js
    FetchButton.js
  db/
    index.js
    schema.js
    seed.js
  lib/
    rss.js
    claude.js
    notion.js
middleware.js
drizzle.config.js
.env.local
```

## 10. 환경 변수
```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
# 관리자 Clerk 사용자 ID (쉼표로 구분). 뉴스 가져오기·삭제·노션 저장·카테고리 수정은 이 사용자만 가능
ADMIN_USER_IDS=
DATABASE_URL=
ANTHROPIC_API_KEY=
NOTION_TOKEN=
NOTION_DATABASE_ID=
```

## 11. 사전 준비
1. Clerk 애플리케이션을 만들고 키를 발급받는다.
2. Neon 프로젝트를 만들고 `DATABASE_URL`을 확인한다.
3. Anthropic API 키를 발급받는다.
4. 노션 Integration을 만들고 토큰을 발급받는다.
5. 노션에 저장용 데이터베이스를 만들고 Integration에 연결한다(데이터베이스 `…` → 연결).
   - 속성: 제목(title), 요약(text), 카테고리(select), 출처(url), 발행일(date) — 5.6 표 참고
6. 데이터베이스 URL에서 `?v=` 앞의 32자리 ID를 `NOTION_DATABASE_ID`에 넣는다.

## 12. 코딩 규칙
- 변수 이름은 카멜 케이스
- 들여쓰기 2칸
- 주석은 한글

## 13. 구현 순서
1. Next.js 프로젝트 생성, 패키지 설치
2. Clerk 로그인 + 미들웨어
3. Drizzle 스키마, 마이그레이션(`drizzle-kit push`), 카테고리 시드
4. RSS 수집 + Claude 번역/요약/분류 API
5. 메인 화면 (카드, 필터, 가져오기 버튼)
6. 카테고리 관리 화면 / API
7. 노션 API 연결 + 저장 버튼

## 14. 완료 기준
- 로그인하지 않으면 로그인 페이지로 이동한다.
- '뉴스 가져오기'를 누르면 한국어 카드가 카테고리와 함께 나타나고, 다시 눌러도 중복 기사가 생기지 않는다.
- 카테고리 탭으로 필터링된다.
- 카테고리를 추가, 수정, 삭제할 수 있고, 삭제한 카테고리의 뉴스는 '미분류'로 옮겨진다.
- 'notion 저장'을 누르면 노션 데이터베이스에 페이지가 생기고, 버튼이 '저장됨'으로 바뀐다.

## 15. 범위 밖 (이번 버전)
- 사용자별 뉴스·카테고리 분리
- 기존 뉴스 전체 재분류
- 자동 주기 수집 (수집은 버튼으로만 한다)
