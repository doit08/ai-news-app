import { Client } from "@notionhq/client";

// 노션 텍스트 조각 하나에 넣을 수 있는 최대 글자 수
const maxTextLength = 2000;

// NOTION_TOKEN으로 인증하는 노션 클라이언트 (서버에서만 쓴다)
const notion = new Client({ auth: process.env.NOTION_TOKEN });

// 데이터 소스 ID는 바뀌지 않으므로 한 번 조회한 결과를 재사용한다
let dataSourceIdPromise = null;

// NOTION_DATABASE_ID로 데이터베이스를 조회해 첫 번째 데이터 소스 ID를 얻는다
async function findDataSourceId() {
  const databaseId = process.env.NOTION_DATABASE_ID;
  if (!process.env.NOTION_TOKEN || !databaseId) {
    throw new Error("NOTION_TOKEN 또는 NOTION_DATABASE_ID 환경 변수가 설정되지 않았습니다.");
  }

  const database = await notion.databases.retrieve({ database_id: databaseId });
  const dataSourceId = database.data_sources?.[0]?.id;
  if (!dataSourceId) {
    throw new Error("노션 데이터베이스에서 데이터 소스를 찾지 못했습니다.");
  }
  return dataSourceId;
}

function getDataSourceId() {
  if (!dataSourceIdPromise) {
    // 조회에 실패하면 다음 요청에서 다시 시도하도록 캐시를 비운다
    dataSourceIdPromise = findDataSourceId().catch((error) => {
      dataSourceIdPromise = null;
      throw error;
    });
  }
  return dataSourceIdPromise;
}

// 노션 텍스트 속성 형식으로 바꾼다 (길이 제한에 맞춰 자른다)
function toRichText(text) {
  return [{ type: "text", text: { content: text.slice(0, maxTextLength) } }];
}

// 날짜를 한국 시간 기준 YYYY-MM-DD로 바꾼다
function toKoreanDate(date) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(date);
}

// 기사 하나를 노션 데이터베이스에 페이지로 만들고 페이지 ID를 돌려준다
// 속성 이름과 타입은 PRD 5.6 표와 같아야 한다
export async function createNewsPage({ titleKo, summaryKo, categoryName, originalUrl, publishedAt }) {
  const properties = {
    제목: { title: toRichText(titleKo) },
    요약: { rich_text: toRichText(summaryKo) },
    // 선택 옵션 이름에는 쉼표를 쓸 수 없어 다른 문자로 바꾼다
    카테고리: { select: { name: categoryName.replaceAll(",", "·") } },
    출처: { url: originalUrl },
  };
  // 발행일이 없는 기사는 발행일 속성을 비워 둔다
  if (publishedAt) {
    properties.발행일 = { date: { start: toKoreanDate(publishedAt) } };
  }

  const page = await notion.pages.create({
    parent: { type: "data_source_id", data_source_id: await getDataSourceId() },
    properties,
  });
  return page.id;
}

// 중복으로 만들어진 페이지를 휴지통으로 옮긴다
export async function trashPage(pageId) {
  await notion.pages.update({ page_id: pageId, in_trash: true });
}
