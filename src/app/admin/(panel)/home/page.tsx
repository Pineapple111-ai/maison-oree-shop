import type { Metadata } from "next";
import { adminDb } from "@/lib/admin/db";
import { GENDER_KO, GROUP_KO } from "@/lib/admin/labels";
import type { Collection, HomepageSection } from "@/types/models";
import { Card, Check, F, PageHeader, inputCls } from "@/components/admin/ui";
import { AdminForm, SubmitButton } from "@/components/admin/admin-form";
import { SortableList } from "@/components/admin/sortable-list";
import { deleteSection, saveSection, saveSectionOrder } from "./actions";

export const metadata: Metadata = { title: "메인 화면 구성" };

const TYPE_KO: Record<string, string> = {
  hero: "이벤트 배너 슬라이드", category_shortcuts: "카테고리 바로가기", popular_brands: "입점 브랜드 목록", product_grid: "상품 (격자)",
  product_carousel: "상품 (가로 슬라이드)", editorial: "기획전 카드", review_board: "리뷰 게시판", all_products: "전체 상품 + 더보기",
  recently_viewed: "최근 본 상품", notice_bar: "띠 공지",
};
const SORTS = { popular: "인기순", newest: "최신순", recommended: "추천순", price_asc: "낮은 가격순", price_desc: "높은 가격순", reviews: "리뷰 많은순" };

function SourceFields({ s, collections }: { s?: HomepageSection; collections: Collection[] }) {
  const src = s?.source;
  return (
    <div className="grid gap-3 border border-line bg-ivory/50 p-3 md:col-span-2 md:grid-cols-4">
      <F label="상품 가져오기">
        <select name="source_kind" defaultValue={src?.kind ?? "collection"} className={inputCls}>
          <option value="collection">기획전/컬렉션에서</option>
          <option value="query">조건으로</option>
        </select>
      </F>
      <F label="컬렉션 (기획전에서 선택 시)">
        <select name="source_slug" defaultValue={src?.kind === "collection" ? src.slug : "best"} className={inputCls}>
          {collections.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
        </select>
      </F>
      <F label="상품군 (조건)">
        <select name="source_group" defaultValue={src?.kind === "query" ? src.group ?? "" : ""} className={inputCls}>
          <option value="">전체</option>
          {Object.entries(GROUP_KO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </F>
      <F label="성별 · 정렬 (조건)">
        <div className="flex gap-1">
          <select name="source_gender" defaultValue={src?.kind === "query" ? src.gender ?? "" : ""} className={inputCls}>
            <option value="">전체</option>
            {Object.entries(GENDER_KO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select name="source_sort" defaultValue={src?.kind === "query" ? src.sort ?? "popular" : "popular"} className={inputCls}>
            {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </F>
    </div>
  );
}

function SectionForm({ s, collections }: { s?: HomepageSection; collections: Collection[] }) {
  const isProduct = !s || s.type === "product_grid" || s.type === "product_carousel";
  return (
    <AdminForm action={saveSection.bind(null, s?.id ?? null)} className="grid gap-3 md:grid-cols-2">
      {!s && (
        <F label="형태">
          <select name="type" className={inputCls}>
            <option value="product_grid">상품 (격자)</option>
            <option value="product_carousel">상품 (가로 슬라이드)</option>
          </select>
        </F>
      )}
      {s && <input type="hidden" name="type" value={s.type} />}
      <F label="제목"><input name="title" defaultValue={s?.title ?? ""} className={inputCls} /></F>
      <F label="영문 제목"><input name="title_en" defaultValue={s?.title_en ?? ""} className={inputCls} /></F>
      <F label="보여줄 개수"><input name="limit" inputMode="numeric" defaultValue={s?.limit ?? 10} className={inputCls} /></F>
      <F label="전체보기 주소"><input name="view_all_url" defaultValue={s?.view_all_url ?? ""} className={inputCls} placeholder="/collections/best" /></F>
      {isProduct && <SourceFields s={s} collections={collections} />}
      <div className="flex flex-wrap items-center gap-4 md:col-span-2">
        <Check name="is_active" label="메인에 노출" defaultChecked={s?.is_active ?? true} />
        <SubmitButton variant="outline">{s ? "저장" : "섹션 추가"}</SubmitButton>
      </div>
    </AdminForm>
  );
}

export default async function HomeSectionsPage() {
  const { db } = await adminDb();
  const [{ data }, { data: cols }] = await Promise.all([
    db.from("homepage_sections").select("*").order("display_order"),
    db.from("collections").select("*").order("display_order"),
  ]);
  const sections = (data ?? []) as HomepageSection[];
  const collections = (cols ?? []) as Collection[];
  return (
    <>
      <PageHeader title="메인 화면 구성" desc="메인 화면에 보이는 영역의 순서와 노출 여부를 정합니다. 배너 문구는 '배너' 메뉴에서 고칩니다." />
      <Card title="순서">
        <SortableList
          onSave={saveSectionOrder}
          items={sections.map((s) => ({ id: s.id, title: s.title || TYPE_KO[s.type] || s.type, sub: TYPE_KO[s.type], muted: !s.is_active, tags: s.is_active ? [] : ["숨김"] }))}
        />
      </Card>
      <div className="mt-6 space-y-4">
        {sections.map((s) => (
          <Card key={s.id} title={s.title || TYPE_KO[s.type]} desc={TYPE_KO[s.type]}
            actions={(s.type === "product_grid" || s.type === "product_carousel") && (
              <AdminForm action={deleteSection.bind(null, s.id)}><SubmitButton variant="danger" className="h-8 px-3" confirm="이 섹션을 삭제할까요?">삭제</SubmitButton></AdminForm>
            )}>
            <SectionForm s={s} collections={collections} />
          </Card>
        ))}
        <Card title="+ 상품 섹션 추가" desc="원하는 기획전이나 조건의 상품을 메인에 추가로 보여줍니다.">
          <SectionForm collections={collections} />
        </Card>
      </div>
    </>
  );
}
