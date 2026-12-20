import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { account } from "@/lib/data";
import { deleteAddressAction, setDefaultAddressAction } from "../actions";
import { AddressForm } from "@/components/account/my-forms";
import { EmptyState } from "@/components/ui/misc";

export const metadata: Metadata = { title: "배송지 관리" };

export default async function AddressesPage() {
  const user = await account.getCurrentUser();
  if (!user) redirect("/login?next=/mypage/addresses");
  const list = await account.getAddresses(user.id);
  return (
    <>
      <h1 className="mb-6 text-xl font-semibold">배송지 관리</h1>
      <div className="mb-6"><AddressForm /></div>
      {list.length === 0 ? (
        <EmptyState title="저장된 배송지가 없습니다." description="자주 쓰는 배송지를 저장하면 주문할 때 바로 불러올 수 있습니다." />
      ) : (
        <ul className="space-y-3">
          {list.map((a) => (
            <li key={a.id} className="flex flex-wrap items-start justify-between gap-3 border border-line p-5 text-sm">
              <div>
                <p className="font-medium">{a.label} {a.is_default && <span className="ml-1 bg-ink px-1.5 py-0.5 text-[10px] text-white">기본</span>}</p>
                <p className="mt-2 text-charcoal">{a.recipient} · {a.phone}</p>
                <p className="text-charcoal">({a.zipcode}) {a.address1} {a.address2}</p>
              </div>
              <div className="flex gap-3 text-[13px]">
                {!a.is_default && <form action={setDefaultAddressAction.bind(null, a.id)}><button type="submit" className="underline">기본으로</button></form>}
                <form action={deleteAddressAction.bind(null, a.id)}><button type="submit" className="text-warmgrey underline">삭제</button></form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
