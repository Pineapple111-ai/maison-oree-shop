import type { Metadata } from "next";
import Link from "next/link";
import { adminDb } from "@/lib/admin/db";
import { formatDateTime } from "@/lib/format";
import type { Inquiry } from "@/types/models";
import { Badge, Empty, PageHeader, Pager, textareaCls } from "@/components/admin/ui";
import { AdminForm, SubmitButton } from "@/components/admin/admin-form";
import { answerInquiry, deleteInquiry } from "./actions";

export const metadata: Metadata = { title: "문의" };
const PAGE_SIZE = 30;

export default async function InquiriesPage({ searchParams }: { searchParams: Promise<{ page?: string; filter?: string; kind?: string }> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const { db } = await adminDb();
  let q = db.from("inquiries").select("*, products(id, name)", { count: "exact" }).order("created_at", { ascending: false }).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (sp.filter === "open") q = q.is("answer", null);
  if (sp.kind) q = q.eq("kind", sp.kind);
  const { data, count } = await q;
  const list = (data ?? []) as (Inquiry & { products: { id: string; name: string } | null })[];
  const tab = (label: string, qs: string, on: boolean) => (
    <Link href={`/admin/inquiries${qs}`} className={"flex h-9 items-center border px-3 text-[13px] " + (on ? "border-ink bg-ink text-white" : "border-line bg-white")}>{label}</Link>
  );
  return (
    <>
      <PageHeader title="문의" desc={`${(count ?? 0).toLocaleString()}건`} />
      <div className="mb-4 flex flex-wrap gap-2">
        {tab("전체", "", !sp.filter && !sp.kind)}
        {tab("답변 대기", "?filter=open", sp.filter === "open")}
        {tab("상품 문의", "?kind=product", sp.kind === "product")}
        {tab("1:1 문의", "?kind=one_to_one", sp.kind === "one_to_one")}
      </div>
      {list.length ? (
        <ul className="space-y-3">
          {list.map((q) => (
            <li key={q.id} className="border border-line bg-white p-4">
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-warmgrey">
                <Badge tone={q.answer ? "grey" : "gold"}>{q.answer ? "답변 완료" : "답변 대기"}</Badge>
                <span>{q.kind === "product" ? "상품 문의" : "1:1 문의"} · {q.category}</span>
                {q.is_secret && <span>· 비밀글</span>}
                <span>· {q.author_masked} · {formatDateTime(q.created_at)}</span>
              </div>
              {q.products && <Link href={`/admin/products/${q.products.id}`} className="mt-1 block text-[12px] text-warmgrey hover:underline">{q.products.name}</Link>}
              <p className="mt-2 text-[14px] font-medium">{q.title}</p>
              {q.body && <p className="mt-1 text-[13px] leading-relaxed whitespace-pre-line">{q.body}</p>}
              <AdminForm action={answerInquiry.bind(null, q.id)} className="mt-3">
                <textarea name="answer" defaultValue={q.answer ?? ""} placeholder="답변을 입력하세요" className={textareaCls + " min-h-20"} />
                <div className="mt-2 flex gap-2"><SubmitButton className="h-9 px-4">{q.answer ? "답변 수정" : "답변 등록"}</SubmitButton></div>
              </AdminForm>
              <AdminForm action={deleteInquiry.bind(null, q.id)} className="mt-2"><SubmitButton variant="danger" className="h-8 px-3" confirm="문의를 삭제할까요?">삭제</SubmitButton></AdminForm>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>문의가 없습니다.</Empty>
      )}
      <Pager page={page} totalPages={Math.ceil((count ?? 0) / PAGE_SIZE)} makeHref={(p) => `/admin/inquiries?page=${p}${sp.filter ? `&filter=${sp.filter}` : ""}${sp.kind ? `&kind=${sp.kind}` : ""}`} />
    </>
  );
}
