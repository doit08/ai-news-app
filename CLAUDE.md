# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## 프로젝트 상태

해외 AI 뉴스를 RSS로 수집해 한국어로 번역/요약하고 카드로 보여주는 개인용(단일 사용자) 웹 앱이다. 요구사항 전체는 `PRD.md`에 있다. 현재는 `create-next-app` 기본 템플릿과 의존성만 설치된 상태이며, 아래 "계획된 아키텍처"는 아직 구현되지 않았다.

## 명령어

- `npm run dev` — 개발 서버 (Turbopack, http://localhost:3000)
- `npm run build` / `npm start` — 프로덕션 빌드 / 실행
- `npm run lint` — ESLint (`eslint-config-next/core-web-vitals`)
- 테스트 프레임워크는 아직 설정되지 않았다.

## 기능 개발 워크플로

새 기능은 `/news-workflow [브랜치-이름]` 명령으로 개발한다. 정의는 `.claude/commands/news-workflow.md`에 있다.

1. main 브랜치와 작업 상태 확인
2. 새 브랜치 생성 (이름은 영어 소문자-하이픈 형식, 생략하면 물어보고 제안)
3. 기술 스택과 컨벤션 안내 후 개발
4. "완료" 또는 "done" 입력 시 커밋 메시지 제안 → 확인 후 커밋, main에 `--no-ff` 병합
5. 작업 내용 요약

원격 푸시와 브랜치 삭제는 사용자가 요청할 때만 한다.

## 스택 및 설정 특이사항

- Next.js 16 (App Router), React 19, **JavaScript (TypeScript 아님)**, 소스는 `src/`, 경로 별칭 `@/*` → `./src/*`
- `next.config.mjs`에서 `cacheComponents`와 `partialPrefetching`이 켜져 있다. 데이터 패칭/캐싱 코드를 작성하기 전에 `node_modules/next/dist/docs/`의 관련 문서를 확인할 것.
- Tailwind CSS v4 (`@tailwindcss/turbopack` 로더, `src/app/globals.css`)
- 설치된 패키지: `@clerk/nextjs`(로그인), `@neondatabase/serverless` + `drizzle-orm` / `drizzle-kit`(DB), `@anthropic-ai/sdk`(번역/요약/분류), `rss-parser`(RSS 수집)
- Notion 저장은 PRD상 Notion MCP 서버를 사용하기로 되어 있으며 전용 패키지는 설치하지 않았다.

## 계획된 아키텍처 (PRD 기준)

- **인증**: Clerk로 모든 화면을 보호한다. 로그인 전에는 어떤 화면도 접근할 수 없다.
- **뉴스 가져오기 흐름**: RSS 수집(TechCrunch AI, The Verge AI) → 이미 가져온 원문 URL 제외 → 클로드 API로 한국어 번역/요약 + 카테고리 제안 → 화면에 카드로 표시. 이 시점에는 **DB에 저장하지 않는다**(임시 상태).
- **중복 판단 기준은 원문 URL**이다.
- **카테고리**: 클로드가 자유롭게 제안하며(고정 목록 아님), 기존 목록에 없으면 자동으로 추가된다. 사용자가 CRUD할 수 있고 카드 필터링에 쓰인다.
- **저장**: "저장하기"(DB)와 "Notion 저장"은 서로 **독립적**이다. 한쪽 저장 여부가 다른 쪽에 영향을 주지 않으며, 저장 후 각 버튼은 "저장됨" / "Notion 저장됨"으로 바뀐다.
- PRD 8장의 미확정 사항(RSS 소스 CRUD, 저장 목록 화면, 카테고리 삭제 시 기존 뉴스 처리)은 임의로 결정하지 말고 사용자에게 확인할 것.

## UI 가이드

화면을 만들거나 스타일을 수정할 때는 `ui.md`의 디자인 규칙(색상, 글자 크기, 컴포넌트 클래스, 화면 상태, 문구 규칙)을 따른다.

@ui.md

## 코드 스타일

- 변수 이름은 카멜 케이스, 들여쓰기 2칸, 주석은 한글
