import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { content } from "@/lib/data";
import { formatDate } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/cs/notices/[id]">): Promise<Metadata> {
  const n = await content.getNotice((await params).id);
  return n ? { title: n.title, alternates: { canonical: `/cs/notices/${n.id}` } } : {};
}

export default async function NoticePage({ params }: PageProps<"/cs/notices/[id]">) {
  const n = await content.getNotice((await params).id);
  if (!n) notFound();
  return (
    <article>
      <header className="border-b border-ink pb-4">
        <h1 className="text-xl font-semibold">{n.title}</h1>
        <p className="mt-2 text-xs text-mute">{formatDate(n.created_at)}</p>
      </header>
      <div className="py-8 text-sm leading-relaxed whitespace-pre-line text-charcoal">{n.body}</div>
      <Link href="/cs/notices" className="inline-flex h-11 items-center border border-ink px-6 text-sm">목록으로</Link>
    </article>
  );
}
