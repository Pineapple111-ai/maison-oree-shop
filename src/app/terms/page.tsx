import type { Metadata } from "next";
import { content } from "@/lib/data";
import { CsNav } from "@/components/cs/cs-nav";
import { DevNotice } from "@/components/ui/misc";

export const metadata: Metadata = { title: "이용약관", alternates: { canonical: "/terms" } };

export default async function TermsPage() {
  const s = await content.getSiteSettings();
  return (
    <div className="container-x py-8 md:py-12 lg:grid lg:grid-cols-[200px_1fr] lg:gap-16">
      <CsNav />
      <article className="max-w-3xl text-sm leading-7 text-charcoal">
        <h1 className="mb-6 text-xl font-semibold text-ink">이용약관</h1>
        <DevNotice className="mb-6">아래는 구조 확인용 초안입니다. 오픈 전 법률 전문가의 검토를 받아 교체해 주세요.</DevNotice>
        <h2 className="mt-6 font-semibold text-ink">제1조 (목적)</h2>
        <p>이 약관은 {s.business.company}(이하 “회사”)가 운영하는 {s.site_name}(이하 “몰”)에서 제공하는 전자상거래 관련 서비스의 이용 조건 및 절차, 회사와 이용자의 권리·의무 및 책임사항을 규정함을 목적으로 합니다.</p>
        <h2 className="mt-6 font-semibold text-ink">제2조 (정의)</h2>
        <p>“이용자”란 몰에 접속하여 이 약관에 따라 몰이 제공하는 서비스를 받는 회원 및 비회원을 말합니다.</p>
        <h2 className="mt-6 font-semibold text-ink">제3조 (청약철회 등)</h2>
        <p>이용자는 「전자상거래 등에서의 소비자보호에 관한 법률」에 따라 상품을 공급받은 날부터 7일 이내에 청약을 철회할 수 있습니다.</p>
      </article>
    </div>
  );
}
