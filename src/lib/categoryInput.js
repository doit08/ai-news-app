// 카테고리 입력값 검사 (추가·수정 API에서 함께 쓴다)

// 이름과 설명의 최대 길이 (글자 수)
export const maxNameLength = 30;
export const maxDescriptionLength = 200;
// 카테고리 없는 뉴스를 가리키는 이름이라 카테고리 이름으로 쓸 수 없다
const reservedNames = ["미분류", "전체"];

// 요청 본문에서 이름과 설명을 꺼내 검사한다
// 반환값: { value: { name, description } } 또는 { error: "안내 문구" }
export function parseCategoryInput(body) {
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const descriptionText = typeof body?.description === "string" ? body.description.trim() : "";

  if (!name) return { error: "카테고리 이름을 입력해 주세요." };
  if (name.length > maxNameLength) return { error: `이름은 ${maxNameLength}자 이하로 입력해 주세요.` };
  if (reservedNames.includes(name)) return { error: `'${name}'은(는) 카테고리 이름으로 쓸 수 없습니다.` };
  if (descriptionText.length > maxDescriptionLength) {
    return { error: `설명은 ${maxDescriptionLength}자 이하로 입력해 주세요.` };
  }

  // 빈 설명은 null로 저장한다
  return { value: { name, description: descriptionText || null } };
}

// JSON 본문을 읽고, 형식이 잘못되면 null을 돌려준다
export async function readJsonBody(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
