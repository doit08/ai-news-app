import { asc } from "drizzle-orm";
import { db } from "@/db";
import { categories } from "@/db/schema";
import { parseCategoryInput, readJsonBody } from "@/lib/categoryInput";

// 카테고리 목록 (등록한 순서)
export async function GET() {
  try {
    const categoryList = await db
      .select({ id: categories.id, name: categories.name, description: categories.description })
      .from(categories)
      .orderBy(asc(categories.id));
    return Response.json({ categories: categoryList });
  } catch (error) {
    console.error("카테고리 목록을 불러오지 못했습니다.", error);
    return Response.json({ error: "카테고리 목록을 불러오지 못했습니다." }, { status: 500 });
  }
}

// 카테고리 추가: { name, description }
export async function POST(request) {
  const { value, error } = parseCategoryInput(await readJsonBody(request));
  if (error) return Response.json({ error }, { status: 400 });

  try {
    // 이름이 겹치면 아무것도 넣지 않고 빈 배열을 돌려받는다
    const [created] = await db
      .insert(categories)
      .values(value)
      .onConflictDoNothing({ target: categories.name })
      .returning({ id: categories.id, name: categories.name, description: categories.description });

    if (!created) {
      return Response.json({ error: `'${value.name}' 카테고리가 이미 있습니다.` }, { status: 409 });
    }
    return Response.json({ category: created }, { status: 201 });
  } catch (error) {
    console.error("카테고리를 추가하지 못했습니다.", error);
    return Response.json({ error: "카테고리를 추가하지 못했습니다." }, { status: 500 });
  }
}
