import type { Metadata } from "next";
import { account } from "@/lib/data";
import { formatDate, formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "쿠폰 · 적립금" };

export default async function CouponsPage() {
  const user = await account.getCurrentUser();
  const coupons = user ? await account.getCoupons(user.id) : [];
  return (
    <>
      <h1 className="mb-6 text-xl font-semibold">쿠폰 · 적립금</h1>
      <div className="mb-8 flex items-baseline justify-between bg-ivory p-5">
        <span className="text-sm">사용 가능 적립금</span>
        <span className="text-xl font-semibold">{formatPrice(user?.points ?? 0)}</span>
      </div>
      <ul className="grid gap-3 md:grid-cols-2">
        {coupons.map((c) => (
          <li key={c.id} className="border border-line p-5">
            <p className="font-display text-3xl">{c.kind === "percent" ? `${c.value}%` : formatPrice(c.value)}</p>
            <p className="mt-2 text-sm font-medium">{c.name}</p>
            <p className="mt-1 text-xs text-warmgrey">{formatPrice(c.min_order_amount)} 이상 구매 시{c.max_discount ? ` · 최대 ${formatPrice(c.max_discount)}` : ""} · {formatDate(c.expires_at)}까지</p>
          </li>
        ))}
      </ul>
    </>
  );
}
