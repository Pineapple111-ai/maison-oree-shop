"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { Address, Coupon, SiteSettings, User } from "@/types/models";
import { createOrderAction } from "@/app/checkout/actions";
import { useCart } from "@/stores/cart";
import { useHydrated } from "@/hooks/use-hydrated";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, Input, Select } from "@/components/ui/input";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { formatPhone, formatPrice, isValidPhone } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Summary, useCartTotals } from "./cart-view";

export function CheckoutForm({ shipping, bank, user, addresses, coupons }: { shipping: SiteSettings["shipping"]; bank: SiteSettings["payment"]; user: User | null; addresses: Address[]; coupons: Coupon[] }) {
  const hydrated = useHydrated();
  const lines = useCart((s) => s.lines);
  const removeLines = useCart((s) => s.remove);
  const t = useCartTotals(lines, shipping);
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const def = addresses.find((a) => a.is_default);
  const [orderer, setOrderer] = useState({ name: user?.name ?? "", phone: user?.phone ?? "", email: user?.email ?? "" });
  const [ship, setShip] = useState({ recipient: def?.recipient ?? "", phone: def?.phone ?? "", zipcode: def?.zipcode ?? "", address1: def?.address1 ?? "", address2: def?.address2 ?? "", memo: "" });
  const [sameAsOrderer, setSame] = useState(false);
  const [couponCode, setCoupon] = useState("");
  const [depositor, setDepositor] = useState("");
  const [agree, setAgree] = useState(false);

  const coupon = coupons.find((c) => c.code === couponCode);
  const couponDiscount = coupon && t.itemsAmount >= coupon.min_order_amount
    ? Math.min(coupon.kind === "fixed" ? coupon.value : Math.floor((t.itemsAmount * coupon.value) / 100), coupon.max_discount ?? Infinity)
    : 0;

  if (!hydrated) return <div className="container-x"><Skeleton className="h-96" /></div>;
  if (!t.selected.length)
    return <EmptyState title="주문할 상품이 없습니다." description="장바구니에서 상품을 선택해 주세요." action={<Button asChild variant="outline"><Link href="/cart">장바구니로 이동</Link></Button>} />;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const recipient = sameAsOrderer ? { ...ship, recipient: orderer.name, phone: orderer.phone } : ship;
    if (!isValidPhone(orderer.phone) || !isValidPhone(recipient.phone)) return setError("휴대폰 번호를 010-0000-0000 형식으로 입력해 주세요.");
    if (!agree) return setError("주문 내용 확인 및 구매에 동의해 주세요.");
    start(async () => {
      const res = await createOrderAction({
        items: t.selected.map((l) => ({ productId: l.productId, variantId: l.variantId, quantity: l.quantity })),
        orderer,
        shipping: recipient,
        couponCode: coupon ? coupon.code : null,
        depositorName: depositor.trim() || orderer.name.trim(),
      });
      if (!res.ok) return setError(res.error);
      removeLines(t.selected.map((l) => l.key));
      router.replace(`/order/complete/${res.orderNo}`);
    });
  };

  const section = "border-b border-line pb-8";
  return (
    <form onSubmit={submit} className="container-x pb-32 lg:grid lg:grid-cols-[1fr_400px] lg:gap-12 lg:pb-10">
      <div className="space-y-8">
        <section className={section}>
          <h2 className="mb-4 text-base font-semibold">주문 상품 ({t.selected.length})</h2>
          <ul className="space-y-4">
            {t.selected.map((l) => (
              <li key={l.key} className="flex gap-4">
                <span className="relative aspect-[4/5] w-16 shrink-0 bg-ivory"><Image src={l.thumbnail} alt="" fill sizes="64px" className="object-cover" /></span>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="text-xs font-semibold">{l.brand}</p>
                  <p className="truncate">{l.name}</p>
                  <p className="text-xs text-warmgrey">{l.colorLabel} / {l.size} · {l.quantity}개</p>
                </div>
                <span className="text-sm font-semibold">{formatPrice(l.unitPrice * l.quantity)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={section}>
          <h2 className="mb-4 text-base font-semibold">주문자 정보</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="이름" required><Input required value={orderer.name} onChange={(e) => setOrderer({ ...orderer, name: e.target.value })} autoComplete="name" /></Field>
            <Field label="휴대폰" required><Input required inputMode="numeric" placeholder="010-0000-0000" value={orderer.phone} onChange={(e) => setOrderer({ ...orderer, phone: formatPhone(e.target.value) })} autoComplete="tel" /></Field>
            <Field label="이메일" required><Input required type="email" value={orderer.email} onChange={(e) => setOrderer({ ...orderer, email: e.target.value })} autoComplete="email" /></Field>
          </div>
        </section>

        <section className={section}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold">배송지</h2>
            <Checkbox checked={sameAsOrderer} onChange={(e) => setSame(e.target.checked)} label={<span className="text-[13px]">주문자와 동일</span>} />
          </div>
          {addresses.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-2">
              {addresses.map((a) => (
                <button key={a.id} type="button" onClick={() => setShip({ ...ship, recipient: a.recipient, phone: a.phone, zipcode: a.zipcode, address1: a.address1, address2: a.address2 })} className={cn("h-9 border px-3 text-[13px]", ship.address1 === a.address1 ? "border-ink" : "border-line")}>
                  {a.label}{a.is_default && " (기본)"}
                </button>
              ))}
            </div>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            {!sameAsOrderer && (
              <>
                <Field label="받는 분" required><Input required value={ship.recipient} onChange={(e) => setShip({ ...ship, recipient: e.target.value })} /></Field>
                <Field label="휴대폰" required><Input required inputMode="numeric" placeholder="010-0000-0000" value={ship.phone} onChange={(e) => setShip({ ...ship, phone: formatPhone(e.target.value) })} /></Field>
              </>
            )}
            <Field label="우편번호" required >
              <Input required inputMode="numeric" maxLength={5} value={ship.zipcode} onChange={(e) => setShip({ ...ship, zipcode: e.target.value.replace(/\D/g, "") })} />
            </Field>
            <Field label="주소" required><Input required value={ship.address1} onChange={(e) => setShip({ ...ship, address1: e.target.value })} /></Field>
            <Field label="상세 주소" className="md:col-span-2"><Input value={ship.address2} onChange={(e) => setShip({ ...ship, address2: e.target.value })} /></Field>
            <Field label="배송 메모" className="md:col-span-2">
              <Select value={ship.memo} onChange={(e) => setShip({ ...ship, memo: e.target.value })}>
                <option value="">선택 안 함</option>
                <option>문 앞에 놓아주세요</option>
                <option>경비실에 맡겨주세요</option>
                <option>배송 전 연락 바랍니다</option>
              </Select>
            </Field>
          </div>
        </section>

        {coupons.length > 0 && <section className={section}>
          <h2 className="mb-4 text-base font-semibold">쿠폰</h2>
          <Select value={couponCode} onChange={(e) => setCoupon(e.target.value)}>
            <option value="">쿠폰 선택 안 함</option>
            {coupons.map((c) => (
              <option key={c.id} value={c.code} disabled={t.itemsAmount < c.min_order_amount}>
                {c.name} ({formatPrice(c.min_order_amount)} 이상){t.itemsAmount < c.min_order_amount ? " - 조건 미달" : ""}
              </option>
            ))}
          </Select>
        </section>}

        <section className={section}>
          <h2 className="mb-4 text-base font-semibold">결제 수단</h2>
          <p className="inline-flex h-12 items-center border border-ink bg-ink px-6 text-sm text-white">무통장입금</p>
          <div className="mt-4 space-y-1 bg-ivory p-4 text-sm">
            <p><span className="text-warmgrey">입금 계좌</span> <strong className="ml-2 font-semibold">{bank.bank_name} {bank.account_no}</strong></p>
            <p><span className="text-warmgrey">예금주</span> <span className="ml-2">{bank.account_holder}</span></p>
            <p className="pt-1 text-xs text-warmgrey">주문 후 {bank.due_days}일 안에 입금해 주세요. 입금이 확인되면 상품 준비를 시작합니다.</p>
          </div>
          <Field label="입금자명" hint="비워 두면 주문자 이름으로 표시됩니다" className="mt-4 md:max-w-xs">
            <Input value={depositor} maxLength={30} placeholder={orderer.name || "입금자 이름"} onChange={(e) => setDepositor(e.target.value)} />
          </Field>
        </section>
      </div>

      <aside className="mt-8 lg:mt-0">
        <div className="space-y-6 bg-ivory p-6 lg:sticky lg:top-36">
          <h2 className="text-base font-semibold">결제 금액</h2>
          <Summary t={t} shipping={shipping} couponDiscount={couponDiscount} />
          <Checkbox checked={agree} onChange={(e) => setAgree(e.target.checked)} label={<span className="text-[13px]">주문 내용을 확인했으며 구매에 동의합니다. (필수)</span>} />
          <p className="text-xs text-warmgrey">최종 금액은 서버에서 재고·가격을 다시 확인한 후 확정됩니다.</p>
          {error && <p role="alert" className="text-[13px] text-sale">{error}</p>}
          <Button type="submit" size="lg" block disabled={pending} className="hidden lg:flex">{pending ? "주문 중…" : "주문하기"}</Button>
        </div>
      </aside>

      <div className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white p-2.5 lg:hidden">
        <Button type="submit" size="lg" block className="h-12" disabled={pending}>{pending ? "주문 중…" : "주문하기"}</Button>
      </div>
    </form>
  );
}
