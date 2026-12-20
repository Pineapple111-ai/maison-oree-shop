import Image from "next/image";
import Link from "next/link";
import type { SiteSettings } from "@/types/models";

export function Footer({ settings }: { settings: SiteSettings }) {
  const { cs, business } = settings;
  return (
    <footer className="mt-24 border-t border-line bg-ivory pb-24 lg:pb-0">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <p className="eyebrow mb-3">Customer Center</p>
          <a href={`tel:${cs.phone}`} className="font-display text-3xl tracking-wide">{cs.phone}</a>
          <p className="mt-3 text-[13px] leading-6 text-charcoal">{cs.hours}<br />{cs.lunch} · {cs.closed}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {cs.channels.map((c) => (
              <Link key={c.label} href={c.url} className="border border-ink px-3 py-2 text-xs">{c.label}</Link>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-4 text-[13px] font-semibold">고객센터</p>
          <ul className="space-y-2.5 text-[13px] text-charcoal">
            <li><Link href="/cs/notices">공지사항</Link></li>
            <li><Link href="/cs/faq">자주 묻는 질문</Link></li>
            <li><Link href="/cs/inquiry">1:1 문의</Link></li>
            <li><Link href="/cs/shipping">배송 안내</Link></li>
            <li><Link href="/cs/returns">교환 및 반품</Link></li>
          </ul>
        </div>
        <div>
          <p className="mb-4 text-[13px] font-semibold">쇼핑</p>
          <ul className="space-y-2.5 text-[13px] text-charcoal">
            <li><Link href="/collections/new">신상품</Link></li>
            <li><Link href="/collections/best">베스트</Link></li>
            <li><Link href="/brands">브랜드</Link></li>
            <li><Link href="/collections/sale">세일</Link></li>
            <li><Link href="/order-lookup">비회원 주문조회</Link></li>
          </ul>
        </div>
        <div>
          <p className="mb-4 text-[13px] font-semibold">Follow</p>
          <ul className="space-y-2.5 text-[13px] text-charcoal">
            {settings.social.map((s) => (
              <li key={s.label}><Link href={s.url}>{s.label}</Link></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-x py-8 text-xs leading-6 text-warmgrey">
          <div className="mb-3 flex gap-4 text-charcoal">
            <Link href="/terms">이용약관</Link>
            <Link href="/privacy" className="font-semibold">개인정보처리방침</Link>
          </div>
          <p>
            상호 {business.company} · 대표 {business.ceo} · 사업자등록번호 {business.registration_no} · 통신판매업신고 {business.mail_order_no}
            <br />주소 {business.address} · 개인정보보호책임자 {business.privacy_officer} · 이메일 {cs.email}
          </p>
          {settings.logo_url ? (
            <div className="mt-5 flex items-center gap-3">
              <Image src={settings.logo_url} alt={settings.site_name} width={340} height={50} unoptimized={settings.logo_url.endsWith(".svg") || settings.logo_url.startsWith("https://")} className="h-6 w-auto" />
              <span className="text-[12px] text-warmgrey">© {settings.site_name}</span>
            </div>
          ) : (
            <p className="mt-4 font-display font-bold tracking-[0.08em] text-charcoal">© {settings.site_name}</p>
          )}
        </div>
      </div>
    </footer>
  );
}
