# AI 뉴스 수집기

해외 AI 뉴스를 RSS로 모으고, Claude API로 **한국어 번역·요약·카테고리 분류**를 해서 카드로 보여 주는 웹앱입니다. 마음에 드는 뉴스는 버튼 한 번으로 **노션 데이터베이스에 저장**할 수 있습니다.

## 주요 기능

- **뉴스 가져오기**: TechCrunch AI, The Verge AI 피드에서 최근 기사를 피드마다 최대 10개씩 가져옵니다. 이미 수집한 기사(원문 URL 기준)는 건너뛰어서 Claude를 다시 호출하지 않습니다.
- **한국어 요약과 자동 분류**: 새 기사마다 Claude가 한국어 제목, 3~4문장 요약, 카테고리를 만듭니다. 등록된 카테고리에 맞지 않으면 '미분류'가 됩니다.
- **카테고리 필터**: 상단 탭에서 '전체', 각 카테고리, '미분류'를 골라 볼 수 있습니다.
- **카테고리 관리** (`/categories`): 카테고리를 추가하거나 수정(이름·설명)하거나 삭제합니다. 설명은 Claude가 분류할 때 힌트로 씁니다. 카테고리를 삭제하면 그 카테고리의 뉴스는 '미분류'로 옮겨집니다.
- **노션 저장**: 카드의 'notion 저장' 버튼을 누르면 노션 데이터베이스에 페이지가 만들어지고, 버튼이 '저장됨 ✓'으로 바뀝니다. 같은 기사는 두 번 저장되지 않습니다.
- **로그인**: Clerk로 로그인한 사용자만 쓸 수 있습니다. 뉴스와 카테고리는 모든 사용자가 함께 씁니다.

## 기술 스택

| 영역 | 기술 |
|---|---|
| 프레임워크 | Next.js 16 (App Router), React 19, JavaScript, CSS Modules |
| 로그인 | Clerk (`@clerk/nextjs`) |
| 데이터베이스 | Neon Postgres + Drizzle ORM |
| 번역·요약·분류 | Claude API (`@anthropic-ai/sdk`, `claude-sonnet-5-5`) |
| RSS 파싱 | `rss-parser` |
| 노션 저장 | 노션 공식 JS SDK (`@notionhq/client`) |

## 시작하기

### 1. 준비물

- Node.js 20 이상
- [Clerk](https://clerk.com) 애플리케이션(키 2개)
- [Neon](https://neon.tech) Postgres 데이터베이스(연결 문자열)
- [Anthropic](https://console.anthropic.com) API 키
- 노션 Internal Integration 토큰과 저장용 데이터베이스(아래 [노션 설정](#노션-설정) 참고)

### 2. 설치

```bash
git clone https://github.com/doit08/ai-news-app.git
cd ai-news-app
npm install
```

npm 11에서 esbuild의 설치 스크립트가 막혀 `drizzle-kit`이 오류를 내면 아래 명령을 실행합니다.

```bash
npm install-scripts approve esbuild
```

### 3. 환경 변수

프로젝트 루트에 `.env.local` 파일을 만들고 값을 채웁니다. 이 파일은 git에 올라가지 않습니다.

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
DATABASE_URL=
ANTHROPIC_API_KEY=
NOTION_TOKEN=
NOTION_DATABASE_ID=
```

### 4. 데이터베이스 준비

```bash
npx drizzle-kit push                # 스키마를 Neon DB에 반영
node scripts/seed-categories.mjs    # 초기 카테고리 6개 넣기
```

개발용 예제 기사까지 넣으려면 `node scripts/seed.mjs`를 실행합니다. 두 스크립트 모두 여러 번 실행해도 이미 있는 데이터는 건너뜁니다.

### 5. 실행

```bash
npm run dev
```

http://localhost:3000 에 접속해 로그인한 뒤 '뉴스 가져오기'를 누르세요.

## 노션 설정

1. https://www.notion.so/profile/integrations 에서 **Internal** Integration을 만듭니다. 권한은 콘텐츠 읽기, 입력, 업데이트를 켭니다. 발급된 토큰(`ntn_...`)을 `NOTION_TOKEN`에 넣습니다.
2. 노션에 데이터베이스를 만들고 아래 속성을 **같은 이름과 타입으로** 만듭니다.

   | 속성 이름 | 타입 | 들어갈 값 |
   |---|---|---|
   | 제목 | 제목(Title) | 한국어 제목 |
   | 요약 | 텍스트(Text) | 한국어 요약 |
   | 카테고리 | 선택(Select) | 카테고리 이름, 없으면 '미분류' |
   | 출처 | URL | 원문 링크 |
   | 발행일 | 날짜(Date) | 발행일(한국 시간 기준) |

   카테고리 선택 옵션은 미리 만들지 않아도 됩니다. 저장할 때 자동으로 생깁니다.
3. 데이터베이스 오른쪽 위 `…` → **연결(Connections)**에서 1번의 Integration을 추가합니다.
4. 데이터베이스를 전체 페이지로 열고 URL에서 `?v=` 앞의 32자리 ID를 `NOTION_DATABASE_ID`에 넣습니다. 데이터 소스 ID는 서버가 이 ID로 조회해서 찾습니다.

## 명령어

| 명령어 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 실행 (http://localhost:3000) |
| `npm run build` | 프로덕션 빌드 |
| `npm run start` | 빌드한 앱 실행 |
| `npm run lint` | ESLint 검사 |
| `npx drizzle-kit push` | Drizzle 스키마를 DB에 반영 |

## API

모든 API는 로그인이 필요합니다. 로그인하지 않으면 401을 돌려줍니다.

| 메서드 | 경로 | 설명 |
|---|---|---|
| POST | `/api/news/fetch` | RSS 수집 → Claude 처리 → DB 저장 |
| GET / POST | `/api/categories` | 카테고리 목록 / 추가 |
| PATCH / DELETE | `/api/categories/[id]` | 카테고리 수정 / 삭제 |
| POST | `/api/notion/save` | `{ articleId }` 기사를 노션에 저장 |

## 폴더 구조

```
src/
  app/
    page.js                  첫 화면 (로그인)
    dashboard/               뉴스 카드 목록
    categories/              카테고리 관리
    api/
      news/fetch/            뉴스 수집 API
      categories/            카테고리 API
      notion/save/           노션 저장 API
  components/                NewsCard, CategoryFilter, FetchButton, NotionSaveButton 등
  db/                        Drizzle 스키마와 DB 연결, 예제 데이터
  lib/                       RSS 수집, Claude 호출, 노션 저장
  proxy.js                   Clerk 로그인 보호 (Next.js 16의 미들웨어)
scripts/                     DB 시드 스크립트
PRD.md                       요구사항 문서
ui.md                        화면 UI 기준
```

## 문서

- [PRD.md](PRD.md): 요구사항, 데이터 모델, API, 구현 순서
- [ui.md](ui.md): 디자인 토큰, 레이아웃, 컴포넌트 스타일

## 사용한 플러그인

- Frontend Design: UI 디자인 품질 향상
- commit-commands: 깃 워크플로 자동화
