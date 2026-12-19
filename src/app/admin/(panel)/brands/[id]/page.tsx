import { notFound } from "next/navigation";
import Link from "next/link";
import { adminDb } from "@/lib/admin/db";
import type { Brand } from "@/types/models";
import { Card, Check, F, PageHeader, inputCls, textareaCls } from "@/components/admin/ui";
import { AdminForm, SubmitButton } from "@/components/admin/admin-form";
import { ImageField } from "@/components/admin/image-field";
import { deleteBrand, saveBrand } from "../actions";

export default async function BrandEditPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const { id } = await params;
  const { created } = await searchParams;
  const { db } = await adminDb();
  const isNew = id === "new";
  let brand: Partial<Brand> = { is_active: true };
  let aliases: string[] = [];
  if (!isNew) {
    const { data } = await db.from("brands").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    brand = data as Brand;
    const { data: al } = await db.from("brand_aliases").select("alias").eq("brand_id", id);
    aliases = (al ?? []).map((a) => a.alias);
  }

  return (
    <>
      <PageHeader title={isNew ? "브랜드 추가" : brand.name!} actions={<Link href="/admin/brands" className="text-[13px] text-warmgrey hover:text-ink">← 목록</Link>} />
      {created && <p className="mb-4 text-[13px] text-success">브랜드를 추가했습니다.</p>}
      <AdminForm action={saveBrand.bind(null, isNew ? null : id)} className="space-y-6">
        <Card>
          <div className="grid gap-4 md:grid-cols-2">
            <F label="영문 브랜드명" required><input name="name" defaultValue={brand.name} className={inputCls} placeholder="CHANEL" required /></F>
            <F label="한글 브랜드명" required><input name="name_ko" defaultValue={brand.name_ko} className={inputCls} placeholder="샤넬" required /></F>
            <F label="주소(slug)" hint="비워 두면 영문명으로 자동 생성 (예: /brands/chanel)"><input name="slug" defaultValue={brand.slug} className={inputCls} /></F>
            <F label="국가"><input name="country" defaultValue={brand.country ?? ""} className={inputCls} placeholder="France" /></F>
            <F label="검색 별칭" hint="쉼표로 구분 (예: 샤넬, chanel, 샤넬백)" className="md:col-span-2"><input name="aliases" defaultValue={aliases.join(", ")} className={inputCls} /></F>
            <F label="소개" className="md:col-span-2"><textarea name="description" defaultValue={brand.description ?? ""} className={textareaCls} /></F>
          </div>
          <div className="mt-4"><ImageField name="cover_image_url" folder="brands" defaultValue={brand.cover_image_url} label="브랜드 커버 이미지 (선택)" /></div>
          <p className="mt-2 text-[12px] text-warmgrey">브랜드 공식 로고·이미지는 사용 권한이 있는 경우에만 올려 주세요.</p>
          <div className="mt-4 flex flex-wrap gap-6">
            <Check name="is_active" label="쇼핑몰에 노출" defaultChecked={brand.is_active} />
            <Check name="is_popular" label="인기 브랜드" defaultChecked={brand.is_popular} />
          </div>
        </Card>
        <SubmitButton>{isNew ? "추가" : "저장"}</SubmitButton>
      </AdminForm>
      {!isNew && (
        <AdminForm action={deleteBrand.bind(null, id)} className="mt-10 border-t border-line pt-6">
          <SubmitButton variant="danger" confirm="이 브랜드를 삭제할까요?">브랜드 삭제</SubmitButton>
        </AdminForm>
      )}
    </>
  );
}
