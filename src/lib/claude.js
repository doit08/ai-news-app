import Anthropic from "@anthropic-ai/sdk";

// 번역·요약·분류에 쓰는 모델 (PRD 4장)
const model = "claude-sonnet-5-5";
// 분류 결과가 목록에 없을 때 쓰는 이름
export const uncategorizedName = "미분류";

// ANTHROPIC_API_KEY 환경 변수를 자동으로 읽는다
const client = new Anthropic();

// 카테고리 목록을 프롬프트에 넣을 문장으로 만든다
function formatCategories(categories) {
  if (categories.length === 0) return "(등록된 카테고리 없음)";
  return categories
    .map((category) => `- ${category.name}${category.description ? `: ${category.description}` : ""}`)
    .join("\n");
}

// 번역·요약 규칙과 카테고리 목록을 담은 시스템 프롬프트
function buildSystemPrompt(categories) {
  return `당신은 해외 AI 뉴스를 한국 독자에게 전달하는 편집자입니다.
영어 기사의 제목과 본문 일부를 받아 다음을 만듭니다.

1. titleKo: 자연스러운 한국어 기사 제목. 직역보다 뜻이 잘 전달되는 표현을 고릅니다.
2. summaryKo: 핵심 내용을 담은 한국어 요약 3~4문장. 기사에 없는 내용은 추측해서 덧붙이지 않습니다.
3. category: 아래 카테고리 중 기사에 가장 잘 맞는 이름 하나. 맞는 것이 없으면 "${uncategorizedName}".

회사, 제품, 모델 이름 같은 고유명사는 원문 표기를 그대로 둡니다(예: OpenAI, Claude, GPT).

카테고리 목록 (이름: 설명):
${formatCategories(categories)}`;
}

// 응답 JSON 스키마: category는 등록된 이름과 '미분류' 중 하나로 제한한다
function buildSchema(categories) {
  return {
    type: "object",
    properties: {
      titleKo: { type: "string" },
      summaryKo: { type: "string" },
      category: { type: "string", enum: [...categories.map((category) => category.name), uncategorizedName] },
    },
    required: ["titleKo", "summaryKo", "category"],
    additionalProperties: false,
  };
}

// 기사 하나를 한국어로 번역·요약하고 카테고리를 고른다
// 반환값: { titleKo, summaryKo, categoryName } (categoryName이 null이면 미분류)
export async function processArticle(article, categories) {
  const response = await client.beta.messages.create({
    model,
    max_tokens: 4000,
    // 거절되면 서버가 다른 모델로 다시 처리한다
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    // 단순 작업이라 낮은 effort로 비용과 시간을 줄인다
    output_config: {
      effort: "low",
      format: { type: "json_schema", schema: buildSchema(categories) },
    },
    system: buildSystemPrompt(categories),
    messages: [
      {
        role: "user",
        content: `제목: ${article.originalTitle}\n\n본문 일부:\n${article.summary || "(본문 없음)"}`,
      },
    ],
  });

  if (response.stop_reason === "refusal") {
    throw new Error(`Claude가 기사 처리를 거절했습니다: ${article.originalUrl}`);
  }
  if (response.stop_reason === "max_tokens") {
    throw new Error(`Claude 응답이 길이 제한에 걸려 잘렸습니다: ${article.originalUrl}`);
  }

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock) {
    throw new Error(`Claude 응답에 텍스트가 없습니다: ${article.originalUrl}`);
  }

  const result = JSON.parse(textBlock.text);
  const titleKo = result.titleKo?.trim();
  const summaryKo = result.summaryKo?.trim();
  if (!titleKo || !summaryKo) {
    throw new Error(`Claude 응답에 제목이나 요약이 비어 있습니다: ${article.originalUrl}`);
  }

  // 스키마로 막았더라도 목록에 없는 이름이면 미분류로 처리한다
  const isKnown = categories.some((category) => category.name === result.category);
  return { titleKo, summaryKo, categoryName: isKnown ? result.category : null };
}
