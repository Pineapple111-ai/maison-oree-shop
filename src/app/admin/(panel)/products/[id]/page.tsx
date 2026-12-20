import { notFound } from "next/navigation";
import Link from "next/link";
import { adminDb } from "@/lib/admin/db";
import { GENDER_KO, SALE_STATUS } from "@/lib/admin/labels";
import { COLORS } from "@/data/mock/products";
import type { Brand, Category, Product, ProductImage, ProductOption, ProductVariant } from "@/types/models";
import { Card, Check, F, PageHeader, inputCls, textareaCls } from "@/components/admin/ui";
import { AdminForm, SubmitButton } from "@/components/admin/admin-form";
import { GalleryField } from "@/components/admin/image-field";
import { VariantEditor, type ColorValue, type VariantState } from "@/components/admin/variant-editor";
import { deleteProductAction, saveProductAction } from "../actions";

const palette: ColorValue[] = Object.entries(COLORS).map(([value, c]) => ({ value, label: c.label, swatch: c.swatch }));

function catLabel(c: Category, byId: Map<string, Category>): string {
  const names: string[] = [];
  let cur: Category | undefined = c;
  while (cur) {
    names.unshift(cur.name);
    cur = cur.parent_id ? byId.get(cur.parent_id) : undefined;
  }
  return names.join(" › ");
}

export default async function ProductEditPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const { id } = await params;
  const { created } = await searchParams;
  const { db } = await adminDb();
  const isNew = id === "new";

  const [{ data: brandRows }, { data: catRows }] = await Promise.all([
    db.from("brands").select("*").order("name"),
    db.from("categories").select("*").order("path"),
  ]);
  const brands = (brandRows ?? []) as Brand[];
  const cats = (catRows ?? []) as Category[];
  const catById = new Map(cats.map((c) => [c.id, c]));
  const leafCats = cats.filter((c) => !cats.some((x) => x.parent_id === c.id)).map((c) => ({ ...c, label: catLabel(c, catById) })).sort((a, b) => a.label.localeCompare(b.label, "ko"));

  let p: Partial<Product> = { status: "on_sale", gender: "women", is_sample: false };
  let images: ProductImage[] = [];
  let variantState: VariantState = { colors: [], sizes: [], stock: {} };
  let extraCats: string[] = [];

  if (!isNew) {
    const { data } = await db.from("products").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    p = data as Product;
    const [{ data: imgs }, { data: opts }, { data: vars }, { data: pcs }] = await Promise.all([
      db.from("product_images").select("*").eq("product_id", id).order("display_order"),
      db.from("product_options").select("*").eq("product_id", id),
      db.from("product_variants").select("*").eq("product_id", id),
      db.from("product_categories").select("category_id").eq("product_id", id),
    ]);
    images = (imgs ?? []) as ProductImage[];
    const options = (opts ?? []) as ProductOption[];
    const colorOpt = options.find((o) => o.name === "color");
    const sizeOpt = options.find((o) => o.name === "size");
    variantState = {
      colors: (colorOpt?.values ?? []).map((v) => ({ value: v.value, label: v.label, swatch: v.swatch ?? "#cccccc" })),
      sizes: (sizeOpt?.values ?? []).map((v) => v.value),
      stock: Object.fromEntries(((vars ?? []) as ProductVariant[]).map((v) => [`${v.options.color}|${v.options.size}`, v.stock])),
    };
    extraCats = (pcs ?? []).map((x) => x.category_id).filter((c) => c !== p.primary_category_id);
  }

  const gallery = images.filter((i) => i.kind === "gallery").map((i) => i.url);
  const detail = images.filter((i) => i.kind === "detail").map((i) => i.url);
  if (!isNew && !gallery.length && p.thumbnail_url) gallery.push(p.thumbnail_url);

  return (
    <>
      <PageHeader
        title={isNew ? "상품 등록" : p.name!}
        desc={isNew ? undefined : p.code}
        actions={
          <>
            {!isNew && p.status !== "hidden" && <a href={`/products/${p.slug}`} target="_blank" className="flex h-10 items-center text-[13px] text-warmgrey hover:text-ink">쇼핑몰에서 보기 ↗</a>}
            <Link href="/admin/products" className="flex h-10 items-center text-[13px] text-warmgrey hover:text-ink">← 목록</Link>
          </>
        }
      />
      {created && <p className="mb-4 text-[13px] text-success">상품을 등록했습니다.</p>}

      <AdminForm action={saveProductAction.bind(null, isNew ? null : id)} className="space-y-6">
        <Card title="기본 정보">
          <div className="grid gap-4 md:grid-cols-2">
            <F label="브랜드" required>
              <select name="brand_id" defaultValue={p.brand_id ?? ""} className={inputCls} required>
                <option value="">선택</option>
                {brands.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.name_ko})</option>)}
              </select>
            </F>
            <F label="상품코드" hint="비워 두면 자동 생성됩니다"><input name="code" defaultValue={p.code} className={inputCls} placeholder="MO-26-XXXXXX" /></F>
            <F label="상품명 (한글)" required className="md:col-span-2"><input name="name" defaultValue={p.name} className={inputCls} required /></F>
            <F label="상품명 (영문)" className="md:col-span-2"><input name="name_en" defaultValue={p.name_en} className={inputCls} /></F>
            <F label="대표 카테고리" required>
              <select name="primary_category_id" defaultValue={p.primary_category_id ?? ""} className={inputCls} required>
                <option value="">선택</option>
                {leafCats.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </F>
            <F label="성별">
              <select name="gender" defaultValue={p.gender} className={inputCls}>
                {Object.entries(GENDER_KO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </F>
            <F label="추가 카테고리" hint="여러 카테고리에 함께 보이게 하려면 선택 (Ctrl/⌘ + 클릭)" className="md:col-span-2">
              <select name="extra_category_ids" multiple defaultValue={extraCats} className="h-28 w-full border border-line p-1 text-[13px]">
                {leafCats.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </F>
          </div>
        </Card>

        <Card title="가격 · 판매 상태">
          <div className="grid gap-4 md:grid-cols-3">
            <F label="정상가 (원)" hint="할인 전 가격. 판매가보다 높으면 할인율이 표시됩니다"><input name="list_price" inputMode="numeric" defaultValue={p.list_price} className={inputCls} /></F>
            <F label="판매가 (원)" required><input name="sale_price" inputMode="numeric" defaultValue={p.sale_price} className={inputCls} required /></F>
            <F label="판매 상태">
              <select name="status" defaultValue={p.status} className={inputCls}>
                {Object.entries(SALE_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </F>
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            <Check name="is_new" label="신상품" defaultChecked={p.is_new} />
            <Check name="is_best" label="베스트" defaultChecked={p.is_best} />
            <Check name="is_recommended" label="추천" defaultChecked={p.is_recommended} />
            <Check name="is_sample" label="샘플 상품 ([샘플] 표시, 검색엔진 제외)" defaultChecked={p.is_sample} />
          </div>
        </Card>

        <Card title="상품 이미지" desc="첫 번째 이미지가 대표 이미지, 두 번째는 목록에서 마우스를 올렸을 때 보이는 이미지입니다. 직접 촬영했거나 사용 권한이 있는 이미지만 올려 주세요.">
          <GalleryField name="images" folder="products" defaultValue={gallery} />
        </Card>

        <Card title="옵션 · 재고">
          <VariantEditor name="variants" palette={palette} initial={variantState} />
        </Card>

        <Card title="상세 설명">
          <div className="grid gap-4">
            <F label="상품 설명"><textarea name="description" defaultValue={p.description} className={textareaCls + " min-h-40"} /></F>
            <div className="grid gap-4 md:grid-cols-2">
              <F label="소재" hint="쉼표로 구분 (예: 카프스킨, 코튼)"><input name="materials" defaultValue={(p.materials ?? []).join(", ")} className={inputCls} /></F>
              <F label="검색 태그" hint="쉼표로 구분 — 검색에 사용됩니다"><input name="tags" defaultValue={(p.tags ?? []).join(", ")} className={inputCls} /></F>
            </div>
            <F label="취급 주의사항"><input name="care" defaultValue={p.care ?? ""} className={inputCls} /></F>
            <div>
              <p className="mb-2 text-[13px] font-medium text-charcoal">상세 이미지 (상품 설명 아래에 순서대로 표시)</p>
              <GalleryField name="detail_images" folder="products/detail" defaultValue={detail} />
            </div>
          </div>
        </Card>

        <div className="sticky bottom-0 -mx-4 border-t border-line bg-white/95 px-4 py-3 backdrop-blur md:mx-0 md:border md:px-6">
          <SubmitButton className="w-full md:w-auto">{isNew ? "상품 등록" : "저장"}</SubmitButton>
        </div>
      </AdminForm>

      {!isNew && (
        <AdminForm action={deleteProductAction.bind(null, id)} className="mt-10 border-t border-line pt-6">
          <p className="mb-2 text-[12px] text-warmgrey">판매를 멈추려면 삭제 대신 판매 상태를 &lsquo;숨김&rsquo;으로 바꾸는 것을 권장합니다.</p>
          <SubmitButton variant="danger" confirm="이 상품을 완전히 삭제할까요? 되돌릴 수 없습니다.">상품 삭제</SubmitButton>
        </AdminForm>
      )}
    </>
  );
}
