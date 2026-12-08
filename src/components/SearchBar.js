import Form from "next/form";
import Link from "next/link";

// 버튼과 링크 공통 포커스 표시
const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";

// 키워드 검색창 (ui.md 4.6): 검색 버튼이나 Enter로 제출하면 ?q=검색어 주소로 이동
export default function SearchBar({ query, selectedId, resetHref }) {
  return (
    <Form action="/dashboard" role="search" className="flex items-center justify-end gap-2 lg:shrink-0">
      {/* 검색해도 선택한 카테고리는 유지 */}
      {selectedId !== null && <input type="hidden" name="category" value={selectedId} />}

      {/* 주소의 검색어가 바뀌면 입력창도 새 값으로 다시 그리도록 key 지정 */}
      <input
        key={query}
        type="search"
        name="q"
        defaultValue={query}
        aria-label="뉴스 검색어"
        placeholder="키워드로 뉴스 검색"
        className="min-w-0 flex-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 sm:max-w-xs lg:w-56 lg:flex-none"
      />
      <button
        type="submit"
        className={`shrink-0 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 ${focusRing}`}
      >
        검색
      </button>

      {query && (
        <Link
          href={resetHref}
          className={`shrink-0 rounded px-2 text-sm font-medium text-zinc-500 hover:text-zinc-800 ${focusRing}`}
        >
          초기화
        </Link>
      )}
    </Form>
  );
}
