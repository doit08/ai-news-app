import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { inArray } from "drizzle-orm";
import { categories, articles, fetchedUrls } from "./schema.js";

// Next.js 밖에서 실행되므로 .env.local을 직접 읽음
process.loadEnvFile(".env.local");

const db = drizzle(neon(process.env.DATABASE_URL));

// 예제 카테고리
const categoryNames = ["생성형 AI", "AI 반도체", "AI 규제", "로보틱스"];

// 예제 뉴스 (가상의 회사/제품명, example.com URL 사용)
const sampleArticles = [
  {
    url: "https://example.com/techcrunch/2026/12/01/lumora-ai-atlas-3-multimodal-video",
    source: "TechCrunch",
    originalTitle:
      "Lumora AI unveils Atlas-3, a multimodal model that reasons over hour-long videos",
    title: "루모라 AI, 1시간 분량 영상을 이해하는 멀티모달 모델 '아틀라스-3' 공개",
    summary:
      "스타트업 루모라 AI가 최대 1시간 길이의 영상을 한 번에 분석해 장면 요약과 질의응답을 할 수 있는 멀티모달 모델 '아틀라스-3'를 공개했다. 회사는 이전 모델보다 처리 속도가 두 배 빠르고 비용은 절반 수준이라고 밝혔으며, 우선 기업 고객을 대상으로 API를 제공한다.",
    categoryName: "생성형 AI",
    publishedAt: new Date("2026-12-01T09:30:00Z"),
  },
  {
    url: "https://example.com/theverge/2026/12/02/quillsoft-ai-writing-assistant-realtime",
    source: "The Verge",
    originalTitle:
      "Quillsoft's new AI writing assistant can now edit your documents in real time",
    title: "퀼소프트의 새 AI 글쓰기 도우미, 문서를 실시간으로 편집한다",
    summary:
      "퀼소프트가 사용자가 문서를 쓰는 동안 문장 다듬기, 어조 변경, 요약을 실시간으로 제안하는 AI 글쓰기 도우미를 내놓았다. 변경 사항은 모두 추적되어 한 번에 되돌릴 수 있으며, 개인 사용자에게는 월 구독 방식으로 제공된다.",
    categoryName: "생성형 AI",
    publishedAt: new Date("2026-12-02T14:10:00Z"),
  },
  {
    url: "https://example.com/techcrunch/2026/12/03/voltera-raises-250m-ai-inference-chips",
    source: "TechCrunch",
    originalTitle:
      "Chip startup Voltera raises $250M to build energy-efficient AI inference chips",
    title: "칩 스타트업 볼테라, 저전력 AI 추론 칩 개발 위해 2억 5천만 달러 투자 유치",
    summary:
      "AI 칩 스타트업 볼테라가 시리즈 C 투자로 2억 5천만 달러를 유치했다. 이 회사는 데이터센터용 추론 전용 칩을 개발 중이며, 기존 GPU 대비 전력 소비를 크게 줄이는 것이 목표다. 첫 양산 제품은 내년 하반기 출시 예정이다.",
    categoryName: "AI 반도체",
    publishedAt: new Date("2026-12-03T07:45:00Z"),
  },
  {
    url: "https://example.com/theverge/2026/12/03/eu-ai-generated-content-transparency-rules",
    source: "The Verge",
    originalTitle:
      "EU lawmakers agree on new transparency rules for AI-generated content",
    title: "EU 의원들, AI 생성 콘텐츠에 대한 새 투명성 규칙 합의",
    summary:
      "유럽연합 의원들이 AI로 생성된 이미지·영상·음성에 표시(라벨)를 의무화하는 투명성 규칙에 합의했다. 플랫폼 기업은 AI 생성 콘텐츠를 탐지해 사용자에게 알려야 하며, 위반 시 과징금이 부과될 수 있다. 규칙은 단계적으로 시행된다.",
    categoryName: "AI 규제",
    publishedAt: new Date("2026-12-03T18:20:00Z"),
  },
  {
    url: "https://example.com/techcrunch/2026/12/04/handwell-humanoid-robot-warehouse-pilot",
    source: "TechCrunch",
    originalTitle:
      "Handwell's humanoid robot starts pilot shifts in European warehouses",
    title: "핸드웰의 휴머노이드 로봇, 유럽 물류창고에서 시범 근무 시작",
    summary:
      "로봇 기업 핸드웰이 자사 휴머노이드 로봇을 유럽 물류창고 두 곳에 투입해 상자 운반과 선반 정리를 맡기는 시범 운영을 시작했다. 회사는 6개월간 성능 데이터를 모은 뒤 상용 계약 여부를 결정할 계획이다.",
    categoryName: "로보틱스",
    publishedAt: new Date("2026-12-04T11:05:00Z"),
  },
];

async function seed() {
  // 1. 카테고리 삽입 (이미 있으면 건너뜀)
  await db
    .insert(categories)
    .values(categoryNames.map((name) => ({ name })))
    .onConflictDoNothing({ target: categories.name });

  // 2. 카테고리 이름 → id 매핑
  const categoryRows = await db
    .select()
    .from(categories)
    .where(inArray(categories.name, categoryNames));
  const categoryIdByName = Object.fromEntries(
    categoryRows.map((row) => [row.name, row.id])
  );

  // 3. 뉴스 삽입 (같은 URL이 있으면 건너뜀)
  await db
    .insert(articles)
    .values(
      sampleArticles.map(({ categoryName, ...article }) => ({
        ...article,
        categoryId: categoryIdByName[categoryName],
      }))
    )
    .onConflictDoNothing({ target: articles.url });

  // 4. 가져온 URL 기록 (이미 있으면 건너뜀)
  await db
    .insert(fetchedUrls)
    .values(sampleArticles.map(({ url }) => ({ url })))
    .onConflictDoNothing({ target: fetchedUrls.url });

  console.log("예제 데이터 저장 완료");
}

seed().catch((error) => {
  console.error("예제 데이터 저장 실패:", error);
  process.exit(1);
});
