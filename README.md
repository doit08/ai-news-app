# AI 뉴스 수집기

해외 AI 뉴스를 RSS로 수집해 클로드 API로 한국어 번역·요약하고, 카드로 보여주는 개인용 웹 앱입니다. 관심 있는 뉴스는 Notion 데이터베이스에 저장할 수 있습니다.

## 주요 기능

- **로그인**: Clerk로 로그인해야 대시보드를 볼 수 있습니다.
- **뉴스 가져오기**: TechCrunch AI와 The Verge AI의 최근 24시간 기사를 수집합니다. 원문 URL이 이미 있는 기사는 제외합니다.
- **번역·요약·분류**: 클로드가 제목을 번역하고 2~3문장으로 요약한 뒤 카테고리를 정합니다. 새 카테고리는 자동으로 추가됩니다.
- **카테고리 필터**: 카테고리별로 뉴스를 골라 볼 수 있습니다.
- **뉴스 저장**: 카드의 "뉴스 저장" 버튼을 누르면 Notion 데이터베이스에 저장하고 "저장됨"으로 바뀝니다.
- **뉴스 삭제**: 카드 오른쪽 위 X 버튼을 누르고 확인하면 DB에서 삭제합니다. 삭제한 뉴스는 다시 가져오지 않으며, Notion에 저장한 페이지는 남습니다.

> 현재는 가져온 뉴스를 바로 DB에 저장합니다. PRD에는 "저장하기"를 눌렀을 때 DB에 저장하도록 되어 있습니다.

### 아직 구현하지 않은 것

- 카테고리 추가·수정·삭제 (추가 버튼은 비활성 상태)
- DB 저장용 "저장하기" 버튼

## 기술 스택

| 영역 | 기술 |
|---|---|
| 프레임워크 | Next.js 16 (App Router), React 19, JavaScript |
| 스타일 | Tailwind CSS v4 |
| 로그인 | Clerk |
| 데이터베이스 | Neon (PostgreSQL), Drizzle ORM |
| 번역·요약·분류 | 클로드 API |
| RSS 수집 | rss-parser |
| 외부 저장 | Notion API |

## 시작하기

### 1. 준비물

- Node.js 20.12 이상
- [Clerk](https://clerk.com), [Neon](https://neon.com), [Anthropic](https://console.anthropic.com), [Notion](https://www.notion.so) 계정

### 2. 설치

```bash
git clone https://github.com/doit08/ai-news-app.git
cd ai-news-app
npm install
```

### 3. 환경 변수

프로젝트 루트에 `.env.local` 파일을 만듭니다. 이 파일은 git에 올라가지 않습니다.

```bash
# Clerk 대시보드 > API Keys
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# Neon 연결 문자열
DATABASE_URL=

# Anthropic API 키
ANTHROPIC_API_KEY=

# Notion 통합(integration) 토큰과 데이터베이스 ID
NOTION_API_KEY=
NOTION_DATABASE_ID=
```

### 4. Notion 설정

1. [Notion 통합 페이지](https://www.notion.so/my-integrations)에서 통합을 만들고 토큰을 `NOTION_API_KEY`에 넣습니다.
2. 아래 속성을 가진 데이터베이스를 만듭니다. 속성 이름과 유형이 같아야 합니다.

   | 속성 이름 | 유형 |
   |---|---|
   | 제목 | 제목 (Title) |
   | 출처 | URL |
   | 요약 | 텍스트 |
   | 카테고리 | 선택 (Select) |
   | 날짜 | 날짜 |

3. 데이터베이스 오른쪽 위 `···` → **연결**에서 만든 통합을 추가합니다.
4. 데이터베이스 URL에 있는 32자리 ID를 `NOTION_DATABASE_ID`에 넣습니다.

### 5. 데이터베이스 준비

```bash
npm run db:migrate
```

예제 데이터가 필요하면 `npm run db:seed`를 실행합니다. 가상의 뉴스 5건이 들어갑니다.

### 6. 실행

```bash
npm run dev
```

브라우저에서 http://localhost:3000 을 엽니다. 로그인한 뒤 "뉴스 가져오기"를 누르세요.

## 명령어

| 명령어 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm run build` | 프로덕션 빌드 |
| `npm start` | 프로덕션 실행 |
| `npm run lint` | ESLint 검사 |
| `npm run db:generate` | 스키마 변경으로 마이그레이션 생성 |
| `npm run db:migrate` | 마이그레이션 적용 |
| `npm run db:push` | 마이그레이션 파일 없이 스키마 반영 |
| `npm run db:studio` | Drizzle Studio 실행 |
| `npm run db:seed` | 예제 데이터 저장 |

## 폴더 구조

```
src/
├─ app/           화면과 Server Action
│  └─ dashboard/  뉴스 대시보드
├─ components/    카드, 카테고리 바, 버튼
├─ db/            스키마, DB 연결, 예제 데이터
├─ lib/           RSS 수집, 번역·분류, 뉴스 조회, Notion 저장
└─ proxy.js       로그인 확인
drizzle/          마이그레이션 파일
```

## 문서

- [PRD.md](PRD.md): 요구사항
- [ui.md](ui.md): UI 디자인 규칙
