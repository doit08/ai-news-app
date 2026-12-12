# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## 프로젝트 상태

해외 AI 뉴스(RSS)를 Claude API로 한국어 번역·요약·분류해 카드로 보여주는 웹앱이다. 전체 요구사항, 데이터 모델, API, 폴더 구조, 구현 순서는 `PRD.md`에 있다. 작업 전에 PRD를 먼저 읽고, 현재 어느 구현 단계(PRD 13장)인지 확인한다.

화면 UI 기준(디자인 토큰, 레이아웃, 컴포넌트 스타일, 상태 화면)은 `ui.md`에 있다. 화면이나 스타일을 만들거나 고치기 전에 `ui.md`를 먼저 읽고 따른다.

현재는 1단계(create-next-app + 패키지 설치)만 끝난 상태로, `src/app`에는 기본 템플릿만 있다.

## 명령어

```bash
npm run dev          # 개발 서버 (http://localhost:3000)
npm run build        # 프로덕션 빌드
npm run lint         # ESLint
npx drizzle-kit push # Drizzle 스키마를 Neon DB에 반영 (마이그레이션 파일 없이)
```

테스트 프레임워크는 아직 없다.

## 아키텍처 요점

- **Next.js 16 (App Router, JavaScript, `src/` 구조, 별칭 `@/*` → `src/*`)**. 학습 데이터와 다른 점이 많으므로 API를 쓰기 전에 `node_modules/next/dist/docs/`를 확인한다. 특히 Next.js 16에서는 `middleware.js`가 `proxy.js`로 바뀌었으므로, PRD의 `middleware.js`(Clerk 보호)는 문서를 확인하고 해당 규칙에 맞춰 만든다.
- **스타일은 일반 CSS / CSS Modules**로 작성한다. Tailwind는 쓰지 않는다. 색상·컴포넌트 기준은 `ui.md`를 따른다.
- **인증**: Clerk가 모든 페이지와 API를 보호한다. 로그인은 접근 제어 용도일 뿐이고, 뉴스와 카테고리는 모든 사용자가 함께 쓴다(사용자별 데이터 없음).
- **DB**: Neon Postgres + Drizzle ORM (`src/db/schema.js`, `src/db/index.js`, `drizzle.config.js`). `drizzle.config.js`는 `dotenv`로 `.env.local`을 읽는다. `articles.originalUrl`의 unique 제약이 중복 수집 방지의 기준이다. `categoryId`가 null이면 '미분류'이고, 카테고리를 삭제하면 FK `on delete set null`로 미분류가 된다.
- **수집 흐름** (`POST /api/news/fetch`): RSS 피드마다 최근 기사 최대 10개를 가져와, DB에 이미 있는 URL은 Claude 호출 없이 건너뛴다. 새 기사만 Claude(`claude-sonnet-5-5`)에 보내 JSON(한국어 제목, 요약, 카테고리)을 받는다. 응답의 카테고리가 현재 등록된 목록에 없으면 미분류로 처리한다. 카테고리 설명은 분류 프롬프트의 힌트로 쓴다.
- **노션 저장**: Claude를 거치지 않는다. 앱 서버가 MCP 클라이언트(`@modelcontextprotocol/sdk`의 `StdioClientTransport`)가 되어 `@notionhq/notion-mcp-server`를 stdio 자식 프로세스로 띄우고, `NOTION_TOKEN`을 넘겨 페이지 생성 도구를 직접 호출한다. 도구 이름과 인자는 `listTools()`로 확인한다. 이 방식 때문에 **로컬 실행만 지원**하며, 서버리스 배포는 범위 밖이다. MCP 코드가 들어가는 라우트는 Node.js 런타임이어야 한다.
- 환경 변수 목록은 PRD 10장에 있고, 값은 `.env.local`(git 제외)에 넣는다.

## 코딩 규칙

- 변수 이름은 카멜 케이스
- 들여쓰기 2칸
- 주석은 한글

## 참고

- npm 11이 esbuild의 postinstall 스크립트를 막았다. `drizzle-kit`이 esbuild 관련 오류를 내면 `npm install-scripts approve esbuild`를 실행한다.
