import type { Metadata } from "next";
import { adminDb } from "@/lib/admin/db";
import { formatDate } from "@/lib/format";
import type { Faq, Notice } from "@/types/models";
import { Card, Check, F, PageHeader, inputCls, textareaCls } from "@/components/admin/ui";
import { AdminForm, SubmitButton } from "@/components/admin/admin-form";
import { deleteFaq, deleteNotice, saveFaq, saveNotice } from "./actions";

export const metadata: Metadata = { title: "공지·FAQ" };

function NoticeForm({ n }: { n?: Notice }) {
  return (
    <AdminForm action={saveNotice.bind(null, n?.id ?? null)} resetOnSuccess={!n} className="space-y-2">
      <input name="title" defaultValue={n?.title} placeholder="제목" className={inputCls} required />
      <textarea name="body" defaultValue={n?.body} placeholder="내용" className={textareaCls} />
      <div className="flex items-center gap-4"><Check name="is_pinned" label="상단 고정" defaultChecked={n?.is_pinned} /><SubmitButton variant={n ? "outline" : "primary"} className="h-9">{n ? "저장" : "공지 등록"}</SubmitButton></div>
    </AdminForm>
  );
}

function FaqForm({ q }: { q?: Faq }) {
  return (
    <AdminForm action={saveFaq.bind(null, q?.id ?? null)} resetOnSuccess={!q} className="grid gap-2 md:grid-cols-[140px_1fr_70px]">
      <F label="분류"><input name="category" defaultValue={q?.category} placeholder="배송" className={inputCls} /></F>
      <F label="질문"><input name="question" defaultValue={q?.question} className={inputCls} required /></F>
      <F label="순서"><input name="display_order" defaultValue={q?.display_order ?? 0} inputMode="numeric" className={inputCls} /></F>
      <F label="답변" className="md:col-span-3"><textarea name="answer" defaultValue={q?.answer} className={textareaCls + " min-h-20"} required /></F>
      <div><SubmitButton variant={q ? "outline" : "primary"} className="h-9">{q ? "저장" : "FAQ 추가"}</SubmitButton></div>
    </AdminForm>
  );
}

export default async function NoticesPage() {
  const { db } = await adminDb();
  const [{ data: n }, { data: f }] = await Promise.all([
    db.from("notices").select("*").order("is_pinned", { ascending: false }).order("created_at", { ascending: false }),
    db.from("faqs").select("*").order("category").order("display_order"),
  ]);
  const notices = (n ?? []) as Notice[];
  const faqs = (f ?? []) as Faq[];
  return (
    <>
      <PageHeader title="공지·FAQ" desc="고객센터 공지사항과 자주 묻는 질문을 관리합니다." />
      <div className="space-y-6">
        <Card title="새 공지"><NoticeForm /></Card>
        {notices.map((x) => (
          <details key={x.id} className="border border-line bg-white">
            <summary className="flex cursor-pointer items-center justify-between gap-2 px-4 py-3 text-[14px]">
              <span>{x.is_pinned && <span className="mr-1 text-champagne">[고정]</span>}{x.title}</span>
              <span className="text-[12px] text-warmgrey">{formatDate(x.created_at)}</span>
            </summary>
            <div className="border-t border-line p-4">
              <NoticeForm n={x} />
              <AdminForm action={deleteNotice.bind(null, x.id)} className="mt-2"><SubmitButton variant="danger" className="h-8 px-3" confirm="공지를 삭제할까요?">삭제</SubmitButton></AdminForm>
            </div>
          </details>
        ))}

        <h2 className="pt-6 text-lg font-semibold">FAQ</h2>
        <Card title="새 FAQ"><FaqForm /></Card>
        {faqs.map((q) => (
          <details key={q.id} className="border border-line bg-white">
            <summary className="cursor-pointer px-4 py-3 text-[14px]"><span className="mr-2 text-[12px] text-warmgrey">[{q.category}]</span>{q.question}</summary>
            <div className="border-t border-line p-4">
              <FaqForm q={q} />
              <AdminForm action={deleteFaq.bind(null, q.id)} className="mt-2"><SubmitButton variant="danger" className="h-8 px-3" confirm="FAQ를 삭제할까요?">삭제</SubmitButton></AdminForm>
            </div>
          </details>
        ))}
      </div>
    </>
  );
}
