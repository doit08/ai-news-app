import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { categories } from "@/db/schema";
import { parseCategoryInput, readJsonBody } from "@/lib/categoryInput";

// 경로의 id를 양의 정수로 바꾼다 (잘못된 값이면 null)
async function getCategoryId(params) {
  const { id } = await params;
  const categoryId = Number(id);
  return Number.isInteger(categoryId) && categoryId > 0 ? categoryId : null;
}

const notFoundResponse = () => Response.json({ error: "카테고리를 찾을 수 없습니다." }, { status: 404 });

// 카테고리 수정: { name, description }
export async function PATCH(request, { params }) {
  const categoryId = await getCategoryId(params);
  if (!categoryId) return notFoundResponse();

  const { value, error } = parseCategoryInput(await readJsonBody(request));
  if (error) return Response.json({ error }, { status: 400 });

  try {
    // 다른 카테고리가 같은 이름을 쓰고 있으면 막는다
    const [duplicate] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(and(eq(categories.name, value.name), ne(categories.id, categoryId)));
    if (duplicate) {
      return Response.json({ error: `'${value.name}' 카테고리가 이미 있습니다.` }, { status: 409 });
    }

    const [updated] = await db
      .update(categories)
      .set(value)
      .where(eq(categories.id, categoryId))
      .returning({ id: categories.id, name: categories.name, description: categories.description });

    if (!updated) return notFoundResponse();
    return Response.json({ category: updated });
  } catch (error) {
    console.error("카테고리를 수정하지 못했습니다.", error);
    return Response.json({ error: "카테고리를 수정하지 못했습니다." }, { status: 500 });
  }
}

// 카테고리 삭제: 이 카테고리의 뉴스는 FK(on delete set null) 덕분에 미분류가 된다
export async function DELETE(request, { params }) {
  const categoryId = await getCategoryId(params);
  if (!categoryId) return notFoundResponse();

  try {
    const [deleted] = await db
      .delete(categories)
      .where(eq(categories.id, categoryId))
      .returning({ id: categories.id });

    if (!deleted) return notFoundResponse();
    return Response.json({ deletedId: deleted.id });
  } catch (error) {
    console.error("카테고리를 삭제하지 못했습니다.", error);
    return Response.json({ error: "카테고리를 삭제하지 못했습니다." }, { status: 500 });
  }
}
