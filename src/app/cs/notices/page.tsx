import type { Metadata } from "next";
import Link from "next/link";
import { content } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { Pagination } from "@/components/listing/pagination";

export const metadata: Metadata = { title: "공지사항", alternates: { canonical: "/cs/notices" } };

export default async function NoticesPage({ searchParams }: PageProps<"/cs/notices">) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const data = await content.getNotices(page, 15);
  return (
    <>
      <h1 className="mb-6 text-xl font-semibold">공지사항</h1>
      <ul className="divide-y divide-line border-t border-ink">
        {data.items.map((n) => (
          <li key={n.id}>
            <Link href={`/cs/notices/${n.id}`} className="flex justify-between gap-4 py-4 text-sm hover:bg-ivory/60">
              <span className="truncate">{n.is_pinned && <span className="mr-2 bg-ink px-1.5 py-0.5 text-[10px] text-white">공지</span>}{n.title}</span>
              <span className="shrink-0 text-xs text-mute">{formatDate(n.created_at)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Pagination page={data.page} totalPages={data.totalPages} basePath="/cs/notices" searchParams={sp} />
    </>
  );
}
