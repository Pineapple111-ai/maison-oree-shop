import { notFound } from "next/navigation";
import Link from "next/link";
import { adminDb } from "@/lib/admin/db";
import { toKstInput } from "@/lib/admin/form";
import type { Banner } from "@/types/models";
import { Card, Check, F, PageHeader, inputCls, textareaCls } from "@/components/admin/ui";
import { AdminForm, SubmitButton } from "@/components/admin/admin-form";
import { ImageField } from "@/components/admin/image-field";
import { deleteBanner, saveBanner } from "../actions";

export default async function BannerEditPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ placement?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const { db } = await adminDb();
  const isNew = id === "new";
  let b: Partial<Banner> = { placement: (sp.placement as Banner["placement"]) ?? "hero", theme: "light", is_active: true, bg_color: "#EDE6DA" };
  if (!isNew) {
    const { data } = await db.from("banners").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    b = data as Banner;
  }
  return (
    <>
      <PageHeader title={isNew ? "배너 추가" : "배너 수정"} actions={<Link href="/admin/banners" className="text-[13px] text-warmgrey hover:text-ink">← 목록</Link>} />
      <AdminForm action={saveBanner.bind(null, isNew ? null : id)} className="space-y-6">
        <Card>
          <div className="grid gap-4 md:grid-cols-2">
            <F label="위치">
              <select name="placement" defaultValue={b.placement} className={inputCls}>
                <option value="hero">메인 이벤트 배너</option>
                <option value="notice_bar">상단 띠 공지</option>
                <option value="promo">프로모션 배너</option>
              </select>
            </F>
            <F label="작은 머리글 (영문)" hint="예: WEEKLY DEAL"><input name="eyebrow" defaultValue={b.eyebrow ?? ""} className={inputCls} /></F>
            <F label="제목" required hint="줄바꿈하면 배너에서도 줄이 바뀝니다" className="md:col-span-2"><textarea name="title" defaultValue={b.title} className={textareaCls + " min-h-20"} required /></F>
            <F label="부제목" className="md:col-span-2"><input name="subtitle" defaultValue={b.subtitle ?? ""} className={inputCls} /></F>
            <F label="안내 문구 (기간·조건)" hint="예: 매주 월요일 오전 10시 오픈 · 재고 소진 시 종료" className="md:col-span-2"><input name="note" defaultValue={b.note ?? ""} className={inputCls} /></F>
            <F label="버튼 글자"><input name="cta_label" defaultValue={b.cta_label ?? ""} className={inputCls} placeholder="특가 상품 보기" /></F>
            <F label="연결 주소" hint="예: /collections/sale"><input name="link_url" defaultValue={b.link_url ?? ""} className={inputCls} /></F>
            <F label="배경색"><input name="bg_color" type="color" defaultValue={b.bg_color ?? "#EDE6DA"} className="h-10 w-20 border border-line" /></F>
            <F label="글자색">
              <select name="theme" defaultValue={b.theme} className={inputCls}>
                <option value="light">어두운 글자 (밝은 배경용)</option>
                <option value="dark">흰 글자 (어두운 배경용)</option>
              </select>
            </F>
            <F label="시작 일시 (비우면 바로)"><input type="datetime-local" name="starts_at" defaultValue={toKstInput(b.starts_at)} className={inputCls} /></F>
            <F label="종료 일시 (비우면 계속)"><input type="datetime-local" name="ends_at" defaultValue={toKstInput(b.ends_at)} className={inputCls} /></F>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <ImageField name="image_url" folder="banners" defaultValue={b.image_url} label="배너 이미지 (PC)" />
            <ImageField name="mobile_image_url" folder="banners" defaultValue={b.mobile_image_url} label="모바일 이미지 (선택)" />
          </div>
          <div className="mt-4"><Check name="is_active" label="노출" defaultChecked={b.is_active} /></div>
        </Card>
        <SubmitButton>{isNew ? "추가" : "저장"}</SubmitButton>
      </AdminForm>
      {!isNew && (
        <AdminForm action={deleteBanner.bind(null, id)} className="mt-10 border-t border-line pt-6">
          <SubmitButton variant="danger" confirm="이 배너를 삭제할까요?">배너 삭제</SubmitButton>
        </AdminForm>
      )}
    </>
  );
}
