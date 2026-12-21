import type { SiteSettings } from "@/types/models";

/**
 * 사이트 환경설정 (site_settings).
 * 고객센터 연락처·운영시간·상담 링크·사업자 정보는 모두 여기서만 관리합니다.
 * 아래 값은 개발용 예시이며, 실제 오픈 전 교체해야 합니다.
 */
export const siteSettings: SiteSettings = {
  site_name: "LUXE SHOP",
  site_name_ko: "럭스샵",
  logo_url: "/images/brand/logo-black.svg",
  tagline: "Curated Luxury, Considered Living",
  brand_color: "#FF4D00",
  seo: { title: "", description: "", og_image_url: "" },
  cs: {
    phone: "1600-0000",
    email: "help@example.com",
    hours: "평일 10:00 – 18:00",
    lunch: "점심 12:30 – 13:30",
    closed: "주말·공휴일 휴무",
    channels: [
      { label: "카카오톡 상담", url: "#kakao-channel" },
      { label: "1:1 문의", url: "/cs/inquiry" },
    ],
  },
  shipping: {
    base_fee: 3000,
    free_threshold: 100000,
    remote_area_fee: 3000,
    carrier: "CJ대한통운",
    lead_time: "결제 완료 후 2–5 영업일",
  },
  payment: {
    bank_name: "우리은행",
    account_no: "1002-226-885044",
    account_holder: "럭스샵",
    due_days: 3,
  },
  business: {
    company: "(주)럭스샵 (개발용 예시)",
    ceo: "홍길동",
    registration_no: "000-00-00000",
    mail_order_no: "제0000-서울강남-00000호",
    address: "서울특별시 강남구 테헤란로 000, 0층",
    privacy_officer: "홍길동",
  },
  social: [
    { label: "Instagram", url: "#instagram" },
    { label: "YouTube", url: "#youtube" },
  ],
};
