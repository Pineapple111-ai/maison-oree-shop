import { notFound } from "next/navigation";
import Link from "next/link";
import { adminDb } from "@/lib/admin/db";
import { toKstInput } from "@/lib/admin/form";
import type { Collection } from "@/types/models";
import { Card, Check, F, PageHeader, inputCls, textareaCls } from "@/components/admin/ui";
import { AdminForm, SubmitButton } from "@/components/admin/admin-form";
import { ImageField } from "@/components/admin/image-field";
import { deleteCollection, saveCollection } from "../actions";

export default async function CollectionEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db } = await adminDb();
  const isNew = id === "new";
  let c: Partial<Collection> = { is_active: true, rule: "manual", kind: "exhibition" };
  let items: { code: string; name: string; thumbnail_url: string }[] = [];
  if (!isNew) {
    const { data } = await db.from("collections").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    c = data as Collection;
    const { data: cps } = await db.from("collection_products").select("display_order, products(code, name, thumbnail_url)").eq("collection_id", id).order("display_order");
    items = (cps ?? []).map((r) => r.products as unknown as { code: string; name: string; thumbnail_url: string }).filter(Boolean);
  }
  const system = c.kind === "system";
  return (
    <>
      <PageHeader title={isNew ? "기획전 만들기" : c.title!} desc={isNew ? undefined : `/collections/${c.slug}`} actions={<Link href="/admin/collections" className="text-[13px] text-warmgrey hover:text-ink">← 목록</Link>} />
      <AdminForm action={saveCollection.bind(null, isNew ? null : id)} className="space-y-6">
        <Card>
          <div className="grid gap-4 md:grid-cols-2">
            <F label="제목" required><input name="title" defaultValue={c.title} className={inputCls} required /></F>
            <F label="영문 제목"><input name="title_en" defaultValue={c.title_en} className={inputCls} placeholder="RESORT EDIT" /></F>
            {!system && <F label="주소(slug)" hint="비우면 영문 제목으로 자동 생성"><input name="slug" defaultValue={c.slug} className={inputCls} /></F>}
            <F label="부제목"><input name="subtitle" defaultValue={c.subtitle ?? ""} className={inputCls} /></F>
            <F label="설명" className="md:col-span-2"><textarea name="description" defaultValue={c.description ?? ""} className={textareaCls} /></F>
            <F label="시작 일시 (비우면 바로)"><input type="datetime-local" name="starts_at" defaultValue={toKstInput(c.starts_at)} className={inputCls} /></F>
            <F label="종료 일시 (비우면 계속)"><input type="datetime-local" name="ends_at" defaultValue={toKstInput(c.ends_at)} className={inputCls} /></F>
          </div>
          <div className="mt-4"><ImageField name="cover_image_url" folder="collections" defaultValue={c.cover_image_url} label="커버 이미지" /></div>
          <div className="mt-4"><Check name="is_active" label="노출" defaultChecked={c.is_active} /></div>
        </Card>
        {c.rule === "manual" ? (
          <Card title="상품 구성" desc="상품코드를 한 줄에 하나씩, 보여줄 순서대로 입력하세요. (상품 관리 목록에서 코드를 복사할 수 있습니다)">
            <div className="grid gap-4 md:grid-cols-2">
              <textarea name="codes" defaultValue={items.map((i) => i.code).join("\n")} className={textareaCls + " min-h-72 font-mono text-[13px]"} />
              <ul className="max-h-80 space-y-1 overflow-auto text-[13px]">
                {items.map((i, k) => (
                  <li key={i.code} className="flex items-center gap-2">
                    <span className="w-6 text-right text-mute">{k + 1}</span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {i.thumbnail_url && <img src={i.thumbnail_url} alt="" className="size-8 object-cover" />}
                    <span className="truncate">{i.name}</span>
                  </li>
                ))}
                {!items.length && <li className="text-warmgrey">아직 상품이 없습니다.</li>}
              </ul>
            </div>
          </Card>
        ) : (
          <Card><p className="text-[13px] text-warmgrey">이 컬렉션은 상품 표시(신상품/베스트/추천/할인/남녀공용)에 따라 자동으로 채워집니다.</p></Card>
        )}
        <SubmitButton>{isNew ? "만들기" : "저장"}</SubmitButton>
      </AdminForm>
      {!isNew && !system && (
        <AdminForm action={deleteCollection.bind(null, id)} className="mt-10 border-t border-line pt-6">
          <SubmitButton variant="danger" confirm="이 기획전을 삭제할까요?">기획전 삭제</SubmitButton>
        </AdminForm>
      )}
    </>
  );
}
