import type { Metadata } from "next";
import { account } from "@/lib/data";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "문의 내역" };

export default async function InquiriesPage() {
  const user = await account.getCurrentUser();
  const list = user ? await account.getInquiries(user.id) : [];
  return (
    <>
      <h1 className="mb-6 text-xl font-semibold">상품 문의 · 1:1 문의 내역</h1>
      <ul className="divide-y divide-line border-t border-ink">
        {list.map((q) => (
          <li key={q.id} className="py-4 text-sm">
            <div className="flex justify-between gap-3">
              <p><span className="text-xs text-warmgrey">[{q.kind === "product" ? "상품" : "1:1"} · {q.category}]</span> {q.title}</p>
              <span className={q.answer ? "text-xs text-champagne-deep" : "text-xs text-mute"}>{q.answer ? "답변완료" : "답변대기"}</span>
            </div>
            <p className="mt-1 text-xs text-mute">{formatDate(q.created_at)}</p>
            <p className="mt-2 text-charcoal">{q.body}</p>
            {q.answer && <p className="mt-2 bg-ivory p-3 text-[13px]">└ {q.answer}</p>}
          </li>
        ))}
      </ul>
    </>
  );
}
