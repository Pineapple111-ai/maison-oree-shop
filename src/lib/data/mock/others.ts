import "server-only";
import { connection } from "next/server";
import type { Order, OrderItem } from "@/types/models";
import type { AccountRepository, ContentRepository, OrderRepository } from "../repositories";
import { siteSettings } from "@/data/mock/settings";
import {
  banners,
  categoryShortcuts,
  coupons,
  faqs,
  homepageSections,
  inquiriesFor,
  mockAddresses,
  mockMyInquiries,
  mockOrderItems,
  mockOrders,
  mockUser,
  notices,
  popularKeywords,
  reviewsFor,
} from "@/data/mock/content";
import { brands } from "@/data/mock/brands";
import { COLORS, mockProducts } from "@/data/mock/products";
import { calcShippingFee, isValidPhone } from "@/lib/format";

const productById = new Map(mockProducts.products.map((p) => [p.id, p]));
const variantById = new Map(mockProducts.variants.map((v) => [v.id, v]));
const brandById = new Map(brands.map((b) => [b.id, b]));

const isLive = (b: { is_active: boolean; starts_at: string | null; ends_at: string | null }) => {
  const now = new Date().toISOString();
  return b.is_active && (!b.starts_at || b.starts_at <= now) && (!b.ends_at || b.ends_at >= now);
};

export const mockContentRepository: ContentRepository = {
  async getSiteSettings() {
    return siteSettings;
  },
  async getBanners(placement) {
    return banners.filter((b) => b.placement === placement && isLive(b)).sort((a, b) => a.display_order - b.display_order);
  },
  async getHomepageSections() {
    return homepageSections.filter((s) => s.is_active).sort((a, b) => a.display_order - b.display_order);
  },
  async getNotices(page, pageSize) {
    const sorted = [...notices].sort((a, b) => Number(b.is_pinned) - Number(a.is_pinned) || b.created_at.localeCompare(a.created_at));
    return { items: sorted.slice((page - 1) * pageSize, page * pageSize), total: sorted.length, page, pageSize, totalPages: Math.max(1, Math.ceil(sorted.length / pageSize)) };
  },
  async getNotice(id) {
    return notices.find((n) => n.id === id) ?? null;
  },
  async getFaqs() {
    return [...faqs].sort((a, b) => a.display_order - b.display_order);
  },
  async getPopularKeywords() {
    return popularKeywords;
  },
  async getCategoryShortcuts() {
    return categoryShortcuts;
  },
  async getReviews(productId, page, pageSize) {
    const p = productById.get(productId);
    const all = p ? reviewsFor(productId, p.review_count) : [];
    return { items: all.slice((page - 1) * pageSize, page * pageSize), total: p?.review_count ?? 0, page, pageSize, totalPages: Math.max(1, Math.ceil(all.length / pageSize)) };
  },
  async getProductInquiries(productId) {
    return inquiriesFor(productId);
  },
  async getRecentReviews(limit) {
    return [...mockProducts.products]
      .filter((p) => p.review_count > 0 && p.status === "on_sale")
      .sort((a, b) => b.sales_count - a.sales_count)
      .slice(0, limit * 2)
      .map((p, i) => reviewsFor(p.id, p.review_count)[i % Math.min(p.review_count, 6)])
      .filter(Boolean)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, limit);
  },
};

/* 개발용: 서버 메모리에 주문 요청 보관 (재시작 시 사라짐) */
const createdOrders = new Map<string, { order: Order; items: OrderItem[] }>();

export const mockAccountRepository: AccountRepository = {
  async getCurrentUser() {
    // TODO(Supabase Auth): 세션 쿠키 기반 사용자 조회로 교체.
    // 실제 인증과 동일하게 요청 시점에 렌더링되도록 connection() 호출
    await connection();
    return mockUser;
  },
  async getAddresses(userId) {
    return mockAddresses.filter((a) => a.user_id === userId);
  },
  async getOrders(userId) {
    const created = [...createdOrders.values()].map((o) => o.order).filter((o) => o.user_id === userId);
    return [...created, ...mockOrders.filter((o) => o.user_id === userId)].sort((a, b) => b.created_at.localeCompare(a.created_at));
  },
  async getOrder(orderNo) {
    const created = createdOrders.get(orderNo);
    if (created) return created;
    const order = mockOrders.find((o) => o.order_no === orderNo);
    if (!order) return null;
    const items = mockOrderItems
      .filter((i) => i.order_id === order.id)
      .map((i) => {
        const p = productById.get(i.product_id)!;
        const v = variantById.get(i.variant_id)!;
        return { ...i, brand_name: brandById.get(p.brand_id)!.name, option_label: `${COLORS[v.options.color]?.label ?? v.options.color} / ${v.options.size}` };
      });
    return { order, items };
  },
  async getCoupons() {
    return coupons;
  },
  async getInquiries(userId) {
    return mockMyInquiries.filter((q) => q.user_id === userId);
  },
};

function nextOrderNo(): string {
  const d = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", year: "2-digit", month: "2-digit", day: "2-digit" })
    .formatToParts(new Date())
    .filter((p) => p.type !== "literal")
    .map((p) => p.value)
    .join("");
  let no: string;
  do no = `${d}-${String(Math.floor(Math.random() * 900) + 100)}`;
  while (createdOrders.has(no));
  return no;
}

export const mockOrderRepository: OrderRepository = {
  async createOrderRequest(input, userId) {
    if (!input.items.length) return { ok: false, error: "주문할 상품이 없습니다." };
    if (!input.orderer.name.trim() || !isValidPhone(input.orderer.phone)) return { ok: false, error: "주문자 정보를 확인해 주세요." };
    const s = input.shipping;
    if (!s.recipient.trim() || !isValidPhone(s.phone) || !s.zipcode.trim() || !s.address1.trim()) return { ok: false, error: "배송지 정보를 확인해 주세요." };

    const items: OrderItem[] = [];
    let itemsAmount = 0;
    for (const [idx, it] of input.items.entries()) {
      const p = productById.get(it.productId);
      const v = variantById.get(it.variantId);
      if (!p || !v || v.product_id !== p.id || p.status !== "on_sale") return { ok: false, error: "판매가 종료된 상품이 포함되어 있습니다." };
      const qty = Math.floor(it.quantity);
      if (qty < 1 || qty > 10) return { ok: false, error: "수량을 확인해 주세요." };
      if (v.stock < qty) return { ok: false, error: `${p.name}의 재고가 부족합니다.` };
      const unit = p.sale_price + v.price_delta; // 서버 기준 가격
      itemsAmount += unit * qty;
      items.push({
        id: `new_${idx}`, order_id: "", product_id: p.id, variant_id: v.id,
        brand_name: brandById.get(p.brand_id)!.name, product_name: p.name,
        option_label: `${COLORS[v.options.color]?.label ?? v.options.color} / ${v.options.size}`,
        thumbnail_url: p.thumbnail_url, unit_price: unit, quantity: qty,
      });
    }

    let discount = 0;
    if (input.couponCode) {
      const c = coupons.find((x) => x.code === input.couponCode);
      if (c && itemsAmount >= c.min_order_amount && c.expires_at >= new Date().toISOString()) {
        discount = c.kind === "fixed" ? c.value : Math.floor((itemsAmount * c.value) / 100);
        if (c.max_discount) discount = Math.min(discount, c.max_discount);
      }
    }
    const shippingFee = calcShippingFee(itemsAmount - discount, siteSettings.shipping);
    const orderNo = nextOrderNo();
    const now = new Date().toISOString();
    const order: Order = {
      id: `ord_${orderNo}`, order_no: orderNo, user_id: userId, status: "pending_payment",
      orderer_name: input.orderer.name, orderer_phone: input.orderer.phone, orderer_email: input.orderer.email,
      recipient: s.recipient, recipient_phone: s.phone, zipcode: s.zipcode, address1: s.address1, address2: s.address2,
      delivery_memo: s.memo || null, items_amount: itemsAmount, discount_amount: discount, shipping_fee: shippingFee,
      total_amount: itemsAmount - discount + shippingFee, coupon_id: null, points_used: 0,
      payment_method: "무통장입금", depositor_name: input.depositorName, carrier: null, tracking_no: null, created_at: now, updated_at: now,
    };
    createdOrders.set(orderNo, { order, items: items.map((i) => ({ ...i, order_id: order.id })) });
    return { ok: true, orderNo };
  },
};
