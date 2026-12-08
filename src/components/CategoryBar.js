import Link from "next/link";
import { buildDashboardHref } from "@/lib/search";

// 칩 공통 클래스
const chipBase =
  "rounded-full px-3.5 py-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";
const chipSelected = `${chipBase} bg-zinc-900 text-white`;
const chipDefault = `${chipBase} border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100`;

// 카테고리 바 (ui.md 4.3): 전체 → 카테고리 목록 → 카테고리 추가 버튼
export default function CategoryBar({ categoryList, selectedId, totalCount, query }) {
  return (
    <nav aria-label="카테고리" className="flex min-w-0 flex-wrap items-center gap-2 lg:flex-1">
      <CategoryChip
        href={buildDashboardHref({ query })}
        label="전체"
        count={totalCount}
        isSelected={selectedId === null}
      />
      {categoryList.map((category) => (
        <CategoryChip
          key={category.id}
          href={buildDashboardHref({ categoryId: category.id, query })}
          label={category.name}
          count={category.count}
          isSelected={selectedId === category.id}
        />
      ))}

      {/* 카테고리 추가 기능은 아직 구현 전 */}
      <button
        type="button"
        disabled
        title="준비 중인 기능입니다"
        className="inline-flex cursor-not-allowed items-center gap-1 rounded-full border border-dashed border-zinc-300 px-3.5 py-1.5 text-sm font-medium text-zinc-500"
      >
        <span aria-hidden="true">+</span> 카테고리 추가
      </button>
    </nav>
  );
}

// 카테고리 칩 하나: 링크로 필터를 바꿈
function CategoryChip({ href, label, count, isSelected }) {
  return (
    <Link
      href={href}
      aria-current={isSelected ? "page" : undefined}
      className={isSelected ? chipSelected : chipDefault}
    >
      {label}
      <span className={`ml-1 text-xs ${isSelected ? "text-zinc-300" : "text-zinc-400"}`}>
        {count}
      </span>
    </Link>
  );
}
