import type { Metadata } from "next";
import { adminDb } from "@/lib/admin/db";
import { siteSettings as defaults } from "@/data/mock/settings";
import { categoryShortcuts as defaultShortcuts, popularKeywords as defaultKeywords } from "@/data/mock/content";
import type { SiteSettings } from "@/types/models";
import { Card, F, PageHeader, inputCls, textareaCls } from "@/components/admin/ui";
import { AdminForm, SubmitButton } from "@/components/admin/admin-form";
import { ImageField } from "@/components/admin/image-field";
import { saveSettings } from "./actions";

export const metadata: Metadata = { title: "사이트 설정" };

export default async function SettingsPage() {
  const { db } = await adminDb();
  const { data } = await db.from("site_settings").select("*");
  const get = <T,>(k: string, d: T): T => ((data ?? []).find((r) => r.key === k)?.value as T) ?? d;
  const saved = get<Partial<SiteSettings>>("site", {});
  const s = { ...defaults, ...saved, payment: { ...defaults.payment, ...saved.payment }, seo: { ...defaults.seo!, ...saved.seo } } as SiteSettings;
  const keywords = get<string[]>("popular_keywords", defaultKeywords);
  const shortcuts = get("category_shortcuts", defaultShortcuts);
  const t = (name: string, label: string, value: string | number, hint?: string) => (
    <F label={label} hint={hint}><input name={name} defaultValue={value} className={inputCls} /></F>
  );
  return (
    <>
      <PageHeader title="사이트 설정" desc="쇼핑몰 이름, 고객센터, 배송비, 사업자 정보 등 모든 화면에 쓰이는 정보입니다." />
      <AdminForm action={saveSettings} className="space-y-6">
        <Card title="기본">
          <div className="grid gap-4 md:grid-cols-3">
            {t("site_name", "쇼핑몰 이름 (영문)", s.site_name)}
            {t("site_name_ko", "쇼핑몰 이름 (한글)", s.site_name_ko)}
            {t("tagline", "한 줄 소개", s.tagline)}
            {t("logo_url", "로고 이미지 경로", s.logo_url ?? "", "기본: /images/brand/logo-black.svg · 비워두면 쇼핑몰 이름(영문)을 굵은 글자 로고로 표시합니다.")}
            {t("brand_color", "브랜드 포인트 컬러", s.brand_color ?? "#FF4D00", "#RRGGBB 형식. SALE 배지·할인율·강조 표시에만 쓰입니다.")}
          </div>
        </Card>
        <Card title="링크 미리보기 · 탭 제목" desc="카카오톡·문자 등으로 쇼핑몰 링크를 보낼 때 뜨는 제목·설명·사진과, 브라우저 탭에 뜨는 제목입니다. 비워 두면 기본 문구를 씁니다.">
          <div className="grid gap-4 md:grid-cols-2">
            <F label="탭 제목 · 미리보기 제목 (메인 화면)" hint={`비우면: ${s.site_name} | 프리미엄 패션 편집숍 · 60자 이내. 상품·카테고리 화면은 "화면 이름 | ${s.site_name}"으로 자동 표시됩니다.`}>
              <input name="seo_title" defaultValue={s.seo?.title ?? ""} maxLength={60} placeholder={`${s.site_name} | 프리미엄 패션 편집숍`} className={inputCls} />
            </F>
            <F label="미리보기 설명" hint="링크 미리보기와 검색 결과에 나오는 한두 줄 소개 · 160자 이내">
              <textarea name="seo_description" defaultValue={s.seo?.description ?? ""} maxLength={160} placeholder={`${s.site_name_ko} — 엄선된 프리미엄 브랜드의 의류, 가방, 신발, 액세서리를 만나보세요.`} className={textareaCls + " min-h-20"} />
            </F>
          </div>
          <div className="mt-4">
            <ImageField name="og_image_url" folder="site" defaultValue={s.seo?.og_image_url} label="미리보기 사진 (가로 1200 × 세로 630 권장 · 비우면 기본 사진)" />
          </div>
          <p className="mt-3 text-[12px] text-warmgrey">카카오톡은 미리보기를 한동안 저장해 두기 때문에, 바꾼 뒤에도 예전 모습이 보이면 카카오 개발자 사이트의 &quot;공유 디버거&quot;에서 주소를 넣고 초기화하면 바로 바뀝니다.</p>
        </Card>
        <Card title="고객센터">
          <div className="grid gap-4 md:grid-cols-3">
            {t("cs_phone", "전화번호", s.cs.phone)}
            {t("cs_email", "이메일", s.cs.email)}
            {t("cs_hours", "운영시간", s.cs.hours)}
            {t("cs_lunch", "점심시간", s.cs.lunch)}
            {t("cs_closed", "휴무", s.cs.closed)}
          </div>
          <F label="상담 채널" hint="한 줄에 하나씩 '이름 | 주소' (예: 카카오톡 상담 | https://pf.kakao.com/...)" className="mt-4">
            <textarea name="cs_channels" defaultValue={s.cs.channels.map((c) => `${c.label} | ${c.url}`).join("\n")} className={textareaCls + " min-h-20"} />
          </F>
        </Card>
        <Card title="배송">
          <div className="grid gap-4 md:grid-cols-3">
            {t("base_fee", "기본 배송비 (원)", s.shipping.base_fee)}
            {t("free_threshold", "무료배송 기준 금액 (원)", s.shipping.free_threshold)}
            {t("remote_area_fee", "도서산간 추가 (원)", s.shipping.remote_area_fee)}
            {t("carrier", "택배사", s.shipping.carrier)}
            {t("lead_time", "배송 기간 안내", s.shipping.lead_time)}
          </div>
        </Card>
        <Card title="무통장입금 계좌" desc="주문서·주문완료·주문상세 화면에 표시됩니다.">
          <div className="grid gap-4 md:grid-cols-4">
            {t("bank_name", "은행", s.payment.bank_name)}
            {t("account_no", "계좌번호", s.payment.account_no)}
            {t("account_holder", "예금주", s.payment.account_holder)}
            {t("due_days", "입금 기한 (주문 후 며칠)", s.payment.due_days)}
          </div>
        </Card>
        <Card title="사업자 정보 (화면 하단 표시)">
          <div className="grid gap-4 md:grid-cols-3">
            {t("company", "상호", s.business.company)}
            {t("ceo", "대표자", s.business.ceo)}
            {t("registration_no", "사업자등록번호", s.business.registration_no)}
            {t("mail_order_no", "통신판매업 신고번호", s.business.mail_order_no)}
            {t("privacy_officer", "개인정보 보호책임자", s.business.privacy_officer)}
            {t("address", "주소", s.business.address)}
          </div>
          <F label="SNS" hint="한 줄에 하나씩 '이름 | 주소'" className="mt-4">
            <textarea name="social" defaultValue={s.social.map((c) => `${c.label} | ${c.url}`).join("\n")} className={textareaCls + " min-h-20"} />
          </F>
        </Card>
        <Card title="검색 · 메인">
          <F label="인기 검색어" hint="쉼표로 구분, 순서대로 표시">
            <textarea name="keywords" defaultValue={keywords.join(", ")} className={textareaCls + " min-h-16"} />
          </F>
          <F label="메인 카테고리 바로가기" hint="한 줄에 하나씩 '이름 | 영문 | 주소 | 이미지주소'" className="mt-4">
            <textarea name="shortcuts" defaultValue={shortcuts.map((c) => [c.label, c.label_en, c.href, c.image_url].join(" | ")).join("\n")} className={textareaCls + " min-h-40 font-mono text-[12px]"} />
          </F>
        </Card>
        <SubmitButton>저장</SubmitButton>
      </AdminForm>
    </>
  );
}
