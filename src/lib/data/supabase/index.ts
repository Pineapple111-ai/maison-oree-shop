import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import type { Address, Banner, Inquiry, Order, OrderItem, Review, SiteSettings } from "@/types/models";
import type { AccountRepository, CatalogRepository, ContentRepository, OrderRepository } from "../repositories";
import { createCatalog } from "../core/catalog";
import { getSetting, loadCatalogData, SHOP_CACHE_TAG, tables } from "./load";
import { createAdminClient } from "@/lib/supabase/admin";
import { siteSettings as defaultSettings } from "@/data/mock/settings";
import { categoryShortcuts as defaultShortcuts } from "@/data/mock/content";
import { getCustomer } from "@/lib/auth/customer";
import { randomInt } from "node:crypto";
import { COLORS } from "@/data/mock/products";
import { calcShippingFee, DEFAULT_COLOR, isValidPhone } from "@/lib/format";

/* ───────── 카탈로그: DB 행을 읽어 메모리 인덱스로 조회 (요청당 1회 구성) ───────── */
const getCatalog = cache(async () => createCatalog(await loadCatalogData()));

export const supabaseCatalogRepository: CatalogRepository = {
  getCategoryTree: async () => (await getCatalog()).getCategoryTree(),
  getCategoryByPath: async (path) => (await getCatalog()).getCategoryByPath(path),
  getCategoryBreadcrumbs: async (id) => (await getCatalog()).getCategoryBreadcrumbs(id),
  getBrands: async () => (await getCatalog()).getBrands(),
  getBrandBySlug: async (slug) => (await getCatalog()).getBrandBySlug(slug),
  listProducts: async (q) => (await getCatalog()).listProducts(q),
  getProductBySlug: async (slug) => (await getCatalog()).getProductBySlug(slug),
  getProductSummariesByIds: async (ids) => (await getCatalog()).getProductSummariesByIds(ids),
  getRelatedProducts: async (id, kind, limit) => (await getCatalog()).getRelatedProducts(id, kind, limit),
  getCollection: async (slug) => (await getCatalog()).getCollection(slug),
  listCollections: async (kind) => (await getCatalog()).listCollections(kind),
  listProductSlugs: async (page, size) => (await getCatalog()).listProductSlugs(page, size),
  suggest: async (q) => (await getCatalog()).suggest(q),
  similarKeywords: async (q) => (await getCatalog()).similarKeywords(q),
};

/* ───────── 콘텐츠 ───────── */
const isLive = (b: { is_active: boolean; starts_at: string | null; ends_at: string | null }) => {
  const now = Date.now();
  return b.is_active && (!b.starts_at || Date.parse(b.starts_at) <= now) && (!b.ends_at || Date.parse(b.ends_at) >= now);
};

const reviewsByProduct = unstable_cache(
  async (productId: string) => {
    const { data } = await createAdminClient()
      .from("reviews").select("*").eq("product_id", productId).eq("is_visible", true).order("created_at", { ascending: false }).limit(200);
    return ((data ?? []) as Review[]).map((r) => ({ ...r, user_id: null as unknown as Review["user_id"] })); // 작성 회원 정보는 화면에 넘기지 않습니다
  },
  ["reviews-by-product"],
  { tags: [SHOP_CACHE_TAG], revalidate: 300 },
);

const recentReviews = unstable_cache(
  async (limit: number) => {
    const { data } = await createAdminClient()
      .from("reviews").select("*").eq("is_visible", true).order("created_at", { ascending: false }).limit(limit);
    return ((data ?? []) as Review[]).map((r) => ({ ...r, user_id: null as unknown as Review["user_id"] })); // 작성 회원 정보는 화면에 넘기지 않습니다
  },
  ["recent-reviews"],
  { tags: [SHOP_CACHE_TAG], revalidate: 300 },
);

const inquiriesByProduct = unstable_cache(
  async (productId: string) => {
    const { data } = await createAdminClient()
      .from("inquiries").select("*").eq("product_id", productId).eq("kind", "product").order("created_at", { ascending: false }).limit(100);
    // 비밀글은 내용을 내려보내지 않습니다
    return ((data ?? []) as Inquiry[]).map((q) => (q.is_secret ? { ...q, title: "비밀글입니다", body: "", answer: q.answer ? "" : null } : q));
  },
  ["inquiries-by-product"],
  { tags: [SHOP_CACHE_TAG], revalidate: 300 },
);

async function getSiteSettings(): Promise<SiteSettings> {
  const s = await getSetting<Partial<SiteSettings>>("site", defaultSettings);
  return { ...defaultSettings, ...s, cs: { ...defaultSettings.cs, ...s.cs }, shipping: { ...defaultSettings.shipping, ...s.shipping }, business: { ...defaultSettings.business, ...s.business }, payment: { ...defaultSettings.payment, ...s.payment }, seo: { ...defaultSettings.seo!, ...s.seo } };
}

export const supabaseContentRepository: ContentRepository = {
  getSiteSettings,
  async getBanners(placement: Banner["placement"]) {
    return (await tables.banners()).filter((b) => b.placement === placement && isLive(b)).sort((a, b) => a.display_order - b.display_order);
  },
  async getHomepageSections() {
    return (await tables.sections()).filter((s) => s.is_active).sort((a, b) => a.display_order - b.display_order);
  },
  async getNotices(page, pageSize) {
    const sorted = [...(await tables.notices())].sort((a, b) => Number(b.is_pinned) - Number(a.is_pinned) || b.created_at.localeCompare(a.created_at));
    return { items: sorted.slice((page - 1) * pageSize, page * pageSize), total: sorted.length, page, pageSize, totalPages: Math.max(1, Math.ceil(sorted.length / pageSize)) };
  },
  async getNotice(id) {
    return (await tables.notices()).find((n) => n.id === id) ?? null;
  },
  async getFaqs() {
    return [...(await tables.faqs())].sort((a, b) => a.display_order - b.display_order);
  },
  getPopularKeywords: () => getSetting<string[]>("popular_keywords", []),
  getCategoryShortcuts: () => getSetting("category_shortcuts", defaultShortcuts),
  async getReviews(productId, page, pageSize) {
    const all = await reviewsByProduct(productId);
    return { items: all.slice((page - 1) * pageSize, page * pageSize), total: all.length, page, pageSize, totalPages: Math.max(1, Math.ceil(all.length / pageSize)) };
  },
  getProductInquiries: (productId) => inquiriesByProduct(productId),
  getRecentReviews: (limit) => recentReviews(limit),
};

/* ───────── 회원 (Supabase Auth 로그인 세션) ───────── */
export const supabaseAccountRepository: AccountRepository = {
  getCurrentUser: () => getCustomer(),
  async getAddresses(userId) {
    const { data } = await createAdminClient().from("customer_addresses").select("*").eq("user_id", userId).order("is_default", { ascending: false }).order("created_at");
    return (data ?? []) as Address[];
  },
  async getOrders(userId) {
    const { data } = await createAdminClient().from("orders").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(100);
    return (data ?? []) as Order[];
  },
  async getOrder(orderNo) {
    const db = createAdminClient();
    const { data: order } = await db.from("orders").select("*").eq("order_no", orderNo).maybeSingle();
    if (!order) return null;
    const { data: items } = await db.from("order_items").select("*").eq("order_id", order.id);
    return { order: order as Order, items: (items ?? []) as OrderItem[] };
  },
  async getCoupons() {
    return []; // 쿠폰 기능은 아직 운영하지 않습니다
  },
  async getInquiries(userId) {
    const { data } = await createAdminClient().from("inquiries").select("*").eq("user_id", userId).order("created_at", { ascending: false });
    return (data ?? []) as Inquiry[];
  },
};

/* ───────── 주문 요청 ───────── */
/** 주문번호: 날짜(YYMMDD) + 무작위 숫자 8자리 (예: 261220-48291750). 순번이 아니라서 추측할 수 없습니다. */
function makeOrderNo(): string {
  const d = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", year: "2-digit", month: "2-digit", day: "2-digit" })
    .formatToParts(new Date()).filter((p) => p.type !== "literal").map((p) => p.value).join("");
  return `${d}-${String(randomInt(100_000_000)).padStart(8, "0")}`;
}

export const supabaseOrderRepository: OrderRepository = {
  async createOrderRequest(input, userId) {
    if (!input.items.length) return { ok: false, error: "주문할 상품이 없습니다." };
    if (!input.orderer.name.trim() || !isValidPhone(input.orderer.phone)) return { ok: false, error: "주문자 정보를 확인해 주세요." };
    const s = input.shipping;
    if (!s.recipient.trim() || !isValidPhone(s.phone) || !s.zipcode.trim() || !s.address1.trim()) return { ok: false, error: "배송지 정보를 확인해 주세요." };

    const db = createAdminClient();
    const productIds = [...new Set(input.items.map((i) => i.productId))];
    const [{ data: products }, { data: variants }, { data: brands }] = await Promise.all([
      db.from("products").select("id, brand_id, name, status, sale_price, thumbnail_url").in("id", productIds),
      db.from("product_variants").select("*").in("product_id", productIds),
      db.from("brands").select("id, name"),
    ]);
    const pById = new Map((products ?? []).map((p) => [p.id as string, p]));
    const vById = new Map((variants ?? []).map((v) => [v.id as string, v]));
    const bById = new Map((brands ?? []).map((b) => [b.id as string, b.name as string]));

    const items: Omit<OrderItem, "id" | "order_id">[] = [];
    let itemsAmount = 0;
    for (const it of input.items) {
      const p = pById.get(it.productId);
      const v = vById.get(it.variantId);
      if (!p || !v || v.product_id !== p.id || p.status !== "on_sale" || !v.is_active) return { ok: false, error: "판매가 종료된 상품이 포함되어 있습니다." };
      const qty = Math.floor(it.quantity);
      if (qty < 1 || qty > 10) return { ok: false, error: "수량을 확인해 주세요." };
      if (v.stock < qty) return { ok: false, error: `${p.name}의 재고가 부족합니다.` };
      const unit = p.sale_price + v.price_delta; // 서버 기준 가격
      itemsAmount += unit * qty;
      const o = v.options as Record<string, string>;
      items.push({
        product_id: p.id, variant_id: v.id, brand_name: bById.get(p.brand_id) ?? "", product_name: p.name,
        option_label: [o.color && o.color !== DEFAULT_COLOR ? COLORS[o.color]?.label ?? o.color : null, o.size].filter(Boolean).join(" / "),
        thumbnail_url: p.thumbnail_url, unit_price: unit, quantity: qty,
      });
    }

    const discount = 0; // 쿠폰 기능 미운영
    const settings = await getSiteSettings();
    const shippingFee = calcShippingFee(itemsAmount - discount, settings.shipping);
    const depositor = input.depositorName.trim() || input.orderer.name.trim();
    const dueAt = new Date(Date.now() + Math.max(1, settings.payment.due_days) * 86_400_000).toISOString();

    for (let attempt = 0; attempt < 5; attempt++) {
      const orderNo = makeOrderNo();
      const { data: order, error } = await db.from("orders").insert({
        order_no: orderNo, user_id: userId, status: "pending_payment",
        orderer_name: input.orderer.name, orderer_phone: input.orderer.phone, orderer_email: input.orderer.email,
        recipient: s.recipient, recipient_phone: s.phone, zipcode: s.zipcode, address1: s.address1, address2: s.address2,
        delivery_memo: s.memo || null, items_amount: itemsAmount, discount_amount: discount, shipping_fee: shippingFee,
        total_amount: itemsAmount - discount + shippingFee, payment_method: "무통장입금",
        depositor_name: depositor.slice(0, 30), payment_due_at: dueAt,
      }).select("id").single();
      if (error?.code === "23505") continue; // 주문번호 중복 → 다시 생성
      if (error || !order) return { ok: false, error: "주문 저장 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요." };
      const { error: itemErr } = await db.from("order_items").insert(items.map((i) => ({ ...i, order_id: order.id })));
      if (itemErr) {
        await db.from("orders").delete().eq("id", order.id);
        return { ok: false, error: "주문 저장 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요." };
      }
      return { ok: true, orderNo };
    }
    return { ok: false, error: "주문번호 생성에 실패했습니다. 다시 시도해 주세요." };
  },
};
