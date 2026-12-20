import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Lock, Star } from "lucide-react";
import { catalog, content } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";
import { formatDate, formatPrice } from "@/lib/format";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { JsonLd } from "@/components/common/json-ld";
import { ProductView } from "@/components/product/product-view";
import { ProductSection } from "@/components/product/product-section";
import { RecentlyViewedRail } from "@/components/product/recently-viewed";
import { InquiryButton } from "@/components/product/inquiry-button";

type Props = PageProps<"/products/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await catalog.getProductBySlug((await params).slug);
  if (!p) return {};
  const title = `${p.brand.name} ${p.name}`;
  return {
    title,
    description: p.description.slice(0, 120),
    alternates: { canonical: `/products/${p.slug}` },
    // 샘플 상품은 검색엔진에 노출하지 않음
    ...(p.is_sample ? { robots: { index: false, follow: false } } : {}),
    openGraph: { title, images: [{ url: p.thumbnail_url, width: 800, height: 1000 }] },
  };
}

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return <h2 id={id} className="scroll-mt-32 border-b border-ink pb-3 text-base font-semibold">{children}</h2>;
}

export default async function ProductPage({ params }: Props) {
  const p = await catalog.getProductBySlug((await params).slug);
  if (!p) notFound();

  const [settings, reviews, inquiries, sameBrand, sameCategory, styling] = await Promise.all([
    content.getSiteSettings(),
    content.getReviews(p.id, 1, 6),
    content.getProductInquiries(p.id),
    catalog.getRelatedProducts(p.id, "brand", 12),
    catalog.getRelatedProducts(p.id, "category", 12),
    catalog.getRelatedProducts(p.id, "styling", 12),
  ]);

  const tabs = [
    ["info", "상품정보"],
    ["size-guide", "사이즈"],
    ["reviews", `리뷰 ${p.review_count.toLocaleString()}`],
    ["qna", `문의 ${inquiries.length}`],
    ["delivery", "배송·교환"],
  ] as const;

  const measureKeys = p.measurements[0] ? Object.keys(p.measurements[0].values) : [];

  return (
    <>
      {!p.is_sample && (
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: p.name,
          sku: p.code,
          image: p.images.slice(0, 4).map((i) => absoluteUrl(i.url)),
          description: p.description,
          brand: { "@type": "Brand", name: p.brand.name },
          offers: {
            "@type": "Offer",
            url: absoluteUrl(`/products/${p.slug}`),
            priceCurrency: "KRW",
            price: p.sale_price,
            availability: p.is_sold_out ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
          },
          ...(p.review_count > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating_avg, reviewCount: p.review_count } } : {}),
        }}
      />
      )}
      <div className="container-x pt-4 pb-10 md:pt-6">
        <div className="mb-4 hidden md:block">
          <Breadcrumbs items={[...p.breadcrumbs.map((c) => ({ label: c.name, href: `/category/${c.path}` })), { label: p.name }]} />
        </div>
        {p.is_sample && (
          <p className="mb-4 border border-line bg-ivory px-4 py-3 text-[13px] text-charcoal">
            화면 구성 확인용 <b className="font-semibold text-ink">샘플 상품</b>입니다. 실제 판매 상품이 아니며 상품명·가격·이미지는 예시입니다.
          </p>
        )}
        <ProductView product={p} shipping={settings.shipping} />
      </div>

      {/* 상세 탭 (앵커) */}
      <nav className="sticky top-14 z-20 border-y border-line bg-white lg:top-[129px]" aria-label="상품 상세 메뉴">
        <ul className="scrollbar-none container-x flex gap-6 overflow-x-auto md:justify-center md:gap-12">
          {tabs.map(([id, label]) => (
            <li key={id} className="shrink-0"><a href={`#${id}`} className="inline-flex h-12 items-center text-[13px] font-medium text-charcoal hover:text-ink">{label}</a></li>
          ))}
        </ul>
      </nav>

      <div className="container-x max-w-4xl space-y-16 py-12 md:py-16">
        <section>
          <SectionTitle id="info">상품 설명</SectionTitle>
          <p className="mt-5 text-[15px] leading-relaxed whitespace-pre-line text-charcoal">{p.description}</p>
          <div className="mt-8 space-y-3">
            {p.detail_images.map((img) => (
              <div key={img.id} className="relative aspect-[4/5] bg-ivory md:mx-auto md:max-w-xl">
                <Image src={img.url} alt={img.alt} fill sizes="(min-width:768px) 576px, 100vw" className="object-cover" loading="lazy" />
              </div>
            ))}
          </div>
          <dl className="mt-10 grid grid-cols-[100px_1fr] gap-y-3 border-t border-line pt-6 text-sm md:grid-cols-[140px_1fr]">
            <dt className="text-warmgrey">브랜드</dt><dd>{p.brand.name} ({p.brand.name_ko})</dd>
            <dt className="text-warmgrey">상품코드</dt><dd>{p.code}</dd>
            <dt className="text-warmgrey">소재</dt><dd>{p.materials.join(", ")}</dd>
            <dt className="text-warmgrey">색상</dt><dd>{p.options.find((o) => o.name === "color")?.values.map((v) => v.label).join(", ")}</dd>
            <dt className="text-warmgrey">관리 방법</dt><dd>{p.care ?? "-"}</dd>
            <dt className="text-warmgrey">원산지</dt><dd>{p.brand.country ?? "상세 이미지 참조"}</dd>
          </dl>
        </section>

        <section>
          <SectionTitle id="size-guide">사이즈 안내 · 실측 정보</SectionTitle>
          {p.measurements.length ? (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[420px] text-center text-sm">
                <thead className="bg-ivory text-[13px]">
                  <tr>
                    <th className="py-3 font-medium">사이즈</th>
                    {measureKeys.map((k) => <th key={k} className="py-3 font-medium">{k}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {p.measurements.map((m) => (
                    <tr key={m.size} className="border-b border-line">
                      <td className="py-3 font-medium">{m.size}</td>
                      {measureKeys.map((k) => <td key={k} className="py-3 text-charcoal">{m.values[k]}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-xs text-warmgrey">단위 cm · 측정 방법에 따라 1–3cm 오차가 있을 수 있습니다.</p>
            </div>
          ) : (
            <p className="mt-5 text-sm text-charcoal">FREE 사이즈 상품입니다. 상세 치수는 상품 설명을 참고해 주세요.</p>
          )}
        </section>

        <section>
          <SectionTitle id="reviews">상품 리뷰 ({p.review_count.toLocaleString()})</SectionTitle>
          <p className="mt-3 text-right text-xs text-warmgrey">구매하신 상품이면 <Link href="/mypage/reviews" className="underline underline-offset-4 hover:text-ink">마이페이지 › 리뷰 관리</Link>에서 리뷰를 쓸 수 있습니다.</p>
          {p.review_count > 0 ? (
            <>
              <div className="mt-6 flex items-center gap-4 bg-ivory p-5">
                <span className="font-display text-4xl">{p.rating_avg.toFixed(1)}</span>
                <span className="flex gap-0.5">
                  {Array.from({ length: 5 }, (_, i) => <Star key={i} className={i < Math.round(p.rating_avg) ? "size-4 fill-ink text-ink" : "size-4 text-line-strong"} />)}
                </span>
              </div>
              <ul className="divide-y divide-line">
                {reviews.items.map((r) => (
                  <li key={r.id} className="py-5">
                    <div className="flex items-center justify-between text-xs text-warmgrey">
                      <span className="flex items-center gap-2">
                        <span className="flex gap-0.5">{Array.from({ length: 5 }, (_, i) => <Star key={i} className={i < r.rating ? "size-3 fill-ink text-ink" : "size-3 text-line-strong"} />)}</span>
                        {r.author_masked}
                      </span>
                      <span>{formatDate(r.created_at)}</span>
                    </div>
                    {r.fit && <p className="mt-2 text-xs text-charcoal">사이즈 {r.fit === "true" ? "정사이즈" : r.fit === "small" ? "작아요" : "커요"}</p>}
                    <p className="mt-2 text-sm leading-relaxed">{r.body}</p>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="py-10 text-center text-sm text-warmgrey">아직 작성된 리뷰가 없습니다.</p>
          )}
        </section>

        <section>
          <div className="flex items-end justify-between border-b border-ink pb-3">
            <h2 id="qna" className="scroll-mt-32 text-base font-semibold">상품 문의 ({inquiries.length})</h2>
            <InquiryButton productId={p.id} productName={`${p.brand.name} ${p.name}`} />
          </div>
          {inquiries.length ? (
            <ul className="divide-y divide-line">
              {inquiries.map((q) => (
                <li key={q.id} className="py-4 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <p className="flex items-center gap-1.5">
                      <span className="text-xs text-warmgrey">[{q.category}]</span>
                      {q.is_secret ? <><Lock className="size-3 text-mute" /> 비밀글입니다.</> : q.title}
                    </p>
                    <span className={q.answer ? "shrink-0 text-xs text-champagne-deep" : "shrink-0 text-xs text-mute"}>{q.answer ? "답변완료" : "답변대기"}</span>
                  </div>
                  <p className="mt-1 text-xs text-mute">{q.author_masked} · {formatDate(q.created_at)}</p>
                  {!q.is_secret && q.answer && <p className="mt-3 bg-ivory p-3 text-[13px] text-charcoal">└ {q.answer}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-10 text-center text-sm text-warmgrey">등록된 문의가 없습니다.</p>
          )}
        </section>

        <section>
          <SectionTitle id="delivery">배송 · 교환 및 반품 안내</SectionTitle>
          <div className="mt-5 grid gap-8 text-sm leading-relaxed text-charcoal md:grid-cols-2">
            <div>
              <h3 className="mb-2 font-semibold text-ink">배송 안내</h3>
              <ul className="list-disc space-y-1 pl-4">
                <li>배송사: {settings.shipping.carrier}</li>
                <li>배송비: {formatPrice(settings.shipping.base_fee)} ({formatPrice(settings.shipping.free_threshold)} 이상 무료)</li>
                <li>도서산간 추가 배송비 {formatPrice(settings.shipping.remote_area_fee)}</li>
                <li>{settings.shipping.lead_time} 출고</li>
              </ul>
            </div>
            <div>
              <h3 className="mb-2 font-semibold text-ink">교환 및 반품</h3>
              <ul className="list-disc space-y-1 pl-4">
                <li>상품 수령 후 7일 이내 신청 가능</li>
                <li>택(Tag) 제거, 착용·사용 흔적이 있는 경우 불가</li>
                <li>단순 변심 시 왕복 배송비 고객 부담</li>
                <li>자세한 내용은 고객센터 교환·반품 안내를 확인해 주세요.</li>
              </ul>
            </div>
          </div>
        </section>
      </div>

      <div className="border-t border-line">
        <ProductSection title={`${p.brand.name}의 다른 상품`} href={`/brands/${p.brand.slug}`} products={sameBrand} />
        <ProductSection title="같은 카테고리 상품" href={`/category/${p.breadcrumbs.at(-1)?.path ?? ""}`} products={sameCategory} />
        <ProductSection title="함께 보기 좋은 상품" products={styling} />
        <RecentlyViewedRail excludeId={p.id} />
      </div>
      <div className="h-16 lg:hidden" />
    </>
  );
}
