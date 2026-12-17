# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## 프로젝트 상태

해외 AI 뉴스(RSS)를 Claude API로 한국어 번역·요약·분류해 카드로 보여주는 웹앱이다. 전체 요구사항, 데이터 모델, API, 폴더 구조, 구현 순서는 `PRD.md`에 있다. 작업 전에 PRD를 먼저 읽고, 현재 어느 구현 단계(PRD 13장)인지 확인한다.

화면 UI 기준(디자인 토큰, 레이아웃, 컴포넌트 스타일, 상태 화면)은 `ui.md`에 있다. 화면이나 스타일을 만들거나 고치기 전에 `ui.md`를 먼저 읽고 따른다.

현재 PRD 13장의 7단계(노션 API 연결 + 저장 버튼)까지 구현되어 있다.

## 명령어

```bash
npm run dev          # 개발 서버 (http://localhost:3000)
npm run build        # 프로덕션 빌드
npm run lint         # ESLint
npx drizzle-kit push # Drizzle 스키마를 Neon DB에 반영 (마이그레이션 파일 없이)
```

테스트 프레임워크는 아직 없다.

### Claude Code 명령

- `/news-workflow [브랜치-이름]`: 새 기능을 개발할 때 쓴다. main 확인 → 브랜치 생성 → 개발 → ("완료" 또는 "done" 입력) lint·build 확인 후 커밋 → main 병합 → 요약 순서로 진행한다. 브랜치 이름은 영어 소문자-하이픈 형식이다. push와 브랜치 삭제는 요청할 때만 한다. 정의 파일은 `.claude/commands/news-workflow.md`이다.

## 아키텍처 요점

- **Next.js 16 (App Router, JavaScript, `src/` 구조, 별칭 `@/*` → `src/*`)**. 학습 데이터와 다른 점이 많으므로 API를 쓰기 전에 `node_modules/next/dist/docs/`를 확인한다. 특히 Next.js 16에서는 `middleware.js`가 `proxy.js`로 바뀌었으므로, PRD의 `middleware.js`(Clerk 보호)는 문서를 확인하고 해당 규칙에 맞춰 만든다.
- **스타일은 일반 CSS / CSS Modules**로 작성한다. Tailwind는 쓰지 않는다. 색상·컴포넌트 기준은 `ui.md`를 따른다.
- **인증**: Clerk가 모든 페이지와 API를 보호한다. 로그인은 접근 제어 용도일 뿐이고, 뉴스와 카테고리는 모든 사용자가 함께 쓴다(사용자별 데이터 없음).
- **DB**: Neon Postgres + Drizzle ORM (`src/db/schema.js`, `src/db/index.js`, `drizzle.config.js`). `drizzle.config.js`는 `dotenv`로 `.env.local`을 읽는다. `articles.originalUrl`의 unique 제약이 중복 수집 방지의 기준이다. 뉴스 삭제는 행을 지우지 않고 `articles.deletedAt`을 기록하는 방식이므로(재수집 방지), 기사를 조회할 때는 `deletedAt`이 null인 행만 쓴다. 단, 수집할 때의 중복 검사는 삭제한 행도 포함한다. `categoryId`가 null이면 '미분류'이고, 카테고리를 삭제하면 FK `on delete set null`로 미분류가 된다.
- **수집 흐름** (`POST /api/news/fetch`): RSS 피드마다 최근 기사 최대 10개를 가져와, DB에 이미 있는 URL은 Claude 호출 없이 건너뛴다. 새 기사만 Claude(`claude-sonnet-5-5`)에 보내 JSON(한국어 제목, 요약, 카테고리)을 받는다. 응답의 카테고리가 현재 등록된 목록에 없으면 미분류로 처리한다. 카테고리 설명은 분류 프롬프트의 힌트로 쓴다.
- **노션 저장** (`POST /api/notion/save`): Claude를 거치지 않고 `@notionhq/client`로 노션 API를 직접 호출한다. 인증은 Internal Integration 토큰(`NOTION_TOKEN`)이다. 최신 노션 API는 페이지를 데이터 소스 아래에 만들므로, `NOTION_DATABASE_ID`로 데이터베이스를 조회해 데이터 소스 ID를 얻어 부모로 쓴다. 노션 속성 이름과 타입은 PRD 5.6 표(제목, 요약, 카테고리, 출처, 발행일)와 정확히 맞아야 한다. 저장에 성공하면 `articles.notionPageId`를 기록해 중복 저장을 막는다. SDK 사용법은 설치된 `@notionhq/client` 버전의 타입/문서로 확인한다.
- 환경 변수 목록은 PRD 10장에 있고, 값은 `.env.local`(git 제외)에 넣는다.

## 코딩 규칙

- 변수 이름은 카멜 케이스
- 들여쓰기 2칸
- 주석은 한글

## 참고

- npm 11이 esbuild의 postinstall 스크립트를 막았다. `drizzle-kit`이 esbuild 관련 오류를 내면 `npm install-scripts approve esbuild`를 실행한다.
