import Link from "next/link";
import { account } from "@/lib/data";
import { ORDER_STATUS_LABELS } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import { OrderList } from "@/components/account/order-list";
import { Button } from "@/components/ui/button";

const GRADE: Record<string, string> = { basic: "BASIC", silver: "SILVER", gold: "GOLD", vip: "VIP" };

export default async function MypageHome() {
  const user = await account.getCurrentUser();
  if (!user) return <div className="py-20 text-center"><Button asChild><Link href="/login">로그인</Link></Button></div>;
  const [orders, coupons] = await Promise.all([account.getOrders(user.id), account.getCoupons(user.id)]);
  const counts = (["pending_payment", "preparing", "shipping", "delivered"] as const).map((s) => [s, orders.filter((o) => o.status === s).length] as const);
  return (
    <div className="space-y-10">
      <section className="bg-ink p-6 text-white md:p-8">
        <p className="font-display text-sm tracking-[0.2em] text-champagne">{GRADE[user.grade]} MEMBER</p>
        <p className="mt-2 text-xl">{user.name}님, 안녕하세요.</p>
        <dl className="mt-6 grid grid-cols-2 gap-4 text-sm md:max-w-sm">
          <div><dt className="text-white/60">적립금</dt><dd className="mt-1 text-lg">{formatPrice(user.points)}</dd></div>
          <div><dt className="text-white/60">쿠폰</dt><dd className="mt-1 text-lg">{coupons.length}장</dd></div>
        </dl>
      </section>
      <section>
        <h2 className="mb-4 text-base font-semibold">주문 · 배송 현황</h2>
        <ul className="grid grid-cols-4 border border-line text-center">
          {counts.map(([s, n]) => (
            <li key={s} className="border-r border-line py-5 last:border-r-0">
              <p className="font-display text-3xl">{n}</p>
              <p className="mt-1 text-xs text-charcoal">{ORDER_STATUS_LABELS[s]}</p>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-base font-semibold">최근 주문</h2>
          <Link href="/mypage/orders" className="text-[13px] underline">전체보기</Link>
        </div>
        <OrderList orders={orders.slice(0, 3)} />
      </section>
    </div>
  );
}
