import type { Metadata } from "next";
import { account } from "@/lib/data";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "배송지 관리" };

export default async function AddressesPage() {
  const user = await account.getCurrentUser();
  const list = user ? await account.getAddresses(user.id) : [];
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold">배송지 관리</h1>
        <Button size="sm" variant="outline" disabled title="DB 연동 후 사용 가능">배송지 추가</Button>
      </div>
      <ul className="space-y-3">
        {list.map((a) => (
          <li key={a.id} className="border border-line p-5 text-sm">
            <p className="font-medium">{a.label} {a.is_default && <span className="ml-1 bg-ink px-1.5 py-0.5 text-[10px] text-white">기본</span>}</p>
            <p className="mt-2 text-charcoal">{a.recipient} · {a.phone}</p>
            <p className="text-charcoal">({a.zipcode}) {a.address1} {a.address2}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
