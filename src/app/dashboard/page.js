import { Suspense } from "react";
import { connection } from "next/server";
import { getArticles, getCategories } from "@/lib/articles";
import CategoryBar from "@/components/CategoryBar";
import NewsCard from "@/components/NewsCard";

export const metadata = {
  title: "뉴스 대시보드 | AI 뉴스 수집기",
};

// 뉴스 대시보드 (로그인 확인은 proxy에서 처리)
export default function DashboardPage({ searchParams }) {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      {/* 페이지 제목: 정적이므로 바로 표시됨 */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">뉴스 대시보드</h1>
          <p className="mt-1 text-sm text-zinc-500">
            TechCrunch, The Verge의 AI 뉴스를 한국어로 요약해 보여줍니다.
          </p>
        </div>
        {/* 뉴스 가져오기 기능은 아직 구현 전 */}
        <button
          type="button"
          disabled
          title="준비 중인 기능입니다"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          뉴스 가져오기
        </button>
      </div>

      {/* DB 데이터는 요청마다 새로 읽으므로 Suspense 안에서 스트리밍 */}
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

// 카테고리 바와 뉴스 카드 목록
async function DashboardContent({ searchParams }) {
  // 빌드 시점이 아닌 요청 시점에 DB를 읽도록 함
  await connection();

  const { category } = await searchParams;
  const [articleList, categoryRows] = await Promise.all([
    getArticles(),
    getCategories(),
  ]);

  // 카테고리별 뉴스 개수
  const countMap = new Map();
  for (const article of articleList) {
    if (article.categoryId === null) continue;
    countMap.set(article.categoryId, (countMap.get(article.categoryId) ?? 0) + 1);
  }
  const categoryList = categoryRows.map((row) => ({
    ...row,
    count: countMap.get(row.id) ?? 0,
  }));

  // 선택된 카테고리 (없거나 잘못된 값이면 전체)
  const parsedId = Number(category);
  const selectedId = categoryList.some((row) => row.id === parsedId) ? parsedId : null;
  const visibleArticles =
    selectedId === null
      ? articleList
      : articleList.filter((article) => article.categoryId === selectedId);

  return (
    <>
      <CategoryBar
        categoryList={categoryList}
        selectedId={selectedId}
        totalCount={articleList.length}
      />

      {visibleArticles.length === 0 ? (
        <EmptyState isFiltered={selectedId !== null} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleArticles.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </>
  );
}

// 빈 상태 (ui.md 5.1)
function EmptyState({ isFiltered }) {
  return (
    <div className="rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
      <p className="text-base font-medium text-zinc-900">
        {isFiltered ? "이 카테고리에는 아직 뉴스가 없어요" : "아직 저장된 뉴스가 없어요"}
      </p>
      {!isFiltered && (
        <p className="mt-1 text-sm text-zinc-500">
          뉴스를 가져와 저장하면 이곳에 최신 순으로 표시됩니다.
        </p>
      )}
    </div>
  );
}

// 불러오는 중 (ui.md 5.2)
function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="뉴스를 불러오는 중">
      <div className="flex gap-2">
        {["w-16", "w-20", "w-20", "w-16"].map((widthClass, index) => (
          <div key={index} className={`h-8 ${widthClass} animate-pulse rounded-full bg-zinc-200`} />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="animate-pulse rounded-xl border border-zinc-200 bg-white p-5">
            <div className="h-4 w-24 rounded bg-zinc-200" />
            <div className="mt-4 h-5 w-3/4 rounded bg-zinc-200" />
            <div className="mt-3 space-y-2">
              <div className="h-3 rounded bg-zinc-100" />
              <div className="h-3 rounded bg-zinc-100" />
              <div className="h-3 w-2/3 rounded bg-zinc-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
