import Link from "next/link";
import { content } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { isRealInfo } from "@/lib/site-info";

export default async function CsHome() {
  const [settings, notices, faqs] = await Promise.all([content.getSiteSettings(), content.getNotices(1, 5), content.getFaqs()]);
  const { cs } = settings;
  return (
    <div className="space-y-12">
      <section className="grid gap-6 bg-ivory p-6 md:grid-cols-2 md:p-8">
        <div>
          <p className="eyebrow">Customer Center</p>
          {isRealInfo(cs.phone) && <a href={`tel:${cs.phone}`} className="mt-2 block font-display text-4xl">{cs.phone}</a>}
          <p className="mt-3 text-sm leading-6 text-charcoal">{cs.hours}<br />{cs.lunch}<br />{cs.closed}</p>
        </div>
        <div className="flex flex-col justify-end gap-2">
          {cs.channels.filter((c) => !c.url.startsWith("#")).map((c) => <Link key={c.label} href={c.url} className="flex h-12 items-center justify-center border border-ink bg-white text-sm">{c.label}</Link>)}
          {isRealInfo(cs.email) && <a href={`mailto:${cs.email}`} className="flex h-12 items-center justify-center border border-line bg-white text-sm">이메일 문의 · {cs.email}</a>}
        </div>
      </section>
      <section>
        <div className="mb-3 flex items-end justify-between border-b border-ink pb-3"><h2 className="text-base font-semibold">자주 묻는 질문</h2><Link href="/cs/faq" className="text-[13px] underline">더보기</Link></div>
        <ul className="divide-y divide-line">
          {faqs.slice(0, 5).map((f) => <li key={f.id}><Link href={`/cs/faq#${f.id}`} className="block py-3.5 text-sm"><span className="mr-2 text-xs text-warmgrey">[{f.category}]</span>{f.question}</Link></li>)}
        </ul>
      </section>
      <section>
        <div className="mb-3 flex items-end justify-between border-b border-ink pb-3"><h2 className="text-base font-semibold">공지사항</h2><Link href="/cs/notices" className="text-[13px] underline">더보기</Link></div>
        <ul className="divide-y divide-line">
          {notices.items.map((n) => <li key={n.id}><Link href={`/cs/notices/${n.id}`} className="flex justify-between gap-4 py-3.5 text-sm"><span className="truncate">{n.title}</span><span className="shrink-0 text-xs text-mute">{formatDate(n.created_at)}</span></Link></li>)}
        </ul>
      </section>
    </div>
  );
}
